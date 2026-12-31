// Music and sound effects for the whole arcade. Everything is played live from the notes below: no recordings, no downloads.
(globalThis.MV ||= {}).tunes = 8;
const Tunes = ({ ctx, muted, quiet }) => {
  const N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 }, midi = s => { const m = /^([A-G][#b]?)(\d)$/.exec(s); return N[m[1]] + 12 * (+m[2] + 1); }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const CH = s => { const m = /^([A-G][#b]?)(m7|maj7|m|7)?$/.exec(s), r = N[m[1]], q = m[2]; return { r, t: [0, q === 'm' || q === 'm7' ? 3 : 4, 7, ...(q === 'm7' || q === '7' ? [10] : q === 'maj7' ? [11] : [])] }; };

  /* ---------- the songs ---------- */
  // lead: one group per bar, '-' holds the note, '.' is a rest. Chords: one per bar. Drums: 16 steps per bar, k kick, s snare, h hat, o open hat, c clap, b woodblock, t tom.
  const SONGS = {
    lobby: { bpm: 112, swing: .16, lead: 'marimba', bass: 'bounce', comp: 'pluck', vol: 1, chords: 'C Am F G C Em F G  F G Em Am Dm G C C', notes: 'E5 . G5 . A5 G5 E5 . | C5 . E5 . D5 C5 A4 . | A4 C5 F5 . E5 . C5 . | D5 - - . . G4 A4 B4 | E5 . G5 . C6 B5 G5 . | B5 . G5 . E5 . G5 . | A5 . F5 . C5 . A4 . | G4 B4 D5 . G5 - - . | A5 - F5 . A5 . C6 . | B5 - G5 . D5 . G5 . | G5 - E5 . B4 . E5 . | C5 E5 A5 . E5 - - . | D5 F5 A5 . F5 . D5 . | G5 F5 D5 . B4 . G4 . | C5 . E5 . G5 . E5 . | C5 - - - . . . .', drums: ['k..hs..hk.khs..h', 'k..hs..hk.khs.bb'] },
    west: { bpm: 150, lead: 'whistle', bass: 'boom', comp: 'twang', vol: 1, chords: 'Am Am G G F F E E  Am C G Am F C E Am', notes: 'A4 - E5 - D5 C5 D5 - | E5 - - - . . A4 B4 | D5 - B4 - G4 - B4 D5 | B4 - - - . . G4 A4 | C5 - A4 - F4 - A4 C5 | A5 - G5 - F5 - C5 - | B4 - G#4 - B4 - E5 - | E5 - - - D5 C5 B4 - | A5 - E5 - A5 B5 C6 - | G5 - E5 - C5 - E5 G5 | B5 - A5 G5 D5 - G5 - | A5 - - - . . E5 G5 | F5 - C5 - F5 G5 A5 - | G5 - E5 - C5 - E5 - | G#5 - B5 - E5 - D5 - | C5 - B4 - A4 - . .', drums: ['k.bbs.bbk.bbs.bb', 'k.bbs.bbk.bbs.ss'] },
    market: { bpm: 116, swing: .12, lead: 'koto', bass: 'walk', comp: 'soft', vol: 1, chords: 'D Bm G A D Bm Em A  G A F#m Bm G A D D', notes: 'A4 B4 D5 - E5 - D5 B4 | F#5 - E5 D5 B4 - - . | D5 E5 G5 - B5 - G5 E5 | E5 - C#5 B4 A4 - - . | A5 - F#5 - E5 F#5 D5 - | B4 D5 F#5 - E5 - D5 - | E5 - G5 - B5 - G5 - | A5 - E5 - A4 - - . | B5 - A5 G5 D5 - G5 - | C#5 - E5 - A5 - - . | A5 - F#5 E5 C#5 - F#5 - | D5 - B4 - F#4 - B4 D5 | G5 - D5 - B4 - D5 G5 | A5 G5 E5 - C#5 - E5 - | F#5 - E5 - D5 - - - | A4 - B4 - D5 - . .', drums: ['k..h.bh.k..hs.hb', 'k..h.bh.k.khs.tt'] },
    moon: { bpm: 124, lead: 'soft', bass: 'pulse', comp: 'arp', pad: 1, vol: 1, chords: 'Em C G D Em C Am B  C D Em G Am C D Em', notes: 'B4 - - - E5 - F#5 - | G5 - - - E5 - - - | D5 - - - G5 - B5 - | A5 - F#5 - D5 - - - | E5 - - - B5 - A5 - | G5 - - - E5 - C5 - | C5 - E5 - A5 - G5 - | F#5 - - - D#5 - - . | E5 - G5 - C6 - B5 - | A5 - - - F#5 - D5 - | G5 - - - B5 - - - | D5 - G5 - B4 - - . | C5 - E5 - A5 - - - | G5 - E5 - C5 - - - | F#5 - A5 - D5 - F#5 - | E5 - - - . . . .', drums: ['k.h.c.h.k.h.c.ho', 'k.h.c.hkk.h.c.cc'] },
    boss: { bpm: 162, lead: 'brass', bass: 'drive', comp: 'stab', vol: .92, chords: 'Dm Dm Bb A Dm Dm Gm A  F C Gm Dm Bb F Gm A', notes: 'D5 . D5 F5 . D5 A5 - | G5 F5 E5 F5 D5 - - . | Bb4 . D5 F5 . D5 Bb5 - | A5 G5 E5 C#5 A4 - - . | D5 . D5 F5 . A5 D6 - | C6 A5 F5 A5 D5 - - . | G5 . Bb5 . G5 F5 D5 - | E5 - C#5 - E5 - A5 - | F5 - A5 - C6 - A5 - | G5 - E5 - C5 - E5 - | D5 - G5 - Bb5 - G5 - | F5 - D5 - A4 - D5 - | Bb4 D5 F5 - D5 F5 Bb5 - | A5 F5 C5 - F5 - A5 - | Bb5 - G5 - D5 - G5 - | A5 G5 E5 C#5 A4 - . .', drums: ['k.h.s.hkk.h.s.h.', 'k.h.s.hkk.hks.tt'] },
    race: { bpm: 150, lead: 'square', bass: 'drive', comp: 'pluck', vol: .95, chords: 'G G C D G Em C D  C D Bm Em C D G G', notes: 'D5 - G5 - B5 A5 G5 - | D5 - B4 - D5 - - . | E5 - G5 - C6 B5 A5 - | A5 - F#5 - D5 - - . | G5 - B5 - D6 - B5 - | G5 - E5 - B4 - E5 - | E5 G5 C6 - B5 - G5 - | A5 - - - F#5 - D5 - | C6 - B5 A5 G5 - E5 - | A5 - G5 F#5 D5 - F#5 - | B5 - F#5 - D5 - F#5 - | G5 - E5 - B4 - - . | C5 E5 G5 - E5 G5 C6 - | D5 F#5 A5 - F#5 A5 D6 - | B5 - G5 - D5 - G5 - | G5 - - - . . . .', drums: ['k.h.s.hkk.h.s.h.', 'k.h.s.hkk.hks.ss'] },
    sky: { bpm: 134, lead: 'brass', bass: 'boom', comp: 'soft', pad: 1, vol: .95, chords: 'Bb F Gm Eb Bb F Eb F  Gm Dm Eb Bb Cm F Bb Bb', notes: 'F4 - Bb4 - D5 - F5 - | C5 - - - A4 - - . | Bb4 - D5 - G5 - F5 - | Eb5 - - - G4 - Bb4 - | D5 - F5 - Bb5 - A5 - | C5 - F5 - A5 - - . | G5 - F5 - Eb5 - Bb4 - | C5 - - - F5 - - . | G5 - D5 - Bb4 - D5 - | F5 - - - A5 - F5 - | G5 - Eb5 - Bb4 - Eb5 - | D5 - - - F5 - - - | Eb5 - G5 - C6 - G5 - | A5 - F5 - C5 - Eb5 - | D5 - F5 - Bb5 - - - | Bb5 - - - . . . .', drums: ['k..ks.k.k..ks.ss', 'k..ks.k.k.kks.ss'] },
    spooky: { bpm: 118, swing: .1, lead: 'pizz', bass: 'walk', comp: 'soft', vol: 1, chords: 'Cm Cm Ab G Cm Fm G Cm  Ab Eb Fm G Cm Fm G Cm', notes: 'C5 . Eb5 . G5 . Eb5 . | C5 B4 C5 . G4 . . . | Ab4 . C5 . Eb5 . C5 . | B4 . D5 . G4 . . . | G5 . F#5 G5 Eb5 . C5 . | F5 . Ab5 . C5 . F5 . | D5 . B4 . G4 . B4 . | C5 - - . . . . . | Ab5 . G5 . Eb5 . C5 . | Bb4 . Eb5 . G5 - - . | F5 . Ab5 . F5 . C5 . | D5 . G5 . B4 - - . | C5 . G4 . Eb5 . C5 . | Ab4 . C5 . F5 . Ab5 . | G5 . F5 . D5 . B4 . | C5 . G4 . C4 . . .', drums: ['k...b.h.k..hb.h.', 'k...b.h.k.khb.bb'] },
    silly: { bpm: 126, swing: .14, lead: 'marimba', bass: 'boom', comp: 'pluck', vol: 1, chords: 'F F Bb C F Dm Gm C  Bb F C F Bb F C F', notes: 'C5 . F5 . A5 . F5 . | A5 G5 F5 . C5 . . . | Bb4 . D5 . F5 . D5 . | E5 D5 C5 . G4 . . . | A4 C5 F5 . A5 . C6 . | A5 . F5 . D5 . . . | G5 . Bb5 . G5 . D5 . | E5 . G5 . C5 . . . | D5 . F5 . Bb5 - F5 . | C5 . F5 . A5 - F5 . | G5 . E5 . C5 . E5 . | F5 A5 C6 . A5 . . . | Bb5 A5 G5 . F5 . D5 . | C5 . F5 . A5 . F5 . | E5 G5 Bb5 . G5 . E5 . | F5 . C5 . F5 . . .', drums: ['k.h.s.h.k.h.s.hh', 'k.h.s.h.k.bbs.bb'] },
    cruise: { bpm: 98, lead: 'soft', bass: 'pulse', comp: 'arp', pad: 1, vol: .8, chords: 'Am7 Fmaj7 C G Am7 Fmaj7 Dm7 G  Fmaj7 G Em7 Am7 Dm7 Fmaj7 G Am7', notes: 'E5 - - - G5 - E5 - | C5 - - - A4 - - - | G4 - C5 - E5 - - - | D5 - - - B4 - - . | E5 - - - A5 - G5 - | A5 - E5 - C5 - - - | D5 - F5 - A5 - F5 - | G5 - - - D5 - - . | A5 - - - C6 - A5 - | B5 - G5 - D5 - - - | G5 - E5 - B4 - - - | C5 - E5 - G5 - - . | F5 - - - D5 - A4 - | C5 - E5 - A5 - - - | G5 - D5 - B4 - D5 - | A4 - - - . . . .', drums: ['k...s..hk.k.s.h.', 'k...s..hk.k.s.hh'] },
  };
  // Pixel Panic: the same notes-in-code songs, played on plain square waves like an old game console
  Object.assign(SONGS, {
    pxswarm: { bpm: 144, lead: 'chip', bass: 'drive', comp: 'chirp', vol: .95, chords: 'Am Am F G Am Am F E  C G Am F C G E Am', notes: 'A4 A4 E5 - D5 C5 E5 - | A5 - E5 - C5 - A4 - | F5 F5 C5 - A4 C5 F5 - | G5 - D5 - B4 - G4 - | A4 A4 E5 - D5 C5 E5 - | C5 E5 A5 - E5 - C5 - | F5 A5 C6 - A5 - F5 - | E5 - G#5 - B5 - - . | C6 - G5 - E5 - G5 - | B5 - G5 - D5 - G5 - | A5 - E5 - C5 - E5 - | F5 - A5 - C6 - A5 - | G5 E5 C5 - E5 G5 C6 - | D5 G5 B5 - G5 - D5 - | G#5 - E5 - B4 - E5 - | A5 - - - A4 - . .', drums: ['k.h.s.h.k.h.s.h.', 'k.h.s.hkk.hks.ss'] },
    pxgem: { bpm: 136, swing: .1, lead: 'chip', bass: 'bounce', comp: 'chirp', vol: .95, chords: 'C G Am F C G F G  F G C Am F G C C', notes: 'G5 . E5 G5 C6 . G5 . | D5 . G5 . B5 A5 G5 . | E5 . A5 . C6 . A5 E5 | F5 . A5 . C6 - - . | G5 . E5 C5 E5 . G5 . | B5 . G5 D5 G5 . B5 . | A5 . F5 . C5 F5 A5 . | G5 - - . D5 E5 G5 . | A5 . C6 . A5 . F5 . | B5 . D6 . B5 . G5 . | C6 . G5 . E5 . G5 . | A5 . E5 . C5 . E5 . | F5 A5 C6 . A5 F5 C5 . | G5 B5 D6 . B5 G5 D5 . | E5 G5 C6 . G5 . E5 . | C5 - - . . . . .', drums: ['k..hs..hk.khs..h', 'k..hs..hk.khs.ss'] },
    pxcat: { bpm: 122, swing: .16, lead: 'chip', bass: 'walk', comp: 'chirp', vol: .9, chords: 'Em Em Am B Em C Am B  G D Em C Am Em B Em', notes: 'E5 . G5 . B5 . G5 . | E5 D#5 E5 . B4 . . . | A4 . C5 . E5 . A5 . | F#5 . D#5 . B4 . . . | E5 . G5 . B5 . E6 . | C6 . G5 . E5 . C5 . | A5 . E5 . C5 . E5 . | D#5 . F#5 . B5 - - . | D5 . G5 . B5 . D6 . | A5 . F#5 . D5 . F#5 . | G5 . E5 . B4 . E5 . | C5 . E5 . G5 . C6 . | A5 . E5 . A5 . C6 . | B5 . G5 . E5 . B4 . | F#5 . D#5 . B4 . D#5 . | E5 . B4 . E4 . . .', drums: ['k..bh.h.k..bh.h.', 'k..bh.h.k.kbs.bb'] },
    pxmeteor: { bpm: 156, lead: 'chip', bass: 'drive', comp: 'arp', vol: .9, chords: 'Dm Bb C Dm Dm Bb C A  F C Gm Dm Bb C A Dm', notes: 'D5 - A5 - F5 - A5 - | Bb5 - F5 - D5 - F5 - | C6 - G5 - E5 - G5 - | A5 - F5 - D5 - - . | D5 F5 A5 - D6 - A5 - | Bb5 - A5 F5 D5 - F5 - | G5 - E5 - C5 - E5 G5 | A5 - - - E5 - C#5 - | F5 - C5 - A5 - C6 - | G5 - E5 - C6 - G5 - | Bb5 - G5 - D5 - G5 - | A5 - F5 - A4 - D5 - | D6 - Bb5 - F5 - Bb5 - | C6 - G5 - E5 - G5 - | E5 - A5 - C#6 - A5 - | D6 - - - D5 - . .', drums: ['k.h.s.hkk.h.s.h.', 'k.h.s.hkk.hks.tt'] },
    pxboss: { ...SONGS.boss, bpm: 170, lead: 'chip', comp: 'arp', vol: .95 },
  });
  // Sunny Smash: a breezy seaside tune with room for the ball sounds
  SONGS.court = { bpm: 118, swing: .12, lead: 'marimba', bass: 'bounce', comp: 'soft', pad: 1, vol: .85, chords: 'F Dm Bb C F Am Gm C  Bb C Am Dm Gm C F F', notes: 'A4 . C5 F5 . . E5 C5 | D5 . A4 . F4 - - . | Bb4 . D5 F5 . . G5 F5 | E5 - C5 . G4 - - . | A4 . C5 F5 . . A5 G5 | E5 . C5 . A4 - - . | Bb4 . D5 G5 . . Bb5 A5 | G5 - - . E5 . C5 . | D5 . F5 Bb5 . . A5 F5 | E5 . G5 C6 . . Bb5 G5 | A5 - E5 . C5 . E5 . | F5 - D5 . A4 - - . | G4 . Bb4 D5 . . G5 F5 | E5 . G5 . Bb5 . C6 . | A5 - - . F5 . C5 . | F5 - - . . . . .', drums: ['k..h..hbk..h.bh.', 'k..h..hbk.bh.bcc'] };
  // Bonk Boxing: a cheeky, bouncing fight tune
  SONGS.ring = { bpm: 132, swing: .1, lead: 'pizz', bass: 'boom', comp: 'pluck', vol: .85, chords: 'Am Am F G Am Dm E Am  F C Dm Am F G E Am', notes: 'A4 . C5 A4 E5 . D5 C5 | A4 . C5 A4 G5 . E5 . | F5 . A5 F5 C5 . A4 C5 | B4 . D5 G5 . F5 D5 B4 | A4 . C5 A4 E5 . D5 C5 | D5 . F5 A5 . G5 F5 D5 | E5 . G#4 B4 E5 . D5 B4 | A4 . E5 . A5 - . . | A5 . F5 C5 F5 . A5 . | G5 . E5 C5 E5 . G5 . | F5 . D5 A4 D5 . F5 . | E5 . C5 A4 C5 . E5 . | F5 A5 C6 . A5 . F5 . | G5 B5 D6 . B5 . G5 . | E5 . G#5 . B5 . G#5 E5 | A5 . E5 . A4 - . .', drums: ['k..hs.k.k..hs.hh', 'k..hs.k.k.khs.bt'] };
  // Grim Rounds: tiptoeing through the hospital at night, and the same hospital in a hurry. keep: goes on where it stopped
  SONGS.rounds = { bpm: 106, swing: .16, lead: 'pizz', bass: 'boom', comp: 'pluck', vol: 1.05, keep: 1, chords: 'Am Am E E Am Dm E Am  F C Dm E Am F E Am', notes: 'A4 . C5 . E5 . C5 . | A4 G#4 A4 . E4 . . . | G#4 . B4 . E5 . B4 . | G#4 F#4 G#4 . E4 . . . | A4 . C5 . E5 . A5 . | F5 . E5 . D5 . A4 . | B4 . D5 C5 B4 . G#4 . | A4 - - . . . . . | C5 . F5 . A5 . F5 . | E5 . G5 . C5 . . . | D5 . F5 E5 D5 . A4 . | G#4 . B4 . E5 . . . | C5 B4 A4 . E5 . A4 . | A4 . C5 . F5 . E5 . | D5 . B4 . G#4 . E4 . | A4 . E4 . A4 . . .', drums: ['k...b...k..b....', 'k...b...k..b.b.b'] };
  SONGS.hurry = { bpm: 152, lead: 'pizz', bass: 'drive', comp: 'arp', vol: 1, keep: 1, chords: 'Am Am F E Am Am Dm E  F G Am Am Dm Am E E', notes: 'A4 . C5 A4 E5 . C5 A4 | A4 . C5 E5 A5 . E5 C5 | F4 . A4 C5 F5 . C5 A4 | E4 . G#4 B4 E5 . B4 G#4 | A4 . C5 A4 E5 . C5 A4 | A5 G#5 A5 . E5 . C5 . | D5 . F5 D5 A5 . F5 D5 | E5 D5 B4 G#4 E5 - - . | F5 . C5 . A4 . F5 . | G5 . D5 . B4 . G5 . | A5 . E5 . C5 . A5 . | A5 G5 E5 C5 A4 - - . | D5 . A5 . F5 . D5 . | C5 . E5 . A5 . E5 . | B4 C5 D5 E5 G#5 . E5 . | E5 . E5 . G#5 B5 E5 .', drums: ['k.h.s.h.k.h.s.hh', 'k.h.s.h.k.s.s.ss'] };
  for (const s of Object.values(SONGS)) { s.ch = s.chords.trim().split(/\s+/).map(CH); s.bars = s.notes.split('|').map(b => b.trim().split(/\s+/)); }
  const JINGLES = { // [time, note, length, voice]
    clear: [[0, 'G4', .14], [.13, 'C5', .14], [.26, 'E5', .14], [.39, 'G5', .3], [.39, 'C5', .3], [.68, 'E5', .16], [.82, 'G5', .16], [.96, 'C6', .9], [.96, 'E5', .9], [.96, 'G5', .9], [.96, 'C4', .9]],
    win: [[0, 'C5', .12], [.12, 'C5', .12], [.24, 'C5', .12], [.36, 'C5', .36], [.36, 'E4', .36], [.72, 'Ab4', .34], [.72, 'Eb5', .34], [1.08, 'Bb4', .34], [1.08, 'F5', .34], [1.44, 'C5', 1.5], [1.44, 'E5', 1.5], [1.44, 'G5', 1.5], [1.44, 'C6', 1.5], [1.44, 'C3', 1.5]],
    lose: [[0, 'E5', .28], [.3, 'Eb5', .28], [.6, 'D5', .28], [.9, 'Db5', 1.1], [.9, 'G4', 1.1], [.9, 'Bb3', 1.1]],
  };

  /* ---------- instruments ---------- */
  const MG = .36; let A = null, out = null, mus = null, fxb = null, echo = null, noise = null;
  function setup(a) {
    if (A === a) return; A = a; out = a.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = .004; out.release.value = .18; out.connect(a.destination); mus = a.createGain(); mus.gain.value = 0; mus.connect(out); fxb = a.createGain(); fxb.gain.value = 1.9; fxb.connect(out);
    echo = a.createDelay(1); echo.delayTime.value = .27; const fb = a.createGain(), lp = a.createBiquadFilter(), wet = a.createGain(); fb.gain.value = .32; lp.frequency.value = 2400; wet.gain.value = .3; echo.connect(lp).connect(fb).connect(echo); lp.connect(wet).connect(mus);
    noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noise.getChannelData(0); let q = 12345; for (let i = 0; i < d.length; i++) { q = q * 16807 % 2147483647; d[i] = q / 1073741823.5 - 1; }
  }
  // One tone: from/to pitch, attack, length, loudness, and an optional low-pass sweep
  function tone(t, f, len, v, { type = 'sine', to = f, a = .004, bus = mus, cut = 0, cutTo = cut, q = 1, vib = 0, hold = 0, det = 0, wet = 0 } = {}) {
    const o = A.createOscillator(), g = A.createGain(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    if (vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vib, t + Math.min(.3, len * .6)); l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + len + .05); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, Math.max(t + a, t + len * hold)); g.gain.exponentialRampToValueAtTime(.0001, t + len); let n = o;
    if (cut) { const l = A.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = q; l.frequency.setValueAtTime(cut, t); if (cutTo !== cut) l.frequency.exponentialRampToValueAtTime(cutTo, t + len); n = n.connect(l); } n.connect(g).connect(bus); if (wet) g.connect(echo); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, v, { type = 'highpass', f = 6000, to = f, q = .8, bus = mus, a = .002 } = {}) { const s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(l).connect(g).connect(bus); s.start(t, t * 7.3 % .8); s.stop(t + len + .02); }
  const V = {
    marimba(t, m, l, v) { const f = hz(m); tone(t, f, .42, v * .3, { wet: 1 }); tone(t, f * 4, .09, v * .1); tone(t, f * 2, .16, v * .06, { type: 'triangle' }); },
    whistle(t, m, l, v) { const f = hz(m); tone(t, f * .97, .05, v * .1, { to: f }); tone(t + .02, f, l * .98, v * .2, { a: .03, vib: .012, hold: .75, wet: 1 }); tone(t + .02, f * 2, l * .9, v * .025, { a: .03, hold: .6 }); hiss(t, Math.min(.12, l), v * .02, { type: 'bandpass', f: f * 2, q: 4 }); },
    koto(t, m, l, v) { const f = hz(m); tone(t, f * 1.012, Math.max(.5, l), v * .2, { type: 'triangle', to: f, wet: 1 }); tone(t, f, .3, v * .09, { type: 'sawtooth', cut: 4200, cutTo: 500 }); tone(t, f * 3, .07, v * .05); },
    soft(t, m, l, v) { const f = hz(m); tone(t, f, l + .12, v * .13, { type: 'square', a: .03, cut: 1700, cutTo: 700, vib: .006, hold: .6, wet: 1 }); tone(t, f, l + .12, v * .1, { type: 'triangle', a: .02, det: 7, hold: .6 }); },
    brass(t, m, l, v) { const f = hz(m); for (const d of [-6, 6]) tone(t, f, l * .96, v * .085, { type: 'sawtooth', a: .018, det: d, cut: 900 + f * 2.4, cutTo: 700 + f, hold: .7 }); tone(t, f / 2, l * .9, v * .05, { type: 'square', cut: 900, hold: .6 }); },
    square(t, m, l, v) { const f = hz(m); tone(t, f, l * .92, v * .1, { type: 'square', a: .006, cut: 3600, cutTo: 1500, hold: .55, wet: 1 }); tone(t, f * 2, .08, v * .04, { type: 'triangle' }); },
    chip(t, m, l, v) { const f = hz(m); tone(t, f, l * .94, v * .085, { type: 'square', a: .003, hold: .7, vib: l > .3 ? .008 : 0, wet: 1 }); tone(t, f * 1.005, l * .8, v * .03, { type: 'square', hold: .5 }); },
    chirp(t, m, l, v) { tone(t, hz(m), .09, v * .045, { type: 'square' }); },
    pizz(t, m, l, v) { const f = hz(m); tone(t, f, .24, v * .26, { type: 'triangle', wet: 1 }); tone(t, f, .12, v * .1, { type: 'sawtooth', cut: 2600, cutTo: 400 }); },
    pluck(t, m, l, v) { tone(t, hz(m), .16, v * .1, { type: 'triangle' }); tone(t, hz(m), .09, v * .035, { type: 'square', cut: 2400 }); },
    twang(t, m, l, v) { const f = hz(m); tone(t, f * 1.01, .22, v * .075, { type: 'sawtooth', to: f, cut: 3200, cutTo: 420, q: 3 }); },
    stab(t, m, l, v) { tone(t, hz(m), .13, v * .06, { type: 'sawtooth', cut: 2200, cutTo: 600 }); },
    bell(t, m, l, v) { const f = hz(m); tone(t, f, l + .3, v * .2, { wet: 1 }); tone(t, f * 2, l * .7, v * .07, { type: 'triangle' }); tone(t, f, l, v * .06, { type: 'square', cut: 2600, cutTo: 900 }); },
    bass(t, m, l, v) { const f = hz(m); tone(t, f, l, v * .3, { type: 'triangle', a: .006, hold: .5 }); tone(t, f, l * .8, v * .07, { type: 'sawtooth', cut: 520, cutTo: 200 }); },
  };
  const DR = { k: t => { tone(t, 150, .2, .55, { to: 44 }); hiss(t, .02, .08, { f: 3000 }); }, s: t => { hiss(t, .15, .2, { type: 'bandpass', f: 2100, q: .6 }); tone(t, 215, .1, .16, { type: 'triangle', to: 130 }); }, h: t => hiss(t, .045, .07, { f: 8500 }), o: t => hiss(t, .2, .07, { f: 7500 }), c: t => { for (const d of [0, .012, .025]) hiss(t + d, .1, .1, { type: 'bandpass', f: 1500, q: 1 }); }, b: t => tone(t, 1050, .05, .13, { type: 'triangle', to: 880 }), t: t => tone(t, 190, .2, .3, { to: 90 }) };

  /* ---------- the player ---------- */
  function bar(s, n, t0) { // schedules one bar and returns its length
    const b = 60 / s.bpm, st = b / 4, L = s.ch.length, c = s.ch[n % L], round = Math.floor(n / L), sw = i => (i % 4 === 2 ? st * 2 * (s.swing || 0) : 0), at = i => t0 + i * st + sw(i), root = 36 + c.r + (c.r > 7 ? -12 : 0) + 0, B = (i, m, l, v = 1) => V.bass(at(i), m, l * st, v), up = 60 + (c.r > 6 ? c.r - 12 : c.r), chord = (i, v = 1, l = 2) => c.t.slice(0, 3).forEach(x => V[s.comp === 'soft' ? 'pluck' : s.comp](at(i), up + x, l * st, v));
    const T = s.bars[n % s.bars.length], g = 16 / T.length; if (!(round % 3 === 2 && n % L < 4)) for (let i = 0; i < T.length; i++) if (/^[A-G]/.test(T[i])) { let l = 1; while (T[i + l] === '-') l++; V[s.lead](at(i * g), midi(T[i]), l * g * st, i ? .9 : 1); }
    if (s.bass === 'boom') { B(0, root, 3); B(8, root + (c.r > 4 ? -5 : 7), 3); [4, 12].forEach(i => chord(i)); chord(6, .5); chord(14, .5); }
    else if (s.bass === 'bounce') { B(0, root, 3); B(6, root, 1.6, .8); B(8, root + 7, 3); B(14, root + 12, 1.6, .7); [4, 12].forEach(i => chord(i)); chord(10, .6); }
    else if (s.bass === 'walk') { [0, c.t[1], 7, c.t[1]].forEach((x, i) => B(i * 4, root + x, 3.4, .9)); [2, 6, 10, 14].forEach(i => chord(i, .75)); }
    else if (s.bass === 'drive') { for (let i = 0; i < 16; i += 2) B(i, root + (i % 8 === 6 ? 12 : 0), 1.7, i % 4 ? .75 : 1); [0, 6, 12].forEach(i => chord(i)); }
    else for (let i = 0; i < 16; i += 2) B(i, root + (i % 4 === 2 ? 12 : 0), 1.8, .75);
    if (s.comp === 'arp') { const a = [...c.t.slice(0, 3), 12, ...c.t.slice(0, 3).map(x => x + 12), 12]; for (let i = 0; i < 16; i++) if (i % 2 === 0 || i % 8 === 7) tone(at(i), hz(up + a[i % 8]), .16, .05, { type: 'square', cut: 1900, cutTo: 700, wet: 1 }); }
    if (s.pad) c.t.forEach(x => { for (const d of [-8, 8]) tone(t0, hz(up - 12 + x), b * 4, .022, { type: 'sawtooth', a: .25, det: d, cut: 1100, hold: .7 }); });
    const D = s.drums[n % 4 === 3 ? 1 : 0]; for (let i = 0; i < 16; i++) DR[D[i]]?.(at(i)); if (n % 8 === 0 && n) hiss(t0, .9, .07, { f: 5200 }); return b * 4;
  }
  V.arp = () => {}; const left = {}; let cur = null, n = 0, next = 0, timer = 0, gainT = 1;
  const running = () => { const a = ctx(); if (!a || a.state !== 'running') return null; setup(a); return a; };
  function pump() { const a = running(); if (!a || !cur) return; const on = !muted() && !quiet() && !document.hidden; if (!on) { next = 0; mus.gain.setTargetAtTime(0, a.currentTime, .05); return; } if (!next) { next = a.currentTime + .08; mus.gain.setTargetAtTime(MG * gainT * SONGS[cur].vol, a.currentTime, .12); } while (next < a.currentTime + .45) { if (next < a.currentTime) next = a.currentTime + .05; next += bar(SONGS[cur], n++, next); } }
  function play(k, vol = 1) { // safe to call on every frame
    if (!SONGS[k]) k = null;    if (cur === k && gainT === vol) return; const a = running(), swap = cur !== k; gainT = vol; if (swap) { if (SONGS[cur]?.keep) left[cur] = n; cur = k; n = SONGS[k]?.keep && left[k] || 0; hush(); }
    if (a) { const t = a.currentTime; if (swap) { const old = mus; old.gain.cancelScheduledValues(t); old.gain.setTargetAtTime(0, t, .06); setTimeout(() => old.disconnect(), 700); mus = a.createGain(); mus.gain.value = 0; mus.connect(out); wetTo(); next = k ? t + .25 : 0; if (k) mus.gain.setTargetAtTime(muted() || quiet() ? 0 : MG * vol * SONGS[k].vol, t + .2, .05); } else if (k) mus.gain.setTargetAtTime(muted() || quiet() ? 0 : MG * vol * SONGS[k].vol, t, .25); }
    if (!timer && k) timer = setInterval(pump, 90); if (!k && timer) { clearInterval(timer); timer = 0; }
  }
  // Each song gets a fresh echo, so the last notes of the old one don't leak into the new one
  function wetTo() { const a = A; echo = a.createDelay(1); echo.delayTime.value = .27; const fb = a.createGain(), lp = a.createBiquadFilter(), wet = a.createGain(); fb.gain.value = .32; lp.frequency.value = 2400; wet.gain.value = .3; echo.connect(lp).connect(fb).connect(echo); lp.connect(wet).connect(mus); }

  /* ---------- sound effects ---------- */
  const F = (o = {}) => ({ bus: fxb, ...o }), chirp = (t, a, b, l, v, type = 'triangle') => tone(t, a, l, v, F({ type, to: b }));
  const FX = {
    pop(t, r) { chirp(t, 880 * r, 210, .1, .22); hiss(t, .05, .14, F({ type: 'bandpass', f: 2600, to: 900, q: 1 })); tone(t, 170, .08, .2, F({ to: 70 })); },
    scatter(t, r) { hiss(t, .24, .3, F({ type: 'lowpass', f: 3800, to: 260 })); tone(t, 190 * r, .22, .34, F({ to: 48 })); chirp(t + .16, 1300, 700, .05, .07, 'square'); },
    buzz(t, r) { chirp(t, 1150 * r, 480, .055, .12, 'square'); hiss(t, .03, .08, F({ f: 5200 })); },
    boomer(t) { tone(t, 150, .34, .4, F({ to: 40 })); hiss(t, .3, .22, F({ type: 'bandpass', f: 700, to: 2400, q: .9 })); },
    quack(t, r) { for (const [d, k] of [[0, 1], [.1, .86]]) { tone(t + d, 330 * r * k, .1, .13, F({ type: 'sawtooth', to: 250 * r * k, cut: 1500, cutTo: 850, q: 9, a: .008 })); tone(t + d, 660 * r * k, .08, .05, F({ type: 'square', to: 520 * r * k, cut: 2400, q: 5 })); } },
    squeak(t, r) { chirp(t, 700 * r, 1500 * r, .09, .2); chirp(t + .09, 1500 * r, 800 * r, .13, .18); hiss(t, .06, .05, F({ f: 5000 })); },
    bolt(t, r) { [1, .75, 1.2, .5].forEach((k, i) => tone(t + i * .045, 880 * r * k, .05, .11, F({ type: 'square', cut: 3000 }))); hiss(t, .16, .08, F({ type: 'bandpass', f: 4200, to: 700, q: 3 })); },
    oink(t) { for (const d of [0, .17]) { tone(t + d, 210, .13, .14, F({ type: 'sawtooth', to: 130, cut: 900, q: 7 })); hiss(t + d, .12, .1, F({ type: 'bandpass', f: 600, q: 5 })); } [392, 330, 262].forEach((f, i) => tone(t + .36 + i * .12, f, .14, .12, F({ type: 'triangle' }))); },
    ding(t, r) { tone(t, 988 * r, .22, .1, F()); tone(t, 1976 * r, .12, .04, F({ type: 'triangle' })); },
    clang(t, r) { for (const k of [1, 2.76, 4.1]) tone(t, 520 * r * k, .16 / k + .05, .13 / k, F({ type: 'triangle' })); hiss(t, .03, .1, F({ f: 5000 })); },
    whoosh(t) { hiss(t, .32, .13, F({ type: 'bandpass', f: 500, to: 2300, q: 1.6, a: .1 })); },
    splat(t) { hiss(t, .24, .4, F({ type: 'lowpass', f: 2600, to: 200 })); tone(t, 240, .16, .34, F({ to: 66 })); for (const [d, f] of [[.1, 520], [.17, 700], [.25, 430]]) chirp(t + d, f, f * 1.6, .045, .07, 'sine'); },
    crumb(t) { hiss(t, .1, .2, F({ type: 'lowpass', f: 3200, to: 500 })); chirp(t, 640, 1250, .08, .12); },
    thud(t) { tone(t, 180, .07, .13, F({ to: 80 })); hiss(t, .04, .07, F({ type: 'bandpass', f: 1200, q: 1 })); },
    boom(t) { tone(t, 120, .7, .6, F({ to: 28 })); hiss(t, .75, .42, F({ type: 'lowpass', f: 2400, to: 90 })); hiss(t, .06, .25, F({ f: 2500 })); },
    click(t) { hiss(t, .025, .2, F({ type: 'bandpass', f: 3200, q: 3 })); chirp(t, 1700, 900, .03, .07, 'square'); },
    reload(t) { FX.click(t); FX.click(t + .13); hiss(t + .05, .1, .08, F({ type: 'bandpass', f: 1800, to: 3000, q: 2 })); },
    ready(t) { FX.click(t); chirp(t + .02, 620, 1240, .09, .14); },
    gold(t) { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(t + i * .055, f, .3, .1, F())); },
    heart(t) { [523, 784, 1047].forEach((f, i) => tone(t + i * .09, f, .3, .15, F({ type: 'triangle' }))); },
    ouch(t) { FX.splat(t); chirp(t + .05, 520, 190, .26, .13); },
    whew(t) { chirp(t, 1250, 520, .22, .1, 'sine'); },
    dizzy(t) { for (let i = 0; i < 6; i++) chirp(t + i * .13, i % 2 ? 420 : 640, i % 2 ? 640 : 420, .13, .1); },
    roar(t) { tone(t, 72, 1.3, .4, F({ type: 'sawtooth', to: 46, cut: 700, cutTo: 200, a: .15 })); for (const d of [0, .5]) { tone(t + d, 110, .45, .3, F({ type: 'sawtooth', to: 82, cut: 900 })); tone(t + d, 155.6, .45, .2, F({ type: 'sawtooth', to: 116, cut: 900 })); } },
    alarm(t) { for (const d of [0, .16]) tone(t + d, 740, .12, .1, F({ type: 'square', cut: 2200 })); },
    ko(t) { FX.boom(t); for (let i = 0; i < 8; i++) tone(t + .2 + i * .07, 1200 - i * 110, .1, .1, F({ type: 'triangle' })); },
    step(t) { tone(t, 120, .06, .1, F({ to: 70 })); },
    // old game console noises
    blip(t, r) { tone(t, 660 * r, .05, .075, F({ type: 'square' })); tone(t + .045, 990 * r, .08, .075, F({ type: 'square' })); },
    bit(t, r) { chirp(t, 900 * r, 140, .13, .1, 'square'); hiss(t, .1, .16, F({ type: 'lowpass', f: 3600, to: 500 })); },
    tick(t) { tone(t, 210, .03, .07, F({ type: 'square' })); },
    march(t, r) { tone(t, 82 * r, .08, .16, F({ type: 'square', cut: 700 })); },
    drop(t) { chirp(t, 1300, 420, .22, .045, 'square'); },
    dive(t) { for (let i = 0; i < 5; i++) chirp(t + i * .07, 1100 - i * 120, 700 - i * 90, .06, .06, 'square'); },
    power(t) { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(t + i * .055, f, .09, .08, F({ type: 'square' }))); },
    crunch(t, r) { hiss(t, .09, .2, F({ type: 'lowpass', f: 3000 * r, to: 400 })); chirp(t, 420 * r, 900 * r, .07, .07, 'square'); },
    munch(t, r) { chirp(t, 300 * r, 620 * r, .05, .05, 'triangle'); },
    down(t) { [784, 587, 440, 330].forEach((f, i) => tone(t + i * .06, f, .07, .07, F({ type: 'square' }))); },
    meow(t) { tone(t, 620, .16, .13, F({ type: 'sawtooth', to: 980, cut: 1700, q: 6, a: .03 })); tone(t + .15, 980, .3, .13, F({ type: 'sawtooth', to: 420, cut: 1900, cutTo: 700, q: 6 })); },
    boo(t) { chirp(t, 420, 1150, .12, .1, 'square'); chirp(t + .1, 1150, 260, .2, .08, 'square'); },
    boom8(t, r) { hiss(t, .34, .36, F({ type: 'lowpass', f: 2200 * r, to: 120 })); tone(t, 150 * r, .3, .22, F({ type: 'square', to: 36, cut: 900 })); },
    hurt(t, r) { chirp(t, 300 * r, 760 * r, .07, .12, 'square'); chirp(t + .06, 760 * r, 240 * r, .1, .1, 'square'); },
    saucer(t) { for (let i = 0; i < 6; i++) chirp(t + i * .11, i % 2 ? 620 : 880, i % 2 ? 880 : 620, .11, .05, 'square'); },
    cart(t) { hiss(t, .06, .2, F({ type: 'bandpass', f: 900, q: 1 })); tone(t + .3, 130, .08, .22, F({ type: 'square', cut: 800 })); hiss(t + .3, .05, .2, F({ f: 3000 })); tone(t + .5, 988, .08, .08, F({ type: 'square' })); tone(t + .58, 1319, .3, .08, F({ type: 'square' })); },
    zapped(t) { for (let i = 0; i < 7; i++) tone(t + i * .035, i % 2 ? 180 : 540, .035, .11, F({ type: 'square' })); chirp(t + .25, 500, 90, .25, .1, 'square'); },
    zap8(t, r) { chirp(t, 1500 * r, 240 * r, .1, .1, 'square'); },
    beam8(t, r) { chirp(t, 700 * r, 90, .24, .13, 'square'); hiss(t, .16, .14, F({ type: 'lowpass', f: 3500, to: 500 })); },
    turbo8(t, r) { chirp(t, 1900 * r, 700 * r, .045, .08, 'square'); },
    mega8(t) { FX.boom8(t, 1.3); chirp(t, 240, 1200, .2, .09, 'square'); },
    // Sunny Smash
    swing(t, r) { hiss(t, .16, .16, F({ type: 'bandpass', f: 700 * r, to: 2600 * r, q: 1.4, a: .03 })); },
    smack(t, r) { hiss(t, .035, .3, F({ type: 'bandpass', f: 1900 * r, q: 1.1 })); tone(t, 430 * r, .11, .34, F({ to: 190 * r })); tone(t, 940 * r, .05, .14, F({ type: 'triangle', to: 620 * r })); },
    sweet(t) { FX.smack(t, 1.12); tone(t + .02, 1568, .28, .1, F({ type: 'triangle' })); tone(t + .08, 2093, .34, .09, F({ type: 'triangle' })); },
    blaze(t) { FX.smack(t, .8); tone(t, 130, .3, .36, F({ to: 45 })); hiss(t, .5, .2, F({ type: 'bandpass', f: 600, to: 3600, q: .8 })); },
    bounce(t, r) { tone(t, 250 * r, .09, .22, F({ to: 120 * r })); hiss(t, .03, .06, F({ type: 'bandpass', f: 1200, q: 1 })); },
    // Bonk Boxing
    whack(t, r) { hiss(t, .04, .34, F({ type: 'bandpass', f: 1500 * r, q: 1 })); tone(t, 300 * r, .13, .42, F({ to: 120 * r })); chirp(t + .02, 620 * r, 340 * r, .1, .1); },
    bonk(t, r) { tone(t, 520 * r, .2, .4, F({ to: 210 * r })); tone(t, 1040 * r, .1, .16, F({ type: 'triangle', to: 480 * r })); hiss(t, .03, .3, F({ type: 'bandpass', f: 2400, q: 1.2 })); chirp(t + .1, 380 * r, 760 * r, .12, .09); },
    megabonk(t) { FX.bonk(t, .7); tone(t, 110, .5, .5, F({ to: 36 })); hiss(t, .5, .3, F({ type: 'lowpass', f: 2600, to: 140 })); for (let i = 0; i < 5; i++) tone(t + .12 + i * .07, 1319 + i * 220, .18, .08, F({ type: 'triangle' })); },
    clack(t, r) { for (const [d, k] of [[0, 1], [.045, 1.22]]) { tone(t + d, 860 * r * k, .07, .26, F({ type: 'triangle', to: 640 * r * k })); hiss(t + d, .025, .22, F({ type: 'bandpass', f: 2600 * r, q: 2 })); } },
    bell(t) { for (const [k, v] of [[1, .2], [2.4, .12], [3.9, .07], [5.3, .04]]) tone(t, 740 * k, 1.1 / k + .25, v, F({ type: 'triangle' })); hiss(t, .02, .2, F({ f: 5200 })); },
    bell3(t) { for (const d of [0, .24, .48]) FX.bell(t + d); },
    count(t, r) { tone(t, 330 * r, .16, .2, F({ type: 'triangle' })); tone(t, 660 * r, .1, .08, F()); hiss(t, .03, .12, F({ type: 'bandpass', f: 1400, q: 1 })); },
    net(t) { hiss(t, .2, .16, F({ type: 'lowpass', f: 900, to: 260 })); tone(t, 140, .14, .2, F({ to: 80 })); },
    toss(t) { chirp(t, 420, 760, .16, .1); },
    cheer(t, r) { for (const [d, f, v] of [[0, 1100, .13], [.08, 1700, .1], [.2, 850, .1]]) hiss(t + d, 1.1, v, F({ type: 'bandpass', f: f * r, to: f * r * 1.25, q: 1.3, a: .18 })); for (let i = 0; i < 9; i++) hiss(t + .1 + i * .083 + (i % 3) * .017, .04, .08, F({ type: 'bandpass', f: 1500 + i % 4 * 260, q: 1.2 })); },
    aww(t) { for (const f of [330, 415, 494]) tone(t, f, .7, .035, F({ type: 'sawtooth', to: f * .72, a: .08, cut: 900, cutTo: 420, hold: .4 })); hiss(t, .7, .05, F({ type: 'bandpass', f: 700, to: 420, q: 1.5, a: .1 })); },
    /* Who's the Quack? */
    qrole(t) { tone(t, 98, 1, .16, F({ type: 'sawtooth', to: 147, a: .8, cut: 300, cutTo: 3600, hold: .95 })); tone(t, 98.8, 1, .12, F({ type: 'sawtooth', to: 148, a: .8, cut: 300, cutTo: 2600, hold: .95 })); hiss(t + .3, .7, .1, F({ type: 'bandpass', f: 500, to: 4200, q: 1.2, a: .6 })); const u = t + 1; tone(u, 110, 1.9, .3, F({ to: 38 })); hiss(u, .5, .16, F({ type: 'lowpass', f: 2600, to: 120 })); for (const [f, v] of [[1760, .05], [2637, .035], [2217, .03]]) tone(u, f, 2.4, v, F({ vib: .004 })); },
    qfound(t) { tone(t, 130, 1.3, .55, F({ to: 34 })); hiss(t, .1, .35, F({ type: 'bandpass', f: 1800, q: .7 })); hiss(t, .8, .22, F({ type: 'lowpass', f: 1800, to: 100 })); for (const [d, l] of [[0, .22], [.3, .22], [.6, 1.1]]) for (const f of [220, 233, 330, 466]) tone(t + d, f, l, .05, F({ type: 'sawtooth', to: l > 1 ? f * .94 : f, a: .01, cut: 2400, cutTo: 900, hold: .6 })); },
    qmeet(t) { for (const [d, l] of [[0, .16], [.22, .16], [.44, .8]]) { for (const f of [262, 392, 523]) tone(t + d, f, l, .06, F({ type: 'sawtooth', a: .012, cut: 2600, cutTo: 1300, hold: .7 })); tone(t + d, 1047, l + .25, .06, F()); tone(t + d, 131, l, .16, F({ type: 'triangle', hold: .6 })); } },
    qalarm(t) { for (const [f, v] of [[185, .13], [233, .09], [277, .07], [554, .04]]) { tone(t, f, .34, v, F({ type: 'sawtooth', a: .02, cut: 2100, q: 2, hold: .8 })); tone(t + .3, f * .84, .75, v * .8, F({ type: 'sawtooth', a: .02, cut: 1700, cutTo: 500, q: 2, hold: .3 })); } },
    qdark(t) { FX.click(t); tone(t + .04, 420, 1, .16, F({ type: 'sawtooth', to: 42, cut: 1500, cutTo: 160, hold: .5 })); tone(t + .04, 210, 1.1, .22, F({ to: 30 })); hiss(t, .1, .2, F({ type: 'bandpass', f: 1500, q: 1 })); },
    qfix(t) { FX.click(t); tone(t + .05, 90, .4, .16, F({ type: 'sawtooth', to: 360, a: .05, cut: 400, cutTo: 2200, hold: .7 })); for (const f of [659, 988]) tone(t + .42, f, .4, .09, F({ type: 'triangle' })); },
    qdone(t) { [587, 740, 880, 1175].forEach((f, i) => { tone(t + i * .095, f, i > 2 ? .7 : .22, .13, F({ type: 'triangle' })); tone(t + i * .095, f * 2, .12, .03, F()); }); },
    qvote(t) { tone(t, 698, .07, .1, F({ type: 'square', cut: 2400, hold: .6 })); tone(t + .09, 932, .12, .1, F({ type: 'square', cut: 2400, hold: .5 })); },
    qtick(t) { tone(t, 784, .09, .13, F({ type: 'triangle' })); hiss(t, .02, .1, F({ type: 'bandpass', f: 2600, q: 2 })); },
    qko(t) { hiss(t, .12, .3, F({ type: 'bandpass', f: 900, to: 5200, q: 1.4, a: .05 })); tone(t + .1, 170, .4, .34, F({ to: 40 })); hiss(t + .1, .12, .35, F({ type: 'lowpass', f: 3000, to: 300 })); for (const k of [1, 2.3, 3.9]) tone(t + .12, 610 * k, .7 / k, .07 / k, F({ type: 'triangle' })); tone(t + .3, 480, .5, .06, F({ to: 150 })); },
    qdrain(t) { for (let i = 0; i < 4; i++) hiss(t + i * .05, .04, .16, F({ type: 'bandpass', f: 1500 + i * 420, q: 3 })); for (const f of [410, 1130, 1790]) tone(t + .22, f, .3, .05, F({ type: 'triangle', to: f * .97 })); tone(t + .22, 120, .16, .3, F({ to: 60 })); hiss(t + .3, .3, .1, F({ type: 'bandpass', f: 700, to: 260, q: 2, a: .08 })); },
    qout(t) { for (const [f, v] of [[73.4, .16], [110, .1], [146.8, .06], [174.6, .05], [220, .035]]) for (const d of [-7, 7]) tone(t, f, 4.6, v * .6, F({ type: 'sawtooth', a: .5, det: d, cut: 900, cutTo: 260, hold: .45 })); for (let i = 0; i < 6; i++) hiss(t + .15 + i * .42, .05, .09, F({ type: 'bandpass', f: 520, q: 1.5 })); },
    qwin(t) { for (const f of [130.8, 196, 261.6, 329.6, 392]) for (const d of [-6, 6]) tone(t, f, 4.2, .035, F({ type: 'sawtooth', a: .12, det: d, cut: 1800, cutTo: 700, hold: .5 })); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(t + .1 + i * .13, f, i > 4 ? 1.6 : .4, .11, F({ type: 'triangle' }))); },
    qlose(t) { tone(t, 65, 4, .18, F({ to: 49, hold: .5 })); for (const f of [130.8, 155.6, 185, 261.6]) for (const d of [-9, 9]) tone(t, f, 4.2, .045, F({ type: 'sawtooth', to: f * .94, a: .1, det: d, cut: 1300, cutTo: 300, hold: .4 })); FX.quack(t + .9, .8); FX.quack(t + 1.35, .7); },
    /* Grim Rounds: the rules */
    card(t) { hiss(t, .13, .16, F({ type: 'bandpass', f: 1700, to: 4200, q: 1, a: .04 })); tone(t + .07, 523, .14, .12, F({ type: 'triangle' })); tone(t + .15, 784, .22, .12, F({ type: 'triangle' })); },
    lock(t, r) { tone(t, 440 * r, .06, .16, F({ type: 'triangle' })); tone(t + .05, 660 * r, .12, .15, F({ type: 'triangle' })); hiss(t, .02, .12, F({ type: 'bandpass', f: 2400, q: 2 })); },
    beep(t, r) { tone(t, 880 * r, .13, .16, F({ hold: .8 })); tone(t, 1760 * r, .1, .035, F({ hold: .7 })); },
    flat(t) { tone(t, 988, 1.25, .13, F({ hold: .93 })); tone(t, 1976, 1.1, .02, F({ hold: .9 })); },
    roll(t) { for (let i = 0; i < 22; i++) { hiss(t + i * .041, .04, .07 + i * .008, F({ type: 'bandpass', f: 1900, q: .7 })); tone(t + i * .041, 190, .035, .05 + i * .004, F({ to: 150 })); } },
    right(t) { [784, 988, 1175, 1568].forEach((f, i) => { tone(t + i * .06, f, i > 2 ? .55 : .16, .15, F({ type: 'triangle' })); tone(t + i * .06, f * 2, .12, .035, F()); }); hiss(t, .3, .05, F({ f: 7000 })); },
    wrong(t) { [[0, 233, .2], [.22, 220, .2], [.44, 208, .2], [.66, 196, .7]].forEach(([d, f, l]) => { for (const x of [-7, 7]) tone(t + d, f, l, .1, F({ type: 'sawtooth', a: .02, det: x, cut: 1500, cutTo: 700, q: 2, vib: l > .5 ? .03 : 0, hold: .7 })); }); tone(t, 70, .3, .3, F({ to: 45 })); },
    gasp(t) { hiss(t, .42, .18, F({ type: 'bandpass', f: 800, to: 2400, q: 1.4, a: .22 })); for (const f of [330, 415, 523]) tone(t, f, .4, .035, F({ type: 'sawtooth', to: f * 1.35, a: .1, cut: 1500, q: 4 })); },
    curtain(t) { hiss(t, .42, .22, F({ type: 'bandpass', f: 350, to: 1900, q: 1, a: .16 })); tone(t + .1, 105, .5, .4, F({ to: 45 })); },
    stamp(t) { tone(t, 150, .17, .55, F({ to: 48 })); hiss(t, .06, .35, F({ type: 'lowpass', f: 2600, to: 300 })); tone(t + .09, 95, .12, .2, F({ to: 60 })); },
    page(t) { hiss(t, .16, .3, F({ type: 'bandpass', f: 2200, to: 5200, q: .9, a: .06 })); hiss(t + .13, .1, .22, F({ type: 'bandpass', f: 4200, to: 1800, q: .9 })); },
    sulk(t) { [[0, 196, .26], [.28, 175, .26], [.56, 147, .75]].forEach(([d, f, l]) => { tone(t + d, f, l, .18, F({ type: 'sawtooth', a: .03, cut: 750, q: 2, hold: .6, to: l > .5 ? f * .82 : f })); tone(t + d, f / 2, l, .12, F({ type: 'triangle' })); }); },
    revive(t) { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(t + i * .08, f, .8, .1, F({ a: .03 }))); for (const f of [262, 330, 392]) tone(t, f, 1.3, .05, F({ type: 'triangle', a: .3, hold: .5 })); },
    grim(t) { [[0, .15], [.2, .15], [.4, 1.3]].forEach(([d, l]) => { for (const f of [73.4, 146.8, 174.6, 220, 293.7]) tone(t + d, f, l, .075, F({ type: 'sawtooth', a: .012, cut: 1500, cutTo: 420, hold: .5 })); tone(t + d, 73, l, .25, F({ to: 55 })); }); hiss(t + .4, 1.2, .16, F({ type: 'lowpass', f: 900, to: 90 })); },
    phone(t) { for (const d of [0, .3]) for (let i = 0; i < 7; i++) tone(t + d + i * .03, i % 2 ? 1320 : 1100, .032, .09, F({ type: 'square', cut: 3200 })); },
    evil(t) { for (let i = 0; i < 5; i++) { tone(t + i * .15, 250 - i * 14, .12, .2, F({ type: 'sawtooth', to: 170 - i * 9, cut: 950, q: 6, a: .015 })); hiss(t + i * .15, .05, .05, F({ type: 'bandpass', f: 900, q: 1 })); } },
    siren(t) { for (let i = 0; i < 4; i++) { const f = i % 2 ? 660 : 880; tone(t + i * .24, f, .24, .1, F({ type: 'square', cut: 1900, hold: .92 })); tone(t + i * .24, f, .24, .07, F({ type: 'triangle', hold: .92 })); } },
    tada(t) { [[0, 392, .12], [.15, 392, .12], [.3, 523, .9], [.3, 659, .9], [.3, 784, .9]].forEach(([d, f, l]) => { for (const x of [-6, 6]) tone(t + d, f, l, .075, F({ type: 'sawtooth', a: .015, det: x, cut: 2800, cutTo: 1200, hold: .6 })); tone(t + d, f, l, .06, F({ type: 'triangle' })); }); hiss(t + .3, .9, .1, F({ f: 5500 })); },
    /* Grim Rounds: the traps */
    gleam(t) { tone(t, 2350, .55, .07, F({ to: 3150 })); tone(t + .05, 3520, .5, .05, F()); hiss(t, .4, .09, F({ f: 7000, a: .12 })); },
    slash(t) { hiss(t, .2, .36, F({ type: 'bandpass', f: 5200, to: 800, q: .9 })); chirp(t, 2100, 420, .13, .12, 'sawtooth'); tone(t + .06, 1700, .3, .07, F({ type: 'triangle' })); tone(t + .06, 2760, .22, .05, F({ type: 'triangle' })); },
    gulp(t) { chirp(t, 330, 110, .12, .28, 'sine'); chirp(t + .13, 150, 380, .09, .2, 'sine'); },
    slide(t) { tone(t, 1450, .42, .13, F({ to: 340, vib: .02 })); hiss(t, .4, .03, F({ type: 'bandpass', f: 2400, to: 700, q: 3 })); },
    flop(t) { tone(t, 165, .11, .36, F({ to: 62 })); hiss(t, .08, .22, F({ type: 'lowpass', f: 1100, to: 200 })); },
    patter(t) { for (let i = 0; i < 7; i++) { tone(t + i * .068, i % 2 ? 290 : 235, .04, .17, F({ to: 140 })); hiss(t + i * .068, .02, .1, F({ type: 'bandpass', f: 1700, q: 1 })); } },
    boing(t, r) { for (let i = 0; i < 10; i++) chirp(t + i * .048, (i % 2 ? 450 : 230) * r, (i % 2 ? 230 : 450) * r, .05, .22 * (1 - i / 11), 'triangle'); },
    splash(t) { hiss(t, .75, .4, F({ type: 'lowpass', f: 5200, to: 350, a: .012 })); hiss(t + .05, .4, .16, F({ type: 'bandpass', f: 1400, q: .8 })); tone(t, 170, .22, .3, F({ to: 50 })); for (let i = 0; i < 4; i++) chirp(t + .3 + i * .09, 420 + i * 90, 760 + i * 110, .05, .08, 'sine'); },
    chomp(t) { hiss(t, .07, .4, F({ type: 'lowpass', f: 3000, to: 400 })); tone(t, 230, .1, .34, F({ type: 'square', to: 80, cut: 1000 })); hiss(t + .02, .03, .24, F({ type: 'bandpass', f: 2600, q: 2 })); },
    burp(t) { for (let i = 0; i < 10; i++) tone(t + i * .044, 128 - i * 5 + (i % 3) * 6, .05, .34 * (1 - i / 16), F({ type: 'sawtooth', cut: 760, q: 6, a: .008 })); },
    fall(t, r) { tone(t, 1750 * r, .95, .11, F({ to: 260 * r, a: .05, hold: .8 })); },
    pianodrop(t) { for (const f of [55, 65.4, 69.3, 98, 110, 130.8, 155.6, 185, 233, 277, 330, 415, 523]) tone(t + Math.random() * .02, f, 1.4, .075, F({ type: 'triangle' })); tone(t, 110, .5, .5, F({ to: 32 })); hiss(t, .5, .4, F({ type: 'lowpass', f: 2600, to: 160 })); hiss(t + .05, .06, .3, F({ type: 'bandpass', f: 1100, q: 1 })); hiss(t + .16, .05, .2, F({ type: 'bandpass', f: 1500, q: 1 })); },
    plink(t) { [1047, 1319, 988, 1568, 1760].forEach((f, i) => { tone(t + i * .085, f, .32, .13, F({ type: 'triangle' })); tone(t + i * .085, f * 2, .08, .04, F()); }); },
    whee(t, r) { tone(t, 480 * r, .55, .13, F({ to: 1750 * r, a: .04, hold: .8 })); },
    fuse(t) { hiss(t, .8, .1, F({ f: 5200, a: .04 })); for (let i = 0; i < 12; i++) hiss(t + i * .06 + (i % 3) * .012, .018, .16, F({ type: 'bandpass', f: 3000 + i % 4 * 700, q: 3 })); },
    cannon(t) { FX.boom(t); tone(t + .03, 95, .9, .2, F({ to: 24, a: .03 })); hiss(t + .1, .9, .16, F({ type: 'bandpass', f: 500, to: 2600, q: .8, a: .2 })); },
    ting(t) { for (const [k, v] of [[1, .1], [1.5, .05], [2.01, .03]]) tone(t, 3136 * k, .6 / k, v, F()); },
    plop(t, r) { chirp(t, 360 * r, 1150 * r, .075, .26, 'sine'); tone(t, 170, .06, .2, F({ to: 80 })); hiss(t + .03, .07, .07, F({ type: 'lowpass', f: 1500, to: 400 })); },
    flush(t) { hiss(t, 1.7, .3, F({ type: 'bandpass', f: 1500, to: 280, q: .7, a: .12 })); hiss(t, 1.4, .16, F({ type: 'lowpass', f: 700, to: 160, a: .2 })); for (let i = 0; i < 12; i++) chirp(t + .5 + i * .09, 260 - i * 8, 120 + (i % 3) * 30, .07, .1, 'sine'); },
    gurgle(t) { for (let i = 0; i < 9; i++) { const f = 150 + i * 53 % 130; chirp(t + i * .075, f, f * (i % 2 ? 1.9 : .6), .07, .22, 'sine'); } hiss(t, .6, .07, F({ type: 'lowpass', f: 600, to: 250, a: .1 })); },
    poke(t) { chirp(t, 700, 2100, .09, .34); hiss(t, .04, .4, F({ type: 'bandpass', f: 3400, q: 1.4 })); },
    inflate(t) { tone(t, 170, .95, .11, F({ type: 'sawtooth', to: 640, a: .06, cut: 1300, q: 5, hold: .85 })); hiss(t, .95, .1, F({ type: 'bandpass', f: 900, to: 2600, q: 1.4, a: .1 })); },
    raspberry(t) { for (let i = 0; i < 30; i++) tone(t + i * .034, (330 + 190 * Math.sin(i * .8)) * (1 - i * .012), .036, .17 * (1 - i / 42), F({ type: 'sawtooth', cut: 1700, q: 4 })); hiss(t, .95, .1, F({ type: 'bandpass', f: 2800, to: 900, q: 1 })); },
    charge(t) { tone(t, 280, .8, .13, F({ to: 2700, a: .05, hold: .9 })); tone(t, 140, .8, .05, F({ type: 'square', to: 1350, a: .05, cut: 2400, hold: .9 })); tone(t + .78, 2700, .1, .1, F({ type: 'square', cut: 3600 })); },
    zapbig(t) { for (let i = 0; i < 16; i++) tone(t + i * .036, i % 2 ? 92 : 1250 + i % 5 * 170, .037, .17, F({ type: 'square', cut: 4200 })); hiss(t, .6, .22, F({ f: 3600 })); tone(t, 120, .45, .42, F({ to: 38 })); },
    crumble(t) { for (let i = 0; i < 12; i++) { hiss(t + i * .055, .06, .46 * (1 - i / 15), F({ type: 'lowpass', f: 2200 - i * 110, to: 300 })); tone(t + i * .055, 420 - i % 4 * 70, .04, .14, F({ type: 'triangle' })); } },
    saucerin(t) { tone(t, 420, 1, .11, F({ to: 760, a: .1, vib: .09, hold: .8 })); tone(t, 846, .9, .035, F({ to: 1530, a: .1, vib: .09 })); },
    beam(t) { for (let i = 0; i < 18; i++) chirp(t + i * .05, i % 2 ? 460 : 780, i % 2 ? 780 : 460, .05, .06, 'square'); tone(t, 150, .95, .13, F({ a: .1, hold: .8 })); },
    swallow(t, r) { chirp(t, 210 * r, 1500 * r, .22, .2, 'sine'); hiss(t + .1, .12, .1, F({ type: 'bandpass', f: 900, to: 3000, q: 2 })); },
    saucerout(t) { tone(t, 700, .6, .11, F({ to: 3400, a: .03, vib: .05 })); hiss(t, .5, .08, F({ type: 'bandpass', f: 1200, to: 5200, q: 1.5, a: .1 })); },
    moo(t) { for (const [m, v] of [[1, .17], [1.01, .09]]) tone(t, 128 * m, .22, v, F({ type: 'sawtooth', to: 172 * m, cut: 620, q: 5, a: .05, hold: .9 })); for (const [m, v] of [[1, .18], [1.01, .1]]) tone(t + .2, 172 * m, .85, v, F({ type: 'sawtooth', to: 122 * m, cut: 700, cutTo: 420, q: 5, a: .01, hold: .55 })); },
    thump(t) { tone(t, 125, .18, .48, F({ to: 42 })); hiss(t, .12, .24, F({ type: 'lowpass', f: 1300, to: 160 })); },
    yelp(t, r) { chirp(t, 640 * r, 1350 * r, .08, .2); chirp(t + .08, 1350 * r, 560 * r, .17, .18); },
    bubbles(t) { for (let i = 0; i < 9; i++) { const f = 250 + i * 97 % 260; chirp(t + i * .1, f, f * 2.3, .065, .17, 'sine'); } },
    slurp(t) { hiss(t, .45, .24, F({ type: 'bandpass', f: 700, to: 3600, q: 3, a: .12 })); tone(t, 240, .42, .1, F({ type: 'sawtooth', to: 900, cut: 1500, q: 4, a: .08 })); chirp(t + .44, 900, 300, .07, .14, 'sine'); },
    lid(t) { FX.clang(t, .72); tone(t, 520, .3, .16, F({ type: 'triangle', to: 500 })); hiss(t, .05, .25, F({ type: 'bandpass', f: 2200, q: 1.4 })); [.13, .22, .29, .34, .38].forEach((d, i) => tone(t + d, 640 + i * 22, .06, .2 * (1 - i * .14), F({ type: 'triangle' }))); },
    hatch(t) { hiss(t, .04, .3, F({ type: 'bandpass', f: 1500, q: 1.2 })); tone(t, 240, .14, .3, F({ type: 'square', to: 80, cut: 800 })); tone(t + .08, 290, .22, .08, F({ type: 'sawtooth', to: 440, cut: 1200, q: 7, a: .04 })); tone(t + .28, 110, .14, .3, F({ to: 55 })); },
    thudfar(t) { tone(t, 92, .3, .3, F({ to: 40 })); hiss(t, .25, .12, F({ type: 'lowpass', f: 420, to: 90 })); },
    pip(t, r) { chirp(t, 1000 * r, 1900 * r, .11, .28, 'sine'); chirp(t + .1, 1900 * r, 1300 * r, .08, .16, 'sine'); },
    horn(t) { for (const [d, l] of [[0, .13], [.18, .34]]) for (const f of [466, 587, 698]) tone(t + d, f, l, .075, F({ type: 'square', cut: 2600, a: .008, hold: .9 })); },
    engine(t) { for (let i = 0; i < 24; i++) tone(t + i * .044, 58 + i * 1.6 + (i % 2) * 5, .05, .24, F({ type: 'sawtooth', cut: 460 })); hiss(t, 1, .1, F({ type: 'lowpass', f: 500, to: 900, a: .2 })); },
    squashes(t) { for (const d of [0, .15]) { hiss(t + d, .17, .34, F({ type: 'lowpass', f: 1700, to: 180 })); chirp(t + d, 560, 130, .15, .2, 'triangle'); } chirp(t + .33, 300, 900, .1, .12, 'sine'); },
    mozzie(t) { for (const [f, v] of [[610, .07], [618, .06], [1224, .03]]) tone(t, f, .85, v, F({ type: 'sawtooth', to: f * 1.18, cut: 2600, a: .12, vib: .05, hold: .7 })); },
    rumble(t) { tone(t, 46, 1.35, .34, F({ type: 'sawtooth', to: 58, cut: 190, a: .3, hold: .7 })); hiss(t, 1.35, .32, F({ type: 'lowpass', f: 230, to: 320, a: .35 })); for (let i = 0; i < 8; i++) tone(t + .1 + i * .15, 74, .1, .18, F({ to: 44 })); },
    strike(t) { tone(t, 150, .22, .48, F({ to: 50 })); hiss(t, .18, .3, F({ type: 'lowpass', f: 3200, to: 300 })); for (let i = 0; i < 11; i++) tone(t + .02 + i * .034, 780 + i * 271 % 720, .08, .16 * (1 - i / 16), F({ type: 'triangle' })); },
    squeal(t) { for (let i = 0; i < 6; i++) tone(t + i * .13, 1650 - i * 130, .13, .07, F({ type: 'sawtooth', to: 1420 - i * 120, cut: 3800, q: 5, a: .02, hold: .7 })); },
    whooshbig(t) { hiss(t, .55, .34, F({ type: 'bandpass', f: 220, to: 1700, q: .9, a: .28 })); tone(t, 60, .5, .16, F({ to: 110, a: .25 })); },
    slam(t) { tone(t, 98, .55, .6, F({ to: 30 })); hiss(t, .42, .42, F({ type: 'lowpass', f: 2000, to: 90 })); hiss(t, .03, .3, F({ f: 2600 })); },
    freeze(t) { for (let i = 0; i < 8; i++) tone(t + i * .055, 2093 + i * 263 % 1400, .3, .055, F()); hiss(t, .6, .07, F({ f: 7500, a: .1 })); },
    crunchice(t) { for (let i = 0; i < 7; i++) hiss(t + i * .062, .05, .46, F({ type: 'bandpass', f: 2600 + i % 3 * 900, q: 1 })); tone(t, 210, .4, .16, F({ type: 'sawtooth', to: 170, cut: 500 })); },
    vortex(t) { hiss(t, 1.5, .24, F({ type: 'bandpass', f: 180, to: 1000, q: 2, a: .5 })); tone(t, 54, 1.5, .24, F({ type: 'sawtooth', to: 150, cut: 340, a: .4, hold: .8 })); },
    zipup(t, r) { chirp(t, 260 * r, 2900 * r, .2, .15, 'sine'); hiss(t, .2, .16, F({ type: 'bandpass', f: 900, to: 6000, q: 1.5, a: .05 })); tone(t + .2, 1900 * r, .06, .1, F({ to: 600 * r })); },
    launch(t) { hiss(t, 1.3, .36, F({ type: 'lowpass', f: 500, to: 3400, a: .08 })); tone(t, 52, 1.25, .3, F({ type: 'sawtooth', to: 170, cut: 420, a: .06, hold: .6 })); },
    firework(t) { tone(t, 170, .4, .42, F({ to: 36 })); hiss(t, .5, .3, F({ type: 'lowpass', f: 3600, to: 200 })); for (let i = 0; i < 14; i++) hiss(t + .22 + i * .045 + (i % 3) * .014, .02, .14 * (1 - i / 18), F({ type: 'bandpass', f: 4200 + i % 4 * 900, q: 3 })); },
    spin(t) { for (let i = 0; i < 9; i++) { hiss(t + i * .105, .1, .18, F({ type: 'bandpass', f: i % 2 ? 420 : 720, q: 1.3, a: .03 })); tone(t + i * .105, i % 2 ? 84 : 98, .1, .14, F({ a: .02 })); } },
    squeaks(t) { for (const [d, r] of [[0, 1], [.24, 1.18], [.46, .9]]) FX.squeak(t + d, r); },
    stomp(t) { tone(t, 84, .75, .62, F({ to: 25 })); hiss(t, .5, .42, F({ type: 'lowpass', f: 1000, to: 70 })); for (let i = 0; i < 5; i++) hiss(t + .15 + i * .07, .03, .1 * (1 - i / 6), F({ type: 'bandpass', f: 1300, q: 1.5 })); },
    aray(t) { for (const [x, v] of [[1, .2], [1.008, .1]]) { tone(t, 400 * x, .17, v, F({ type: 'sawtooth', to: 520 * x, cut: 1700, q: 5, a: .03, hold: .9 })); tone(t + .17, 610 * x, .62, v * 1.1, F({ type: 'sawtooth', to: 380 * x, cut: 2300, cutTo: 900, q: 5, a: .015, hold: .6, vib: .02 })); } },
    fart(t) { for (let i = 0; i < 15; i++) tone(t + i * .042, 104 - i * 2.4 + 12 * Math.sin(i * 1.3), .046, .36 * (1 - i / 24), F({ type: 'sawtooth', cut: 780, q: 5, a: .006 })); hiss(t, .5, .07, F({ type: 'lowpass', f: 900, to: 300 })); },
    pick(t) { tone(t, 660, .1, .14, F({ type: 'triangle' })); tone(t + .07, 990, .16, .12, F({ type: 'triangle' })); },
  };
  // Recorded clips (sfx.js and sfx2.js), unpacked once for the game that uses them. Until they are here, the versions above play.
  const CL = globalThis.CLIPS ||= {}, buf = {}, got = {}; let siren = null;
  const unpack = async (a, k) => { try { const b = await a.decodeAudioData(Uint8Array.from(atob(CL[k]), c => c.charCodeAt(0)).buffer), d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .003) i++; buf[k] = [b, i / b.sampleRate]; } catch {} };
  function prep(a = ctx()) { return a && Promise.all(Object.keys(CL).map(k => got[k] ||= unpack(a, k))); }
  const hush = () => { try { siren?.stop(); } catch {} siren = null; };
  function clip(k, t) { if (/^q(fix|found|meet|win|lose)$/.test(k)) hush(); const b = buf[k]; if (!b) return false; const s = A.createBufferSource(); s.buffer = b[0]; s.connect(fxb); s.start(t, b[1]); if (k === 'qalarm') { hush(); siren = s; } return true; }
  function fx(k, r = 1, v = 1) { const a = running(); if (!a || muted()) return; if (JINGLES[k]) return jingle(k); if (!FX[k]) return; const old = fxb; if (v !== 1) { fxb = a.createGain(); fxb.gain.value = v; fxb.connect(old); } if (k in CL) prep(a); if (!clip(k, a.currentTime + .005)) FX[k](a.currentTime + .005, r); fxb = old; }
  function jingle(k) { const a = running(); if (!a || muted()) return; const m = mus; mus = fxb; for (const [t, q, l] of JINGLES[k]) V.bell(a.currentTime + .03 + t, midi(q), l, .3); mus = m; }
  return { play, fx, prep, jingle, SONGS, FX, JINGLES, get now() { return cur; }, bars: () => n,
    // for the tests: writes a song or an effect into any audio context, without a clock
    render(a, k, bars) { setup(a); if (SONGS[k]) { mus.gain.value = MG * SONGS[k].vol; let t = .05; for (let i = 0; i < bars; i++) t += bar(SONGS[k], i, t); return t; } if (JINGLES[k]) { mus = fxb; for (const [t, q, l] of JINGLES[k]) V.bell(.03 + t, midi(q), l, .3); return 3; } if (!clip(k, .02)) FX[k](.02, 1); return 2; } };
};
