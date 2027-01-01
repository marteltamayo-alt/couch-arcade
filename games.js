// Every game's name, texts and buttons, and the small helpers a phone needs. The page loads this first, so the lobby shows at once.
// A game's own file, with its rules and pictures, follows when it is needed and starts from these values. The cards show them in this order.
(globalThis.MV ||= {}).games = 4;
const Games = (() => {
  const INK = '#1d1a16';
  const point = { btn: 'Fire', ctl: 'point', point: 1, few: 1, wide: 1, hold: 1, acts: [['load', 'Reload', 'R']], actOn: o => o[4] < 1 && o[0] < o[1], actName: () => 'Reload' };
  const swing = { btn: 'Swing', ctl: 'swing', swing: 1, pair: 1, board: 1, wide: 1, hold: 1, solid: 1 };
  const ITEMS = [['rocket', 'Rocket'], ['bubble', 'Bubble'], ['jelly', 'Jelly'], ['ball', 'Bouncy ball'], ['bee', 'Angry bee'], ['storm', 'Thundercloud'], ['mega', 'Mega']];

  // Zombie Fort. Guns: name, damage, time between shots, bullets, spread. Walls: name, strength. The other lists are prices, and KEEP the strength of the keep.
  const GUNS = [['Pistol', 14, .3, 1, .03], ['Shotgun', 12, .5, 6, .34], ['Machine gun', 13, .1, 1, .09], ['Minigun', 15, .05, 1, .13], ['Laser cannon', 46, .12, 1, .02]], GUNC = [0, 120, 280, 650, 1300];
  const WALLS = [['Wood fence', 110], ['Stone wall', 240], ['Steel wall', 480], ['Fortress', 950]], WALLC = [0, 220, 520, 1100], KEEP = [420, 600, 850, 1300], ARMC = [90, 220, 480], TURC = [150, 200, 250, 300, 500, 950], ZAPC = [300, 650, 1200];
  const int = v => Math.max(0, Math.floor(+v || 0));
  // What can be bought, for the shop on the big screen and on the phones.
  // x = [walls, turrets, turret level, zapper, mines left, anything damaged, seconds left, level, shop time], m = [points, gun, armour]
  const shop = (x, m) => {
    const [wl, tn, tl, zl, mn, dam, , lv] = x.map(int), [, gun, arm] = m.map(int), L = [];
    L.push(['gun', GUNS[gun + 1]?.[0] || GUNS[4][0], gun > 3 ? 'Best gun' : 'Your gun', GUNC[gun + 1] || 0]); L.push(['walls', WALLS[wl + 1]?.[0] || WALLS[3][0], wl > 2 ? 'Strongest walls' : 'Walls and keep', WALLC[wl + 1] || 0]);
    L.push(['turret', tn < 4 ? 'Auto turret' : 'Turret upgrade', tn < 4 ? tn + ' of 4 built' : tl > 1 ? 'Fully upgraded' : 'All four hit harder', TURC[tn + tl] || 0]); L.push(['zap', 'Zapper', zl > 2 ? 'Full power' : zl ? 'More lightning' : 'Lightning tower', ZAPC[zl] || 0]);
    L.push(['mines', 'Land mines', mn > 11 ? 'Field is full' : 'Six more outside', mn > 11 ? 0 : 90]); L.push(['armour', 'Armour', arm > 2 ? 'Best armour' : 'More health for you', ARMC[arm] || 0]); L.push(['fix', 'Repair', dam ? 'Mend walls and keep' : 'Nothing is broken', dam ? 50 + lv * 10 : 0]);
    return L.map(([k, n, d, c]) => ({ k, n, d, c }));
  };

  // few: starts without computer players, pair: for two, fill: computer players fill up to this many, board: no row of names on top,
  // solid: draws its own floor, hold: waits out the countdown, wide: a big card, rate: how often phones hear from the big screen (ms),
  // now: no countdown, quiz: questions with four answers on the phone
  const all = {
    grim: {
      name: 'Grim Rounds', how: '1,000 GIHO and ID-Rheuma questions against the clock. Get one wrong and it\u2019s the razor, the shark or Lola\u2019s slipper.', btn: 'Answer', ctl: 'quiz', small: 'Tap the right answer in time', bgc: '#2a2140', board: 1, hold: 1, wide: 1, quiz: 1, now: 1, jing: 1, img: 'grim', TRAPS: 22,
      LEVELS: ['Novice', 'Amateur', 'Pro', 'Legend'],
      RANKS: [['Clerk', 0], ['Junior intern', 25], ['Senior intern', 75], ['Resident', 150], ['Chief resident', 300], ['Fellow', 500], ['Consultant', 750], ['Department chair', 1000]]
    },
    quack: {
      name: 'Who\u2019s the Quack?', how: 'Med students on the UST campus. One is a fake doctor. Find the Quack before everyone is knocked out.', btn: 'Use', ctl: 'stick', small: 'Your phone hides your secret role', bgc: '#1b2f2a', board: 1, solid: 1, hold: 1, wide: 1, secret: 1, fill: 6, rate: 45, jing: 1, img: 'quack',
      keys: 'Arrow keys to walk, space to use things, F for the map', touch: 'Slide a finger to walk. Your secret role comes next.'
    },
    // Blasters: name, bullets, time between shots, reach, damage. all: hits everything in reach, auto: keeps firing while held
    bang: {
      ...point, name: 'Merienda Trouble', how: 'Your phone is the blaster. Point, fire, and dip it to reload and duck the pies.', solid: 1, bgc: INK, img: 'bang', small: 'Point your phone and fire', keys: 'Mouse to aim, click to fire, R to reload and duck', jing: 1,
      GUNS: [{ n: 'Popper', mag: 8, cd: .15, near: 16, dmg: 1 }, { n: 'Scatter', mag: 6, cd: .45, near: 80, dmg: 2, all: 1 }, { n: 'Buzzer', mag: 45, cd: .085, near: 22, dmg: 1, auto: 1 }, { n: 'Boomer', mag: 4, cd: .6, near: 30, dmg: 3, all: 1, blast: 210 }]
    },
    pixel: {
      ...point, name: 'Pixel Panic', how: 'Five retro games in a Dapitan computer shop. Point your phone and zap the glitch bugs.', bgc: '#0a0620', small: 'Point your phone, five retro games', retro: 1, keys: 'Mouse to aim, click to fire, R to reload',
      GUNS: [{ n: 'Zapper', mag: 12, cd: .14, near: 5, dmg: 1 }, { n: 'Wide beam', mag: 8, cd: .36, near: 18, dmg: 2, all: 1 }, { n: 'Turbo', mag: 50, cd: .08, near: 6, dmg: 1, auto: 1 }, { n: 'Mega bomb', mag: 4, cd: .6, near: 36, dmg: 4, all: 1 }]
    },
    tennis: { ...swing, name: 'Sunny Smash', how: 'Your phone is the racket. Swing it to play tennis on the campus court, for one or two.', bgc: '#8fd3f7', img: 'tennis', small: 'Swing your phone like a racket', keys: 'Click where you want the ball to go, or space with the arrow keys', touch: 'Tap where you want the ball to go' },
    bonk: { ...swing, bat: 1, name: 'Bonk Boxing', how: 'Your phone is the bat. Bonk your rival in the fiesta ring, and hold it up or sideways as a shield.', bgc: '#241f4a', img: 'bonk', small: 'Swing your phone like a bat', keys: 'Click left, right or high to swing. Hold the down arrow to block swings, or the up arrow to block chops', touch: 'Tap left, right or high to swing. Hold to block, high up for chops' },
    turbo: {
      name: 'Turbo Karts', how: 'Drift, grab gifts and blast rivals around España, Dapitan by night and Manila Bay.', img: 'turbo', btn: 'Drift', ctl: 'stick', bgc: INK, hold: 1, solid: 1, acts: [['item', 'Item', 'E']], keys: 'Arrow keys steer, hold space to drift, E uses your item', ITEMS,
      actOn: o => o[0] > 0, actName: o => o[0] > 0 ? 'Use ' + (ITEMS[o[0] - 1]?.[1] || 'item').toLowerCase() : o[0] < 0 ? 'Opening gift…' : 'Drive into a gift'
    },
    planes: {
      name: 'Airplane War Zone', how: 'Dogfight over Manila Bay. Guns, missiles and flares. Most points wins.', img: 'planes', btn: 'Fire', ctl: 'stick', bgc: INK, hold: 1, solid: 1, acts: [['miss', 'Missile', 'E'], ['flare', 'Flares', 'Q'], ['dash', 'Boost', 'F']], keys: 'WASD to fly, space to fire, E missile, Q flares, F boost',
      actOn: (o, i) => o[i] > 0, actName: (o, i) => ['Missile ' + o[0], 'Flares ' + o[1], 'Boost'][i], kick: () => [.19, 14]
    },
    kart: { name: 'Trike Rally', how: 'Three laps around the campus oval. Save your boost for the straights.', btn: 'Boost', ctl: 'steer', bgc: '#53b266' },
    tanks: { name: 'Jeepney Tanks', how: 'Traffic jam on España! Hold to fire. Shots bounce once. First to 7 pops wins.', goal: 7, btn: 'Fire', ctl: 'stick', bgc: '#534f64', kick: () => [.5, 32] },
    sumo: { name: 'Halo\u2011Halo Shove', how: 'Shove rivals off the melting ice, into the milk. Win 3 rounds.', goal: 3, btn: 'Dash', ctl: 'stick', bgc: '#d4a8e3' },
    paint: { name: 'Paint Party', how: 'Cover the campus plaza in your colour. Splat to blast rivals. Most paint wins.', btn: 'Splat', ctl: 'stick', bgc: '#f8f2e5', hold: 1 },
    trails: { name: 'Pancit Trails', how: 'Never touch a noodle on the bilao. Jump when trapped. Outlast the rest.', btn: 'Jump', ctl: 'steer', bgc: '#1b4e3e', hold: 1 },
    potato: { name: 'Hot Kamote', how: 'Pass the kamote before it blows up the carinderia. Last one standing wins.', btn: 'Dash', ctl: 'stick', bgc: '#f0d6a8', hold: 1 },
    soccer: { name: 'Kalye Soccer', how: 'Street football, two teams, one ball. Bump it or kick it. First to 5 goals wins.', goal: 5, btn: 'Kick', ctl: 'stick', bgc: '#585266', hold: 1, even: 1 },
    fort: {
      name: 'Zombie Fort', how: 'It\u2019s hell week. Hold the Arch of the Centuries with guns, walls and turrets.', btn: 'Fire', ctl: 'stick', bgc: '#285e4e', hold: 1, aim: 1, acts: [['shop', 'Shop', 'B'], ['nade', 'Grenade', 'E'], ['mend', 'Mend wall', 'Q']], keys: 'WASD to move, mouse or space to fire, B for the shop',
      shop, kick: o => { const g = GUNS[o?.[1]] || GUNS[0]; return [Math.max(.1, g[2]), g[2] > .2 ? 30 : 16]; }, table: { GUNS, GUNC, WALLS, WALLC, KEEP, ARMC, TURC, ZAPC }
    }
  };
  // Where each game belongs. kind: med or casual, icon: a drawing of ui.js, where: its place in the LARO world, steps: the three things the how-to-play card says
  const INFO = {
    grim: ['med', 'scythe', 'UST Hospital, night duty', ['Read the question on the big screen', 'Tap your answer before time runs out', 'Three mistakes and Dr. Grim gets you']],
    quack: ['med', 'duck', 'UST campus', ['Do your duties around the campus', 'Watch who acts strangely', 'Call a meeting and vote the Quack out']],
    bang: ['casual', 'pie', 'Lacson Avenue saloon', ['Point your phone at the screen', 'Tap to fire', 'Dip it to reload and duck the pies']],
    pixel: ['casual', 'bug', 'A computer shop on Dapitan', ['Point your phone at the screen', 'Tap to zap the glitch bugs', 'Dip it to reload']],
    tennis: ['casual', 'tennis', 'The campus court', ['Hold your phone like a racket', 'Swing when the ball is close', 'Early goes across, late goes straight']],
    bonk: ['casual', 'glove', 'The fiesta ring at Plaza Dapitan', ['Swing your phone to bonk', 'Hold it up to block swings', 'Hold it sideways to block chops']],
    turbo: ['casual', 'wheel', 'España, Dapitan, Manila Bay', ['Steer with the stick, it drives by itself', 'Hold Drift in the curves for a boost', 'Drive into gifts and use them']],
    planes: ['casual', 'plane', 'Manila Bay', ['Steer your plane with the stick', 'Hold Fire when a rival is in front', 'Drop flares when a missile follows you']],
    kart: ['casual', 'wheel', 'The campus oval', ['Steer left and right, it drives by itself', 'Stay off the grass', 'Save your boost for the straights']],
    tanks: ['casual', 'tank', 'España Boulevard at rush hour', ['Drive with the stick', 'Hold Fire. Shots bounce once', 'First to 7 pops wins']],
    sumo: ['casual', 'halo', 'A giant halo\u2011halo', ['Walk with the stick', 'Dash to shove the others off', 'The ice melts, so stay in the middle']],
    paint: ['casual', 'paint', 'Plaza Mayor', ['Walk to paint the floor', 'Splat paints a big spot and blasts rivals', 'Most paint at the end wins']],
    trails: ['casual', 'noodle', 'A bilao of pancit', ['Steer left and right, you never stop', 'Don\u2019t touch any noodle', 'Jump over one when you are trapped']],
    potato: ['casual', 'potato', 'A carinderia on P. Noval', ['Run from whoever holds the kamote', 'Bump into someone to pass it on', 'Don\u2019t hold it when it blows']],
    soccer: ['casual', 'soccer', 'A street off Dapitan', ['Run with the stick', 'Bump the ball or kick it', 'First team to 5 goals wins']],
    fort: ['casual', 'zombie', 'The Arch of the Centuries', ['Walk with the stick, drag Fire to aim', 'Spend your points in the shop', 'Keep the Arch standing']]
  };
  all.bang.team = all.fort.team = 1; // team: everyone wins or loses together
  for (const k in all) { const [kind, icon, where, steps] = INFO[k]; Object.assign(all[k], { kind, icon, where, steps }); }
  return all;
})();
if (typeof module === 'object') module.exports = Games;
