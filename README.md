# Couch arcade

A party game console in the browser. Open it on a computer as the big screen and on phones as the controllers.

**Play: https://marteltamayo-alt.github.io/couch-arcade/**

- **Rug rally**, **Sandbox tanks** and **Ice shove**: up to eight players, with computer rivals.
- **Open road**: 3D driving in first or third person, with tilt steering. Up to four race in split screen, or drive alone in four modes with saved best scores.

## Files

| File | What it does |
|---|---|
| `index.html` | Lobby, phone controller and the three party games |
| `net.js` | Connects phones to the big screen (WebRTC, introduced by the free PeerJS service) |
| `drive.js`, `drive.css` | Tilt sensor, calibration, pedals and settings for Open road |
| `road.js` | The Open road 3D game |
| `three.min.js`, `peerjs.min.js`, `qrcode.js` | Libraries: Three.js, PeerJS and qrcode-generator (all MIT licence) |

It installs as an app: **Install app** in Chrome, or **Add to Home Screen** on an iPhone. `sw.js` keeps a saved copy so it also opens offline.

There is no build step. Any static web host with https works; tilt steering needs https.
