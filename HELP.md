# Strudel Live — Справочник

## Запуск

```bash
npm run dev
# → http://localhost:3000
```

Сохрани файл в `patterns/` — браузер подхватит изменения автоматически.

---

## Мини-нотация

```js
mini('c3 e3 g3')          // ноты через пробел — равные доли
mini('c3 [e3 g3]')        // группа — e3 и g3 делят одну долю
mini('<c3 e3>')            // чередование — c3 в такт 1, e3 в такт 2
mini('c3 ~ e3')            // ~ пауза
mini('c3@2 e3')            // @N — длительность в N долей
```

---

## Основные функции

### Время и ритм

```js
.slow(2)          // замедлить в 2 раза
.fast(2)          // ускорить в 2 раза
.early(0.25)      // сдвинуть раньше на четверть такта
.late(0.25)       // сдвинуть позже
.rev()            // реверс паттерна
.palindrome()     // паттерн + его реверс
.iter(4)          // 4 ротации паттерна по кругу
```

### Структура

```js
cat(a, b, c)           // последовательно — такт за тактом
stack(a, b, c)         // параллельно
.every(4, x => x.fast(2))  // каждые 4 такта применить функцию
.sometimes(x => x.rev())   // иногда применить
.often(x => x.fast(2))     // часто применить
.rarely(x => x.rev())      // редко
.chunk(4, x => x.rev())    // по кускам применить функцию
```

### Ноты и аккорды

```js
.note()              // интерпретировать как ноты (c3, eb4…)
.midinote()          // интерпретировать как MIDI-номера (36, 42…)
.chord()             // развернуть аккорд (Cm7, Fm9…)
.voicing()           // автовоицинг аккордов
.transpose(7)        // транспонировать на 7 полутонов
.scale('C:minor')    // привязать к гамме
```

### Динамика

```js
.velocity(0.8)       // громкость 0–1
.gain(0.8)           // то же самое
```

### Вероятность

```js
.degradeBy(0.3)      // 30% нот случайно пропускать
.sometimes(f)        // ~50% тактов применить f
.often(f)            // ~75%
.rarely(f)           // ~25%
.almostNever(f)      // ~10%
.almostAlways(f)     // ~90%
```

### Маска (ритмический рисунок)

```js
mini('c3 e3 g3').note().mask(mini('1 ~ 1'))
// играет c3, пропускает e3, играет g3
```

---

## MIDI

```js
.midi('Strudel Port 1')   // отправить на порт
.channel(1)               // MIDI-канал 1–16 (барабаны GM = 10)
```

### Встроенные аудио-эффекты Strudel

> Работают только для внутреннего звука Strudel (не MIDI).
> Для управления эффектами в Logic — используй MIDI CC (раздел ниже).

```js
// Reverb
note('c3').room(0.5)          // 0–1, размер комнаты
note('c3').roomsize(0.8)      // размер reverb-хвоста

// Delay
note('c3').delay(0.5)         // громкость delay 0–1
note('c3').delaytime(0.25)    // время delay в долях такта
note('c3').delayfeedback(0.4) // обратная связь 0–1

// Filter
note('c3').cutoff(800)        // low-pass фильтр, Hz
note('c3').resonance(10)      // резонанс фильтра
note('c3').hcutoff(200)       // high-pass фильтр, Hz

// Distortion / Crush
note('c3').distort(0.5)       // дисторшн 0–1
note('c3').crush(4)           // bit crush (4–16)

// Панорама и громкость
note('c3').pan(0)             // -1 лево, 0 центр, 1 право
note('c3').gain(0.8)          // громкость 0–1

// Комбинируй
note('c3 e3 g3')
  .cutoff(sine.slow(4).range(200, 2000)) // LFO на фильтр
  .room(0.3)
  .delay(0.125)
```

### LFO на параметры эффектов

```js
// range(min, max) — масштабирует волну в нужный диапазон
.cutoff(sine.slow(8).range(300, 3000))   // медленный фильтр-свип
.pan(sine.slow(2))                        // autopan
.gain(saw.fast(4).range(0.3, 1.0))       // тремоло
.delay(square.slow(4).range(0, 0.5))     // delay вкл/выкл
```

---

## MIDI CC (управление эффектами в Logic)

```js
// назначить параметр плагина на CC в Logic: ctrl+click → Learn MIDI CC
ccn(74).ccv(sine.slow(4)).midi(PORT)    // filter cutoff — LFO синусоида
ccn(71).ccv(mini('0.3 0.7')).midi(PORT) // resonance — переключение
ccn(7).ccv(0.8).midi(PORT)              // volume фиксированный

stack(
  ccn(74).ccv(sine.slow(8)),   // медленный фильтр
  ccn(1).ccv(rand),            // случайный modulation
).midi(PORT)
```

**Стандартные CC:**

| CC  | Параметр      |
| --- | ------------- |
| 1   | Modulation    |
| 7   | Volume        |
| 10  | Pan           |
| 11  | Expression    |
| 71  | Resonance     |
| 74  | Filter Cutoff |

---

## LFO-паттерны

### Формы волн

| Сигнал   | Форма          | Описание                                          |
| -------- | -------------- | ------------------------------------------------- |
| `sine`   | ∿ синусоида    | Плавный подъём и спуск, мягкое вибрато/тремоло    |
| `cosine` | ∿ косинус      | То же что sine, но сдвинут на четверть периода    |
| `saw`    | /              | пила                                              | Плавный подъём, резкий сброс — нарастание с reset |
| `isaw`   |                | \ обратная пила                                   | Резкий старт, плавный спуск — затухание           |
| `tri`    | /\ треугольник | Линейный подъём и спуск, без скруглений           |
| `square` | ⊓ меандр       | Резко переключается между 0 и 1 — эффект вкл/выкл |
| `rand`   | случайный      | Новое случайное значение каждый такт              |
| `perlin` | шум Перлина    | Плавное случайное движение, органичнее чем rand   |

```js
// Визуально:
sine   // 0→1→0→1→0  плавно по синусоиде
saw    // 0→1, 0→1   пила: нарастает, сбрасывается
isaw   // 1→0, 1→0   обратная пила: спадает, сбрасывается
tri    // 0→1→0→1    треугольник: линейно вверх-вниз
square // 0,0,1,1    меандр: резкие переключения
rand   // случайное значение, меняется раз в такт
perlin // плавное случайное блуждание
```

### Модификаторы

```js
sine.slow(4)          // период 4 такта (медленнее)
saw.fast(2)           // период 0.5 такта (быстрее)
sine.range(200, 2000) // масштабировать в диапазон
sine.segment(16)      // квантовать в 16 дискретных шагов (нужно для MIDI CC)
```

### Примеры для MIDI CC

```js
// плавный подъём громкости за 16 тактов
$: ccv(saw.segment(32).slow(16)).ccn(7).midi(SYNTH)

// фильтр дышит туда-обратно
$: ccv(sine.segment(32).slow(8)).ccn(74).midi(SYNTH)

// фильтр затухает
$: ccv(isaw.segment(32).slow(4)).ccn(74).midi(SYNTH)

// резкий autopan влево-вправо
$: ccv(square.segment(4).slow(2)).ccn(10).midi(SYNTH)

// органичное случайное движение фильтра
$: ccv(perlin.segment(16).slow(4)).ccn(74).midi(SYNTH)

// несколько CC одновременно
$: stack(
  ccv(sine.segment(32).slow(8)).ccn(74),    // cutoff дышит
  ccv(saw.segment(16).slow(32)).ccn(7),     // громкость нарастает
  ccv(perlin.segment(8).slow(2)).ccn(10),   // pan гуляет
).midi(SYNTH)
```

---

## Барабаны (GM MIDI-номера)

| Нота | Инструмент    |
| ---- | ------------- |
| 36   | Kick          |
| 38   | Snare         |
| 39   | Clap          |
| 42   | Closed Hi-Hat |
| 44   | Pedal Hi-Hat  |
| 46   | Open Hi-Hat   |
| 49   | Crash         |
| 51   | Ride          |
| 41   | Low Tom       |
| 43   | Mid Tom       |
| 45   | High Tom      |

```js
// барабаны через midinote + channel 10
stack(
  mini('36 ~ 36 ~').midinote(),   // kick
  mini('~ 38 ~ 38').midinote(),   // snare
  mini('42 42 42 46').midinote(), // hats
).midi(PORT).channel(10)
```

---

## Сцены

```js
const scene1 = stack(bass1, chords1, drums1, synth1)
const scene2 = stack(bass2, chords2, drums2, synth2)

// чередовать сцены по 8 тактов каждая
$: cat(scene1.slow(8), scene2.slow(8))

// играть только одну сцену
$: scene1
```

---

## Горячие клавиши в браузере

| Клавиша    | Действие             |
| ---------- | -------------------- |
| Ctrl+Enter | Запустить / обновить |
| Ctrl+.     | Стоп                 |


## Встроенные аудио-эффекты Strudel

> Работают только для внутреннего звука Strudel (не MIDI).
> Для управления эффектами в Logic — используй MIDI CC (раздел ниже).

```js
// Reverb
note('c3').room(0.5)          // 0–1, размер комнаты
note('c3').roomsize(0.8)      // размер reverb-хвоста

// Delay
note('c3').delay(0.5)         // громкость delay 0–1
note('c3').delaytime(0.25)    // время delay в долях такта
note('c3').delayfeedback(0.4) // обратная связь 0–1

// Filter
note('c3').cutoff(800)        // low-pass фильтр, Hz
note('c3').resonance(10)      // резонанс фильтра
note('c3').hcutoff(200)       // high-pass фильтр, Hz

// Distortion / Crush
note('c3').distort(0.5)       // дисторшн 0–1
note('c3').crush(4)           // bit crush (4–16)

// Панорама и громкость
note('c3').pan(0)             // -1 лево, 0 центр, 1 право
note('c3').gain(0.8)          // громкость 0–1

// Комбинируй
note('c3 e3 g3')
  .cutoff(sine.slow(4).range(200, 2000)) // LFO на фильтр
  .room(0.3)
  .delay(0.125)
```

### LFO на параметры эффектов

```js
// range(min, max) — масштабирует волну в нужный диапазон
.cutoff(sine.slow(8).range(300, 3000))   // медленный фильтр-свип
.pan(sine.slow(2))                        // autopan
.gain(saw.fast(4).range(0.3, 1.0))       // тремоло
.delay(square.slow(4).range(0, 0.5))     // delay вкл/выкл
```