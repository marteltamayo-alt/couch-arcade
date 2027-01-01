# Laro

A Filipino party game console in the browser, set around the UST campus and Manila. Open it on a computer as the big screen and on phones as the controllers.

**Play: https://marteltamayo-alt.github.io/couch-arcade/**

**Med Games**: Grim Rounds and Who’s the Quack? **Casual Games**: everything else. Everyone picks one of eighteen characters, who appear in every game.

- **Trike Rally**, **Jeepney Tanks**, **Halo-Halo Shove**, **Paint Party**, **Pancit Trails**, **Hot Kamote** and **Kalye Soccer**: up to eight players, with computer rivals.
- **Grim Rounds**: a medical quiz for one to eight, with 1,000 multiple-choice questions on gastroenterology, hematology and oncology, infectious diseases and rheumatology. Pick your answer on the phone before the clock runs out. Wrong or late, and Dr. Grim sends you to one of 22 cartoon traps, such as the giant razor, the shark tank or Lola’s slipper. Drawings support the questions where seeing something helps. Missed questions come back later and can be read again on the phone. For review only: check the answers against your own notes and books.
- **Who’s the Quack?**: a secret-role game for one to eight on a cartoon version of the UST campus in Manila (a fan-made map, not made by the university). Everyone is a med student; one of them is a fake doctor. Your phone hides your role and shows only what is near you. Do rounds as little touch games, report whoever was knocked out, argue out loud and vote. The Quack fakes rounds, sneaks through drains and switches off the lights. Computer players fill up to six; four or more people is best.
- **Zombie Fort**: one team against waves of zombies. The shop opens between levels and any time during a fight, for guns, stronger walls, turrets, a lightning tower, mines, armour and repairs. Hold Fire and drag to aim, throw grenades, and mend walls.
- **Merienda Trouble**: 3D shooting gallery for one to eight. Your phone is the blaster: point it at the screen to aim, press Fire, and dip it to reload and duck. Its screen shows your ammo. Three stages, each with a boss.
- **Pixel Panic**: five tiny retro games for one to eight, all aimed with the phone: marching bugs, matching gems, a ghost maze that goes dark, a meteor shower and a boss made of blocks. Highest score wins.
- **Sunny Smash**: 3D tennis for one or two. Your phone is the racket: swing it and your player hits the ball. The phone’s gyroscope reads the whole swing: how hard, forehand or backhand, where the racket was heading, and whether you brushed up for topspin or chopped down for slice. Swinging straight up plays a lob, and timing matters too. Five computer rivals, or two people side by side in split screen.
- **Bonk Boxing**: 3D boxing with baseball bats for one or two. Your phone is the bat: swing left and right to hit, or chop down. Two shields: stand the phone up straight to stop side swings, or hold it sideways to stop chops. Knocked down? Shake the phone to beat the count. Three rounds against five computer rivals, or two people in split screen.
- **Turbo Karts**: 3D kart racing on three tracks. Hold Drift and let go for a boost, drive into gifts for items, then use them. Split screen for up to eight.
- **Airplane War Zone**: 3D dogfights over the islands with guns, missiles, flares and boost. Shoot down planes, cannons, gunboats and the whale airship. Split screen for up to eight.
- **Open Road**: 3D driving in first or third person, with tilt steering. Up to four race in split screen (two players sit side by side), or drive alone in four modes with saved best scores.

## Weak internet

Made to work on slow Wi-Fi and small data plans:

- The page itself is small, and each game's files come when it is first opened. The rest loads quietly in the lobby, one file at a time, and never during a game. With data saving switched on, a file only comes when it is needed.
- `sw.js` keeps every file that was downloaded, so the next visit needs almost no data and also works offline.
- Phones and the big screen send only what changed. Movement takes a quick lane where only the newest position counts, so one lost packet holds nothing up.
- Games draw only what changed, and a little coarser on computers and phones that can't keep up.

The look, the characters and the rules for new games are in [DESIGN.md](DESIGN.md).

## Files

| File | What it does |
|---|---|
| `index.html` | Lobby, phone controller, and the loader that fetches the other files when they are needed |
| `games.js` | Name, texts and buttons of every game |
| `net.js` | Connects phones to the big screen (WebRTC, introduced by the free PeerJS service) |
| `sw.js` | Keeps downloaded files for the next visit |
| `classic.js` | Trike Rally, Jeepney Tanks and Halo-Halo Shove |
| `party.js` | Paint Party, Pancit Trails, Hot Kamote, Kalye Soccer and Zombie Fort |
| `grim.js` | Grim Rounds: rules, Dr. Grim, computer players and the big screen |
| `grimq.js` | Grim Rounds: the 1,000 questions, each with four answers and a short reason |
| `grimpics.js` | Grim Rounds: the drawings that go with the questions |
| `doom.js` | Grim Rounds: the students and the 22 traps |
| `grimpad.js` | Grim Rounds on the phone: answers, results and missed questions |
| `ward.js` | Who’s the Quack?: the campus and the students, for the big screen and the phones |
| `quack.js` | Who’s the Quack?: rules, computer players and the big screen |
| `quackpad.js` | Who’s the Quack? on the phone: role, view, little jobs, map and voting |
| `sfx.js`, `sfx2.js` | Who’s the Quack?: recorded sound effects (the second one for the big screen only) |
| `tunes.js` | Music and sound effects, played live from notes in the code |
| `bang.js` | Merienda Trouble: rules, characters and stages |
| `pixel.js` | Pixel Panic: rules, pixel art and its five cartridges |
| `buzz.js` | Phone vibration for shots and racket hits (Android and iPhone) |
| `blaster.js` | The phone as a blaster: calibration, motion aiming and the ammo screen |
| `aim.js` | Steadies the aim on the phone, and on the big screen keeps the crosshair up with the hand |
| `tennis.js` | Sunny Smash: rules, computer rivals, players and court |
| `bonk.js` | Bonk Boxing: rules, computer rivals, boxers and ring |
| `racket.js` | The phone as a racket or a bat: setup, swing detection and its screen |
| `arena.js` | The two 3D party games, Turbo Karts and Airplane War Zone, and the 3D parts the other games share |
| `cast.js` | The eighteen characters, drawn flat, and their colours for the 3D games |
| `laro.js` | Colours and places of the Laro world for the flat games and menus |
| `laro3.js` | The same places in 3D |
| `ui.js` | How-to card, countdown, score bar, results and badges |
| `head.js` | The characters' heads and faces for the 3D games |
| `tools.js` | Keeps the 3D games at a steady speed |
| `drive.js`, `drive.css` | Tilt sensor, calibration, pedals and settings for Open Road |
| `road.js` | The Open Road 3D game |
| `three.min.js`, `peerjs.min.js` | Libraries: Three.js r160 (only the parts these games use) and PeerJS, both MIT licence |
| `img/` | Pictures on the lobby cards, in two sizes |
| `fonts/` | Figtree and Lilita One, both SIL Open Font License |

The number after a file name in the page (`arena.js?v=8`) goes up whenever that file changes. The same number stands near the top of the file itself.

It installs as an app: **Install app** in Chrome, or **Add to Home Screen** on an iPhone.

There is no build step. Any static web host with https works; tilt steering needs https.
