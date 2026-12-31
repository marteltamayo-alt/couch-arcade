// Two helpers for every 3D game: one gets everything ready before the start, the other keeps the pictures coming smoothly.
(globalThis.MV ||= {}).tools = 1;
// Draws everything once in a tiny corner, hidden things too, so the first hit or explosion does not make a game stop for a moment
const warmUp = (R, Sc) => {
  const T = THREE, L = [], cam = new T.PerspectiveCamera(60, 1, .5, 2600), go = () => { R.clear(); R.render(Sc, cam); }; Sc.traverse(o => { if (o.isLight) return; L.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  R.setScissorTest(true); R.setViewport(0, 0, 4, 4); R.setScissor(0, 0, 4, 4); try { go(); const C = (Sc.userData.cells || []).filter(m => m.rough); if (C.length) { for (const m of C) m.geometry = m.rough; go(); for (const m of C) m.geometry = m.near; } } finally { for (const [o, v, f] of L) { o.visible = v; o.frustumCulled = f; } }
};
// Keeps a 3D game at 60 pictures a second: it draws a little smaller when the computer is behind, and sharper again when there is room.
const Pacer = low => {
  let slow = 16.7, seen = 0, late = 0, since = 0, top = 1, upAt = -1e9, was = 0, vain = 0, from = 1, first = 0; const o = {
    q: 1, rest() { seen = 0; },
    tick(ms, now) { // says whether the size changed
      if (ms > 250) { seen = 0; return false; } if ((seen += Math.min(ms, 50)) < 600) { slow = 16.7; late = 0; since = now; return false; }
      slow += (ms - slow) * (1 - Math.exp(-ms / 500)); late = slow > 20.5 ? late + ms : 0; const t = now - since, q = o.q, less = Math.max(low, q - Math.min(.3, Math.max(.12, (slow - 16.7) / 60))); // far behind: a bigger step at once
      if (late > 600 && t > 1200) {
        since = now; if (!was) { from = q; first = slow; vain = 0; } else vain = slow > was * .93 ? vain + 1 : 0; if (now - upAt < 6000) top = less;
        if (vain > 1 || less === q) { if (slow > first * .85) o.q = from; vain = was = 0; since = now + 30000; } // smaller did not help: something else holds it back, so return to the sharp picture for a while
        else { was = slow; o.q = less; }
      } else if (slow < 18.3 && t > 2500) { was = vain = 0; if (t > 9000 && q < top) { o.q = Math.min(top, q + .15); upAt = since = now; } }
      return o.q !== q;
    } }; return o;
};
