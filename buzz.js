// Makes the phone buzz: for each shot, and when the racket meets the ball.
// Android phones have a vibration command. iPhones don't: the only buzz a web page can get there is the tick of an
// on/off switch that a real finger flips. So on iPhones an invisible switch is put under the finger, either for one tap
// (one tick as the finger lifts) or while a finger rests on the screen (ticks as it moves).
// The iPhone part is adapted from "vibration" 0.1.1, https://github.com/ilyassesalama/vibration
(globalThis.MV ||= {}).buzz = 2;
/*! MIT License. Copyright (c) 2026 Ilyasse
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
const Buzz = (() => {
  const now = () => performance.now(), can = typeof navigator.vibrate === 'function';
  const ios = !can && navigator.maxTouchPoints > 0 && 'switch' in HTMLInputElement.prototype && CSS.supports('-webkit-touch-callout', 'none');
  const quiet = { capture: true, passive: true }, TOUCH = ['pointerover', 'pointerenter', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerout', 'pointerleave', 'touchstart', 'touchmove', 'touchend', 'touchcancel'];
  const swi = () => { const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; return i; };
  // Handlers on the page should see the element that was really touched, not the helper lying on it
  const retell = (e, target, path) => Object.defineProperties(e, { target: { configurable: true, get: () => target }, srcElement: { configurable: true, get: () => target }, composedPath: { configurable: true, value: () => path.slice() } });

  /* ---------- a finger resting on the screen: the switch follows it, and flips under it when a tick is wanted ---------- */
  const WIDE = 4000, HOLD = 250, GAP = 45, REST = '-webkit-appearance:none;appearance:none;position:absolute;left:0;top:0;width:100%;height:100%;margin:0;padding:0;border:0;opacity:0;pointer-events:auto';
  const rests = new WeakMap(), byEl = new WeakMap(); let drag = null, wired = false;
  function put(d) { const { host, sw } = d.on, r = host.getBoundingClientRect(), k = r.width / host.offsetWidth || 1; sw.style.cssText = `-webkit-appearance:none;appearance:none;position:absolute;top:0;left:${(d.x - r.left) / k - WIDE * (d.side ? .75 : .25)}px;width:${WIDE}px;height:8px;margin:0;padding:0;border:0;opacity:0;pointer-events:none`; void sw.offsetWidth; }
  const mine = l => { for (const t of l) if (t.identifier === drag.id) return t; };
  function wire() {
    wired = true;
    addEventListener('touchstart', e => { const on = rests.get(e.target); if (!on || drag || e.targetTouches.length !== 1) return; const t = e.changedTouches[0], target = on.host.parentElement, path = e.composedPath().filter(n => n !== on.host); drag = { on, id: t.identifier, t0: now(), x: t.clientX, side: 0, want: 0, till: 0, last: 0, target, path }; put(drag); }, quiet);
    addEventListener('touchmove', e => { if (!drag || e.target !== drag.on.host) return; const t = mine(e.changedTouches), n = now(); if (!t) return; drag.x = t.clientX; if (n > drag.till) drag.want = 0; if (drag.want && n - drag.t0 >= HOLD && n - drag.last >= GAP) { drag.want--; drag.last = n; drag.side ^= 1; } put(drag); }, quiet);
    // Take the switch away before the finger is gone, so letting go is neither a click nor a tick
    const up = e => { if (!drag || e.target !== drag.on.host || mine(e.touches)) return; const { on, t0 } = drag; drag = null; on.sw.style.display = 'none'; void on.sw.offsetWidth; clearTimeout(on.back); on.back = setTimeout(() => { on.sw.style.cssText = REST; }, Math.max(0, t0 + HOLD + 50 - now())); };
    addEventListener('touchend', up, quiet); addEventListener('touchcancel', up, quiet);
    for (const t of [...TOUCH, 'gotpointercapture', 'lostpointercapture']) addEventListener(t, e => { if (drag && e.target === drag.on.host) retell(e, drag.target, drag.path); }, quiet);
  }
  // Lets hits be felt while a finger rests on this element. The element has to be positioned.
  function rest(el, on = true) {
    if (!ios) return; const old = byEl.get(el); if (!on) { if (old) { clearTimeout(old.back); if (drag?.on === old) drag = null; old.host.remove(); byEl.delete(el); } return; } if (old) return; if (!wired) wire();
    const host = document.createElement('buzz-rest'), sw = swi(), it = { host, sw }; host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'all:initial!important;position:absolute!important;inset:0!important;display:block!important;z-index:5!important;contain:strict!important;touch-action:none!important;-webkit-tap-highlight-color:transparent!important;-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important';
    sw.style.cssText = REST; host.attachShadow({ mode: 'closed' }).append(sw); rests.set(host, it); byEl.set(el, it); el.append(host);
  }

  /* ---------- a tap: as the finger lifts, a label with a switch waits under it for the click ---------- */
  let spot = null, label = null, flip = null, touch = null, busy = false, bye = 0;
  const away = () => { clearTimeout(bye); spot?.remove(); busy = false; if (flip) flip.disabled = true; }, reset = () => { away(); touch = null; };
  function wireTaps() {
    spot = document.createElement('buzz-tap'); spot.setAttribute('aria-hidden', 'true'); label = document.createElement('label'); label.style.cssText = 'position:absolute;inset:0;display:block;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none'; flip = swi(); flip.style.display = 'none'; flip.disabled = true; label.append(flip); spot.attachShadow({ mode: 'closed' }).append(label);
    addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return; if (!e.isPrimary) { if (touch) touch.off = 1; return; } const path = e.composedPath(); if (path[0] === spot && touch) { touch = { ...touch, x: e.clientX, y: e.clientY, off: 0, want: 0 }; return; }
      away(); const n = path[0], el = n instanceof Element && !rests.has(n) && n.closest('[data-buzz]'); touch = el ? { el, path: path.slice(path.indexOf(el)), x: e.clientX, y: e.clientY, off: 0, want: 0 } : null;
    }, quiet);
    // Not in the capture phase: by now the button has done its own work, and is back where it stays
    addEventListener('pointerup', e => {
      if (!touch || touch.off || !e.isPrimary) return; touch.el.append(spot); const s = spot.style; s.cssText = 'all:initial!important;position:fixed!important;display:block!important;z-index:9!important;contain:strict!important;pointer-events:auto!important;left:0!important;top:0!important;width:100px!important;height:100px!important';
      const o = spot.getBoundingClientRect(), k = o.width / 100 || 1; s.setProperty('left', (touch.x - 14 - o.left) / k + 'px', 'important'); s.setProperty('top', (touch.y - 14 - o.top) / k + 'px', 'important'); s.setProperty('width', 28 / k + 'px', 'important'); s.setProperty('height', 28 / k + 'px', 'important'); flip.disabled = false; clearTimeout(bye); bye = setTimeout(reset, 700);
    }, { passive: true });
    addEventListener('pointercancel', e => { if (e.isPrimary) reset(); }, quiet);
    // The finger's own click flips the switch, which is the tick. The second click, from the label to the switch, stays in here.
    addEventListener('click', e => { if (e.target !== spot) return; if (busy) return e.stopImmediatePropagation(); busy = true; if (!touch?.want) flip.disabled = true; setTimeout(reset, 0); }, quiet);
    addEventListener('input', e => { if (e.target === spot) e.stopImmediatePropagation(); }, quiet);
    for (const t of [...TOUCH, 'click']) addEventListener(t, e => { if (touch && e.target === spot) retell(e, touch.el, touch.path); }, quiet);
  }
  if (ios) wireTaps();

  // ms: how long to buzz. n: how many ticks that is worth on an iPhone.
  function hit(ms, n = 1) {
    if (can) { try { return navigator.vibrate(ms); } catch { return false; } } if (!ios) return false;
    if (drag) { drag.want = Math.min(4, Math.max(drag.want, n)); drag.till = now() + 420; return true; } if (touch && !touch.off) { touch.want = 1; return true; } return false;
  }
  return { hit, rest, ios, get resting() { return !!drag; } };
})();
