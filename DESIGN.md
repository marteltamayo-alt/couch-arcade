# Laro design guide

Every game, old or new, follows this page. If a game needs something that is not here, add it here first, then use it.

## The idea

**Toy Manila.** Laro is one small world, built like a set of toys: the UST campus, Dapitan, España, Lacson, P. Noval, Plaza Mayor, Manila Bay, jeepneys, tricycles, carinderias and sari-sari stores. The same eighteen characters live in it and play every game. A student who walks past a game should think "that is our street" before "that is a game".

Warm and funny, never mean. Jokes are about heavy traffic, hell week and free soup, not about people.

## Two categories, one look

| | Med Games | Casual Games |
|---|---|---|
| What belongs here | Medicine, diagnosis, exams, hospital and campus duty | Racing, action, sports, puzzles, party games |
| Card colour | Teal `#0f8f83`, white and mint stripes | Red `#e8303a`, stripes in all jeepney colours |
| How-to card | Teal top | Red top |
| Everything else | Same | Same |

In `games.js` every game has `kind: 'med'` or `'casual'` and `where:` (its place in the world).

## Colours

| Name | Code | Used for |
|---|---|---|
| Ink | `#1d1a16` | Every outline and hard shadow, text on light colours |
| Cream | `#fff6e0` | Sheets, score bar, normal buttons |
| Gold | `#ffc917` | The one main button, first place, things to pick up |
| Red | `#e8303a` | Fire, danger, Casual Games |
| Blue | `#1f6fe0` | Second team, room code |
| Leaf | `#1c9a55` | Ready, correct, go |
| Teal | `#0f8f83` | Med Games |
| Night, dusk | `#1d1450`, `#3a1d72` | Behind menus |

The colours for buildings, roads and grass are in `laro.js` under `C`. Seat colours are in `COL` and always come with a shape next to them, so nobody has to tell colours apart.

## Type

- **Lilita One** for titles, scores and big words in a game. White or gold with an ink line.
- **Figtree** for everything you read. 800 on buttons, 500 in text. Never under 15 px on a phone.
- Sentence case. Short words. No emoji. Filipino where a student would say it ("Tara, laro tayo!"), English for instructions.

## Drawing

1. An ink line all round: 5 to 7 units on the 1600 × 900 stage, and the same look in 3D.
2. Flat colour with **one** darker shade. No gradients on objects; skies and deep backgrounds may have one.
3. Light from the upper right. Shadows fall to the lower left.
4. Round corners. Toys have no sharp edges.
5. No photos, no realistic textures, no seal or logo of the university.

Flat games borrow their places from `laro.js` (`L.place(c, 'main', x, y, size)`), 3D games from `laro3.js`. A new building is drawn once there, not inside a game.

### Which technique

- **2D from above** for party games where everyone shares one screen.
- **3D toys** (`toy()` material and ink outline) for games with depth: driving, flying, sports, aiming.
- **Pixels** only in Pixel Panic, because it happens inside an old computer. Its frame and menus are normal Laro.

## Characters

All eighteen are in `cast.js`, once as a flat drawing and once as colours for the 3D heads in `head.js`.

- A head of 50 units, wider than high. Big eyes with a white spark, small mouth, pink cheeks.
- In 3D: large round head, small body, short legs, ink outline.
- A character is **who** you are; the seat colour is **which player** you are. Show both: clothes or a ring in the seat colour.
- Names are Filipino food or a friendly nickname. No names of real people in the code or the game.
- New character: flat drawing first, add the `skin` entry, then look at it with `castsheet` in all sizes.

## Screens

Every game goes through the same steps, and gets them for free from the shell:

1. **How-to card**: name, place, three short steps, everyone who plays. Skipped with a tap.
2. **3, 2, 1, Laro!**
3. **Score bar** on top: face, name, score. A game returns its number from `hud(p, s)`. Use `board: 1` only if the game draws its own, in the same cream and ink.
4. **Pause** button in the corner (or Escape, or the phone): Keep playing, Restart, Exit game, with the controls and settings below.
5. **Results**: podium in front of the Main Building, list, new badges, Play again, Pick another game.
6. **Leaderboard and badges** are kept on the device.

Do not build your own version of any of these.

## Buttons and the phone

- Cream button, 3 px ink line, 4 px hard shadow. Pressed: it moves down and the shadow shrinks.
- One gold button on a screen: what most people want next.
- At least 46 px high. Big buttons for what you press while looking at the TV.
- The phone must work upright and sideways.

## Movement and sound

- 80 ms for presses, 200 to 350 ms for things that appear, with a small bounce.
- **Less motion** in Settings (and on the device) turns off shaking, flashes, confetti and bounces. Check `calm` before you add one.
- Sounds are made in `tunes.js`. Same event, same sound in every game: pick up, hit, win, lose. Buzzes go through `buzz.js`.

## Speed

- Draw what stands still once, then reuse it. Only moving things are drawn every frame.
- A game's files load when it is opened. Keep a 2D game under 60 kB and a card picture under 65 kB.
- Test on a phone with a slow connection and on a computer without a graphics card.

## Before a game goes in

- [ ] Has `kind`, `where`, three how-to steps, `how`, `small`, `keys`
- [ ] Uses the shared places, characters, score bar, pause and results
- [ ] Works with the keyboard, one phone and eight phones, and with computer players
- [ ] Looks right at 1600 × 900, 1024 × 640 and on a phone upright and sideways
- [ ] Works with Less motion and Big names and scores switched on
- [ ] Saved progress from older versions still opens
- [ ] Card picture made from the real game, 960 × 540 and 480 × 270
