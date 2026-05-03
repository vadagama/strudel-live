setcps(300 / 60 / 4)

const PORT = 'Strudel Strudel Port 1'

// bass → ch 1
$: mini('b3 c3').note().slow(2).midi(PORT).channel(2)

// chords → ch 2
//$: mini('<Bm7 Fb9>').chord().voicing().slow(1).midi(PORT).channel(2)

// lead → ch 3
// $: mini('c4 eb3 g4 bb4').note().slow(2).midi(PORT).channel(3)

// drums → ch 10 (GM standard)
// =kick=36, snare=38, closed hh=42, open hh=46, clap=39

$: stack(
  mini('36 ~ 36 ~').slow(2), // kick
  mini('~ 38 ~ 38').slow(2), // snare
  mini('42 42 42 [42 46]').slow(2), // hihat
)
  .note()
  .midi(PORT)
  .channel(10)
