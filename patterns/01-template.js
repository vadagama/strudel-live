// synth — арпеджиатор
const SYNTH = 'Strudel Synth'
const BASS = 'Strudel Bass'
const DRUMS = 'Strudel Drums'
const PIANO = 'Strudel Piano'

setcps(110 / 60 / 4)

// bass — три варианта фанкового грува
const bass1 = mini('c3 ~ [c3 eb3] ~ f3 ~ [g3 ~] ~').note().slow(3).midi(BASS)
const bass2 = mini('c3 d3 eb3 e3 f3 ~ g3 gb3 f3 ~ eb3 d3')
  .slow(2)
  .note()
  .midi(BASS) // джазовая линия с проходящими нотами
const bass3 = mini('[c3 eb3] ~ f3 ~ [g3 ~] ~ c3 ~').slow(1).note().midi(BASS)

// chords — три варианта rhythm comping
const chords1 = mini(
  '~ <Cm9 Fm9 Bb13 Eb^9>@2 ~ <Cm9 Fm9 Bb13 Eb^9> ~ [~ <Cm9 Fm9 Bb13 Eb^9>] ~',
)
  .chord()
  .voicing()
  .midi(PIANO)
// chords2: два удара, пауза, синкопа
const chords2 = mini('[Gm7 Ab^7] ~ [Dm7 ~] ~ Db7 ~')
  .chord()
  .voicing()
  .midi(PIANO)
// chords3: синкопированный off-beat
const chords3 = mini('[Am11 ~] ~ ~ Gm7 [~ D11] ~ C7 ~')
  .chord()
  .voicing()
  .midi(PIANO)

// chordsBreak: нисходящие аккорды Cm → Bb → Ab → G — разрядка перед новой сценой
const chordsBreak = mini('Cm7 Bbm11 Ab^7 G7#9 ~ ~')
  .chord()
  .voicing()
  .midi(PIANO)

// drums — три варианта фанкового грува
const bassdrum = stack(mini('36 36 36 36').note().velocity(1)).midi(DRUMS)

const drums1 = stack(
  mini('36 ~ ~ ~ 36 ~ [36 ~] ~').note(),
  mini('~ ~ 38 ~ ~ ~ 38 [~ 38]').note(),
  mini('42 [42 42] 42 [42 42] 42 [42 42] 42 [42 46]').note(),
  mini('~ ~ ~ ~ ~ ~ ~ 39').note(),
).midi(DRUMS)
const drums2 = stack(
  mini('36 ~ 36 [~ 36] 36 ~ [36 ~] 36').note().velocity(0.9), // kick громче
  mini('~ 38 ~ 38 [~ 38] 38 ~ [38 ~]').note().velocity(0.7), // snare средне
  mini('42 42 [42 42] 46 42 [42 46] 42 42').note().velocity(0.3), // hats тихо
  mini('~ ~ 39 ~ 39 ~ ~ 39').note().velocity(0.6), // clap средне
).midi(DRUMS)
const drums3 = stack(
  mini('36 [36 ~] ~ 36 ~ ~ ~').note(),
  mini('38 ~ ~ 38 [~ 38] ~ ~').note(),
  mini('42 [42 42] 42 42 [42 46] 42 42').note(),
  mini('~ ~ 39 ~ ~ ~ ~ ~').note(),
).midi(DRUMS)

const funkRhythm1 = '1 1 [1 ~] ~ 1 1 [~ 1] ~'
const funkRhythm2 = '~ [1 ~] 1 ~ [~ 1] ~ 1 ~' // off-beat, синкопированный

// notes1: арпеджио по Cm9 → Fm9 → Bb13 → Eb^9
const notes1 = 'c5 eb5 g5 bb4 f4 ab4 bb4 d5 eb5 g5 bb5 d5 c5 eb5 f5 bb4'
// notes2: верхний голос — квинты и терции над прогрессией
const notes2 = 'c5 eb5 g5 bb4 f4 ab4 bb4 d5 eb5 g5 bb5'
// notes3: нисходящая линия — движение сверху вниз по каждому аккорду
const notes3 = 'bb5 g5 eb5 c5 ab5 f5 c5 ab4 f5 d5 bb4 f4 g5 eb5'
// notes4: хроматические проходящие — джазовый подход
const notes4 = 'c5 db5 eb5 e5 f5 gb5 g5 ab5 bb5 b5 c6 db6 eb6 d6 c6 bb5'

const synth1 = mini(notes1).note().mask(mini(funkRhythm1)).midi(SYNTH)
const synth2 = mini(notes2).note().mask(mini(funkRhythm1)).midi(SYNTH)
const synth3 = mini(notes3).note().mask(mini(funkRhythm1)).midi(SYNTH)
const synth4 = mini(notes4).note().mask(mini(funkRhythm2)).midi(SYNTH)

const synthStack = cat(synth1, synth1, synth3, synth2)

// break (сбивка) для ударных
const drumsBreak = stack(
  mini('36 36 38 38 41 43 45 38').note(), // kick, snare, томы, возврат к snare
  mini('~ 38 ~ 38 38 ~ 38 38').note(), // сneyr с акцентами
  mini('42 46 42 46 49 51 46 42').note(), // хэты и томы, движение вверх и вниз
  mini('~ ~ 39 ~ 39 ~ 39 39').note(), // clap на 3, 5, 7, 8
).midi(DRUMS)

// Используйте нужные варианты партий и break:

// --- Сцены ---

// Scene 1: классический фанковый грув
const scene1 = stack(chords1, /*synth1,*/ drums1, bass1)

// Scene 2: альтернативная гармония и ритм
const scene2 = stack(chords1, /* synth2, */ drums2, bass1)

// Scene 3: синкопы и сбивка
const scene3 = stack(chords3, /* synth3, */ drums1, bass2)

// Break-сцена`
const fullBreak = stack(bass3, drumsBreak)

// $: bassdrum.velocity(0)

// $: cat(
//   scene1, // 8 тактов
//   scene2, // 8 тактов
//   scene3, // 4 такта
//   fullBreak, // 4 такта
// )

// $: fullBreak

// $: synthStack
// $: bass3
// $: bassdrum

// $: ccn(7).ccv(0.5).midi(SYNTH)
// $: ccn(36).ccv(0.1).midi(SYNTH)

// $: ccn(10).ccv(0.8).midi(SYNTH)
// $: ccn(74).ccv(sine.slow(19).midi(SYNTH)

// ccn(74).ccv(sine.slow(1)).midi(SYNTH) // filter cutoff — LFO

// ccn(10).ccv(0.5).midi(SYNTH) // pan = центр

// $: ccn(7).ccv(sine.slow(15).segment(8)).midi(SYNTH)
// $: ccv(tri.segment(36).slow(30)).ccn(36).midi(SYNTH)

// $: ccv(sine.segment(36).slow(30)).ccn(35).midi(BASS)
// $: ccn(35).ccv(0.9).midi(BASS)
