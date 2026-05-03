import http from 'http'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { WebSocketServer } from 'ws'
import chokidar from 'chokidar'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 3000
const PATTERNS_DIR = path.join(__dirname, 'patterns')
const PUBLIC_DIR = path.join(__dirname, 'public')
const MODULES_DIR = path.join(__dirname, 'node_modules')

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.cjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0]

  if (urlPath === '/') urlPath = '/index.html'

  // dynamic index of all .js files in patterns/
  if (urlPath === '/patterns/index.json') {
    const files = fs.readdirSync(PATTERNS_DIR)
      .filter(f => f.endsWith('.js'))
      .sort()
      .map(f => 'patterns/' + f)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(files))
  }

  // serve pattern files from /patterns/
  if (urlPath.startsWith('/patterns/')) {
    const file = path.join(__dirname, urlPath)
    if (!file.startsWith(__dirname)) return res.writeHead(403).end()
    return serveFile(file, res)
  }

  // serve node_modules for browser imports
  if (urlPath.startsWith('/node_modules/')) {
    const file = path.join(__dirname, urlPath)
    if (!file.startsWith(MODULES_DIR)) return res.writeHead(403).end()
    return serveFile(file, res)
  }

  // serve public assets
  const file = path.join(PUBLIC_DIR, urlPath)
  if (!file.startsWith(PUBLIC_DIR)) return res.writeHead(403).end()
  serveFile(file, res)
})

function serveFile(file, res) {
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('Not found')
    const ext = path.extname(file)
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' })
    res.end(data)
  })
}

// WebSocket: broadcast to all connected clients
const wss = new WebSocketServer({ server })
const clients = new Set()

wss.on('connection', (ws) => {
  clients.add(ws)
  ws.on('close', () => clients.delete(ws))
})

function broadcast(msg) {
  const data = JSON.stringify(msg)
  for (const client of clients) {
    if (client.readyState === 1) client.send(data)
  }
}

// Watch patterns/ — send file content on change or add
function sendFile(type, filePath) {
  if (!filePath.endsWith('.js')) return
  const rel = path.relative(__dirname, filePath)
  const code = fs.readFileSync(filePath, 'utf8')
  console.log(`[${type}] ${rel}`)
  broadcast({ type: 'reload', file: rel, code, isNew: type === 'add' })
}

chokidar
  .watch(PATTERNS_DIR, { ignoreInitial: true })
  .on('change', (f) => sendFile('change', f))
  .on('add',    (f) => sendFile('add', f))

server.listen(PORT, () => {
  console.log(`strudel-live  →  http://localhost:${PORT}`)
  console.log(`watching      →  ${PATTERNS_DIR}`)
})
