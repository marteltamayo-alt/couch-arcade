# Martel's Arcade

A party game console in the browser. Open it on a computer as the big screen and on phones as the controllers.

**Play: https://marteltamayo-alt.github.io/couch-arcade/**

- **Rug rally**, **Sandbox tanks**, **Ice shove**, **Paint party**, **Noodle trails**, **Hot potato** and **Sofa soccer**: up to eight players, with computer rivals.
- **Who’s the Quack?**: a secret-role game for one to eight on a cartoon version of the UST campus in Manila (a fan-made map, not made by the university). Everyone is a med student; one of them is a fake doctor. Your phone hides your role and shows only what is near you. Do rounds as little touch games, report whoever was knocked out, argue out loud and vote. The Quack fakes rounds, sneaks through drains and switches off the lights. Computer players fill up to six; four or more people is best.
- **Zombie fort**: one team against waves of zombies. The shop opens between levels and any time during a fight, for guns, stronger walls, turrets, a lightning tower, mines, armour and repairs. Hold Fire and drag to aim, throw grenades, and mend walls.
- **Martel vs. the Pie Bandits**: 3D shooting gallery for one to eight. Your phone is the blaster: point it at the screen to aim, press Fire, and dip it to reload and duck. Its screen shows your ammo. Three stages, each with a boss. Martel can be made to look like you.
- **Pixel Panic**: five tiny retro games for one to eight, all aimed with the phone: marching bugs, matching gems, a ghost maze that goes dark, a meteor shower and a boss made of blocks. Highest score wins.
- **Sunny Smash**: 3D tennis for one or two. Your phone is the racket: swing it and your player hits the ball. The phone’s gyroscope reads the whole swing: how hard, forehand or backhand, where the racket was heading, and whether you brushed up for topspin or chopped down for slice. Swinging straight up plays a lob, and timing matters too. Five computer rivals, or two people side by side in split screen.
- **Bonk Boxing**: 3D boxing with baseball bats for one or two. Your phone is the bat: swing left and right to hit, or chop down. Two shields: stand the phone up straight to stop side swings, or hold it sideways to stop chops. Knocked down? Shake the phone to beat the count. Three rounds against five computer rivals, or two people in split screen.
- **Turbo karts**: 3D kart racing on three tracks. Hold Drift and let go for a boost, drive into gifts for items, then use them. Split screen for up to eight.
- **Airplane war zone**: 3D dogfights over the islands with guns, missiles, flares and boost. Shoot down planes, cannons, gunboats and the whale airship. Split screen for up to eight.
- **Open road**: 3D driving in first or third person, with tilt steering. Up to four race in split screen (two players sit side by side), or drive alone in four modes with saved best scores.

## Files

| File | What it does |
|---|---|
| `index.html` | Lobby, phone controller and the first three party games |
| `party.js` | Paint party, Noodle trails, Hot potato, Sofa soccer and Zombie fort |
| `quack.js` | Who’s the Quack?: campus map, students, rules, computer players and the big screen |
| `quackpad.js` | Who’s the Quack? on the phone: role, view, little jobs, map and voting |
| `sfx.js` | Who’s the Quack?: recorded sound effects |
| `net.js` | Connects phones to the big screen (WebRTC, introduced by the free PeerJS service) |
| `tunes.js` | Music and sound effects, played live from notes in the code |
| `bang.js` | Martel vs. the Pie Bandits: rules, characters and stages |
| `pixel.js` | Pixel Panic: rules, pixel art and its five cartridges |
| `buzz.js` | Phone vibration for shots and racket hits (Android and iPhone) |
| `blaster.js` | The phone as a blaster: calibration, motion aiming and the ammo screen |
| `aim.js` | Steadies the aim on the phone, and on the big screen keeps the crosshair up with the hand |
| `tennis.js` | Sunny Smash: rules, computer rivals, players and court |
| `bonk.js` | Bonk Boxing: rules, computer rivals, boxers and ring |
| `racket.js` | The phone as a racket or a bat: setup, swing detection and its screen |
| `arena.js` | The two 3D party games, Turbo karts and Airplane war zone |
| `drive.js`, `drive.css` | Tilt sensor, calibration, pedals and settings for Open road |
| `road.js` | The Open road 3D game |
| `three.min.js`, `peerjs.min.js`, `qrcode.js` | Libraries: Three.js, PeerJS and qrcode-generator (all MIT licence) |

It installs as an app: **Install app** in Chrome, or **Add to Home Screen** on an iPhone. `sw.js` keeps a saved copy so it also opens offline.

There is no build step. Any static web host with https works; tilt steering needs https.
