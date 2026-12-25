// Version 2.0: a "2.0" badge slams onto the title logo once the menu has faded in.
// The landing sends a quick ripple outwards that the title's elements ride, and plays
// an impact with a short reverb on the game's sound-effects bus (so mute and the
// effects volume apply). Glyphs are drawn as vector shapes in the style of the
// supplied blocky font (2, full stop, 0).

const GLYPHS = {
  two: 'M0,8Q0,0 8,0H97Q105,0 105,8V84Q105,88 101,88H46V108H60V100Q60,96 64,96H105V140Q105,144 101,144H4Q0,144 0,140V64Q0,52 12,52H57V36H45V44H0Z',
  dot: 'M127,108H178V144H127Z',
  zero: 'M200,8Q200,0 208,0H297Q305,0 305,8V132Q305,144 293,144H212Q200,144 200,132ZM248,36V108H260V36Z',
};
const VIEW = { x: -14, y: -14, w: 342, h: 186 }; // glyphs span 305 x 144, plus stroke and extrude

function badgeSvg() {
  const d = `${GLYPHS.two}${GLYPHS.dot}${GLYPHS.zero}`;
  return `<svg viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" aria-hidden="true" focusable="false">
<defs><linearGradient id="v2fill" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff"/><stop offset=".38" stop-color="#8ff6ff"/><stop offset="1" stop-color="#16b8ff"/></linearGradient></defs>
<path d="${d}" transform="translate(8 11)" fill="#ff2f8e" stroke="#160b22" stroke-width="11" stroke-linejoin="round" paint-order="stroke" fill-rule="evenodd"/>
<path d="${d}" fill="url(#v2fill)" stroke="#160b22" stroke-width="11" stroke-linejoin="round" paint-order="stroke" fill-rule="evenodd"/>
<path d="M6,6H99" stroke="#ffffff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M206,6H299" stroke="#ffffff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" fill="none"/>
</svg>`;
}

const ANGLE = -11;          // the jaunty landing angle, degrees
const DROP_MS = 330;        // fall time, until impact
const SETTLE_MS = 380;      // bounce and settle after impact

// Where the badge sits: centre of the logo's lower-right quadrant, sized to the logo.
function logoBox(logo) {
  const r = logo.getBoundingClientRect(), nw = logo.naturalWidth || 1536, nh = logo.naturalHeight || 1024;
  const css = getComputedStyle(logo);
  if (css.objectFit !== 'contain') return r;
  const s = Math.min(r.width / nw, r.height / nh), w = nw * s, h = nh * s;
  // honour object-position (e.g. "0% 50%" or "50% 50%") for where the image sits in its box
  const [px = '50%', py = '50%'] = css.objectPosition.split(' ');
  const at = (v, free) => v.endsWith('%') ? free * parseFloat(v) / 100 : parseFloat(v) || 0;
  return { left: r.left + at(px, r.width - w), top: r.top + at(py, r.height - h), width: w, height: h };
}

export function createVersionSlam({ screen, logo, audio, reducedMotion = () => false }) {
  const badge = document.createElement('div');
  badge.className = 'version-badge';
  badge.innerHTML = badgeSvg();
  badge.hidden = true;
  screen.append(badge);
  let landed = false, played = false;

  function place() {
    const s = screen.getBoundingClientRect(), b = logoBox(logo);
    if (!b.width) return null;
    const h = b.height * 0.25, w = h * VIEW.w / VIEW.h;
    const cx = b.left - s.left + screen.scrollLeft + b.width * 0.8, cy = b.top - s.top + screen.scrollTop + b.height * 0.77;
    Object.assign(badge.style, { width: w + 'px', height: h + 'px', left: cx - w / 2 + 'px', top: cy - h / 2 + 'px' });
    return { x: b.left + b.width * 0.8, y: b.top + b.height * 0.77, size: h };
  }
  const onResize = () => { if (!badge.hidden) place(); };
  addEventListener('resize', onResize);
  logo.addEventListener('load', onResize);

  function ripple(at) {
    const ring = document.createElement('div');
    ring.className = 'version-ripple';
    const s = screen.getBoundingClientRect();
    Object.assign(ring.style, { left: at.x - s.left + screen.scrollLeft + 'px', top: at.y - s.top + screen.scrollTop + 'px' });
    screen.append(ring);
    const reach = Math.hypot(innerWidth, innerHeight) * 1.1;
    const a = ring.animate([{ transform: 'translate(-50%,-50%) scale(0.05)', opacity: 0.7 }, { transform: `translate(-50%,-50%) scale(${reach / 100})`, opacity: 0 }],
      { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
    a.onfinish = a.oncancel = () => ring.remove();
    // the title's elements ride the wave as it passes them
    const riders = [...screen.querySelectorAll('.title-top, .game-logo, .title-actions > *, .title-bottom > *')];
    const speed = 2.2; // px per ms
    for (const el of riders) {
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const ex = r.left + r.width / 2, ey = r.top + r.height / 2, dx = ex - at.x, dy = ey - at.y, d = Math.hypot(dx, dy) || 1;
      const amp = Math.max(3, 11 * (1 - Math.min(1, d / 900))), ux = dx / d, uy = dy / d;
      const own = el.classList.contains('game-logo');
      el.animate(own
        ? [{ translate: '0 0', scale: 1 }, { translate: '0 5px', scale: 0.985 }, { translate: '0 -2px', scale: 1.006 }, { translate: '0 0', scale: 1 }]
        : [{ translate: '0 0', rotate: '0deg' }, { translate: `${ux * amp}px ${uy * amp - amp * 0.7}px`, rotate: `${ux * 1.2}deg` }, { translate: `${-ux * amp * 0.35}px ${-uy * amp * 0.35}px`, rotate: `${-ux * 0.5}deg` }, { translate: '0 0', rotate: '0deg' }],
        { duration: own ? 360 : 460, delay: own ? 0 : d / speed, easing: 'ease-out' });
    }
    const art = screen.querySelector('.title-art');
    art?.animate([{ scale: 1 }, { scale: 1.012 }, { scale: 1 }], { duration: 520, easing: 'ease-out' });
  }

  // Impact: a falling whoosh, a sub boom, a thud and a bright metal crack, with a short room.
  function impactSound(delaySeconds) {
    const ctx = audio.ctx, out = audio.sfx;
    if (!ctx || !out || ctx.state !== 'running') return;
    try {
      const t = ctx.currentTime + delaySeconds, sr = ctx.sampleRate;
      const noise = ctx.createBuffer(1, sr, sr), nd = noise.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const room = ctx.createBuffer(2, Math.floor(sr * 1.4), sr);
      for (let c = 0; c < 2; c++) { const d = room.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
      const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(out);
      const verb = ctx.createConvolver(); verb.buffer = room;
      const send = ctx.createGain(); send.gain.value = 0.32; send.connect(verb);
      const verbOut = ctx.createGain(); verbOut.gain.value = 0.55; verb.connect(verbOut); verbOut.connect(bus);
      const voice = (node, gain) => { const g = ctx.createGain(); g.gain.value = 0; node.connect(g); g.connect(bus); g.connect(send); return g; };
      const src = (from, len) => { const s = ctx.createBufferSource(); s.buffer = noise; s.start(from, Math.random() * 0.4, len); return s; };
      // whoosh as it drops
      const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.Q.value = 1.2;
      wf.frequency.setValueAtTime(500, t - DROP_MS / 1000); wf.frequency.exponentialRampToValueAtTime(3800, t);
      const w = src(t - DROP_MS / 1000, DROP_MS / 1000 + 0.02); w.connect(wf);
      const wg = voice(wf); wg.gain.setValueAtTime(0.0001, t - DROP_MS / 1000); wg.gain.exponentialRampToValueAtTime(0.16, t - 0.01); wg.gain.linearRampToValueAtTime(0, t + 0.01);
      // sub boom
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.32);
      const og = voice(o); og.gain.setValueAtTime(0.85, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.start(t); o.stop(t + 0.75);
      // thud
      const lf = ctx.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = 520; const th = src(t, 0.3); th.connect(lf);
      const tg = voice(lf); tg.gain.setValueAtTime(0.7, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      // crack
      const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 2600; bf.Q.value = 0.8; const cr = src(t, 0.1); cr.connect(bf);
      const cg = voice(bf); cg.gain.setValueAtTime(0.5, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      // metal ring of the badge
      for (const [f, lv] of [[523.25, 0.07], [784.0, 0.05], [1318.5, 0.03]]) {
        const m = ctx.createOscillator(); m.type = 'triangle'; m.frequency.value = f; m.detune.value = (Math.random() - 0.5) * 14;
        const mg = voice(m); mg.gain.setValueAtTime(lv, t); mg.gain.exponentialRampToValueAtTime(0.0005, t + 0.55); m.start(t); m.stop(t + 0.6);
      }
      setTimeout(() => bus.disconnect(), (delaySeconds + 2) * 1000);
    } catch { /* sound is optional */ }
  }

  function slam() {
    if (played) { if (!landed) return; place(); return; }
    played = true; badge.hidden = false;
    const at = place();
    if (!at) { badge.hidden = true; played = false; return; }
    const final = `translate(0,0) rotate(${ANGLE}deg) scale(1)`;
    if (reducedMotion()) {
      badge.style.transform = final; landed = true;
      badge.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      impactSound(0.05);
      return;
    }
    impactSound(DROP_MS / 1000);
    const drop = badge.animate([
      { transform: `translate(0,-${at.size * 0.9}px) rotate(${ANGLE - 24}deg) scale(3.4)`, opacity: 0, filter: 'blur(5px)' },
      { transform: `translate(0,0) rotate(${ANGLE + 3}deg) scale(0.9)`, opacity: 1, filter: 'blur(0px)' },
    ], { duration: DROP_MS, easing: 'cubic-bezier(.6,0,.95,.55)', fill: 'forwards' });
    drop.onfinish = () => {
      ripple(at);
      badge.style.transform = final;
      badge.animate([
        { transform: `translate(0,0) rotate(${ANGLE + 3}deg) scale(0.9)` },
        { transform: `translate(0,-3px) rotate(${ANGLE - 2}deg) scale(1.07)`, offset: 0.35 },
        { transform: `translate(0,0) rotate(${ANGLE + 0.6}deg) scale(0.985)`, offset: 0.7 },
        { transform: final },
      ], { duration: SETTLE_MS, easing: 'ease-out' });
      drop.cancel(); landed = true;
    };
  }

  return { slam, place, element: badge };
}
