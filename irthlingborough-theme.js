// Grand Theft Auto: Irthlingborough: main theme, with live moods.
// The original Wardstar theme (same melody, chords, bass line and tempo), re-produced
// with richer synthesised instruments. Web Audio only. No files, no dependencies.
// D minor, 112 bpm, 32 bars (128 beats) = one seamless 68.57 s loop that repeats forever.
//
// Three moods are layers (stems) of ONE arrangement on ONE clock, so switching
// never restarts or jumps the song; only stem levels and a tone filter move:
//   'normal'  - the theme (main menu, free roam on foot and driving)
//   'subdued' - few instruments, soft and muffled (lakes, interiors, dialogue, pause)
//   'intense' - same tune and tempo, driving and urgent (pursuits, final boss)
//
// API
//   import { createGameMusic } from './irthlingborough-theme.js';
//   const music = createGameMusic({ audioContext, destination, volume: 0.8 });
//   music.start({ mood: 'normal', fadeIn: 2 });  // call after a user gesture on iOS
//   music.setMood('intense');                    // 'normal' | 'subdued' | 'intense'
//   music.setMood('normal', { fade: 3 });        // optional crossfade length in seconds
//   music.stop({ fadeOut: 1.5 });                // can start() again later
//   music.setVolume(0.6); music.mood; music.playing; music.position (0..68.57 s)
//   music.destroy();
// Default crossfades: into intense 0.6 s, back to normal 1.6 s, into subdued 1.2 s.
// setMood() is cheap and idempotent: calling it every frame with the same mood is fine.
// Notes are booked 0.5 s ahead on the audio clock by a 100 ms timer; silent stems
// are not booked at all, to keep CPU low on phones.

// ---------- score ----------
// Form (unchanged from the original theme):
//   bars 1-2  pads, bass, arpeggio, kick       bars 3-4   + hats and snare
//   bars 5-12 the hook                         bars 13-20 the answer (hook reversed)
//   bars 21-28 the hook an octave up           bars 29-32 outro, final chord on bar 32 beat 4
// Chord loop, one per bar: Dm, Bb, F, C.
export const BPM = 112;
const BEAT = 60 / BPM;              // 0.5357 s
const BARS = 32;
export const LOOP = BARS * 4 * BEAT; // 68.571 s

const CHORDS = [[62, 65, 69], [58, 62, 65], [65, 69, 72], [60, 64, 67]]; // Dm Bb F C
const BASS = [38, 34, 41, 36];
const HOOK = [
  [74, 77, 79, 81, 79, 77, 74, 72],
  [74, 77, 81, 84, 81, 79, 77, 74],
  [77, 81, 84, 86, 84, 81, 79, 77],
  [76, 79, 81, 79, 76, 74, 72, 69],
];
const HOOK_AT = [0, 0.5, 1.25, 1.75, 2.25, 2.75, 3.25, 3.5]; // beat offsets within the bar
const HOOK_LEN = [0.31, 0.31, 0.31, 0.31, 0.31, 0.31, 0.31, 0.43]; // in beats, as the original

// Stems and what each one is.
export const STEMS = {
  bass: 'Punchy synth bass, the original pattern (1, the and of 2, octave on 3, 4)',
  pad: 'Wide detuned synth-string pad, one chord per bar',
  arp: 'Eighth-note arpeggio, stereo echo',
  lead: 'The hook: bright detuned synth lead with vibrato and echo',
  drums: 'Kick, big 80s snare, closed hats',
  keys: 'Soft electric-piano melody (subdued)',
  warm: 'Warm low pad and gentle sub bass (subdued)',
  drive: 'Driving 16th-note octave bass (intense)',
  pulse: 'Fast 16th-note arpeggio (intense)',
  stabs: 'Brass-synth stabs on the off-beats, risers into each phrase (intense)',
  beat: 'Four-on-the-floor kick, claps, open hats, tom fills and crashes (intense)',
};

// The three moods as stem levels (0..1), plus the master tone filter (Hz) and level.
export const MOODS = {
  normal:  { stems: { bass: 1, pad: 1, arp: 1, lead: 1, drums: 1, keys: 0, warm: 0, drive: 0, pulse: 0, stabs: 0, beat: 0 }, tone: 15000, level: 1 },
  subdued: { stems: { bass: 0, pad: 0.7, arp: 0.45, lead: 0, drums: 0, keys: 1, warm: 1, drive: 0, pulse: 0, stabs: 0, beat: 0 }, tone: 2200, level: 1.15 },
  intense: { stems: { bass: 0, pad: 0.55, arp: 0, lead: 1, drums: 0, keys: 0, warm: 0, drive: 1, pulse: 1, stabs: 1, beat: 1 }, tone: 17000, level: 1.15 },
};

// Deterministic tiny velocity wobble so repeated notes don't sound robotic.
const wob = (i) => 1 + 0.07 * Math.sin(i * 12.9898 + 4.1) * Math.cos(i * 3.7);

// Build every event in one loop: { stem, inst, t, dur, midi, vel, pan }. Times in seconds.
function buildScore() {
  const ev = [], add = (stem, inst, beat, beats, midi, vel, pan = 0, extra) =>
    ev.push({ stem, inst, t: beat * BEAT, dur: beats * BEAT, midi, vel: vel * wob(ev.length), pan, ...extra });

  for (let bar = 0; bar < BARS; bar++) {
    const ch = bar % 4, b = bar * 4, chord = CHORDS[ch], root = BASS[ch];
    const full = bar >= 4 && bar < 28, answer = bar >= 12 && bar < 20, high = bar >= 20;
    const phraseStart = bar % 8 === 0, phraseEnd = bar % 8 === 7;

    // pad: one chord per bar (plus the root an octave below the chord for body)
    add('pad', 'pad', b, 4, chord, 1, 0, { chord: true, root: root + 12 });
    // bass: the original rhythm
    for (const [off, p] of [[0, root], [1.5, root], [2, root + 12], [3, root]]) add('bass', 'bass', b + off, 0.65, p, off === 0 ? 1 : 0.85);
    // arpeggio: eighths up the chord, an octave up
    for (let i = 0; i < 8; i++) add('arp', 'arp', b + i * 0.5, 0.21, chord[i % 3] + 12, i % 2 ? 0.75 : 1, i % 2 ? 0.35 : -0.35);
    // drums: kick on 1 and 3 always; snare on 2 and 4 and hats from bar 3
    for (const off of [0, 2]) add('drums', 'kick', b + off, 0.5, 0, 1);
    if (bar >= 2) {
      for (const off of [1, 3]) add('drums', 'snare', b + off, 0.5, 0, 1);
      for (let i = 0; i < 8; i++) add('drums', 'hat', b + i * 0.5, 0.25, 0, i % 2 ? 1 : 0.65);
    }
    // the hook (lead), and the soft keys doubling it for the subdued mood
    if (full) {
      const melody = HOOK[ch];
      for (let i = 0; i < 8; i++) {
        if (answer && i === 1) continue;
        const m = melody[answer ? 7 - i : i] + (high ? 12 : 0);
        add('lead', 'lead', b + HOOK_AT[i], HOOK_LEN[i], m, high ? 0.88 : 1, 0.08);
        add('keys', 'keys', b + HOOK_AT[i], Math.max(HOOK_LEN[i], 0.5), m - (high ? 12 : 0), i % 2 ? 0.75 : 1, -0.12);
      }
    }
    if (bar === 31) {
      add('lead', 'lead', b + 3, 0.85, [74, 77, 81], 0.6, 0.08, { chord: true });
      add('keys', 'keys', b + 3, 1, [74, 77, 81], 0.8, -0.12, { chord: true });
    }
    // warm: low pad and sub for the subdued mood
    add('warm', 'warm', b, 4, chord.map((m) => m - 12), 1, 0, { chord: true, root });

    // ---- intense layers ----
    // drive: 16th-note octave bass
    for (let i = 0; i < 16; i++) add('drive', 'drive', b + i * 0.25, 0.2, root + (i % 4 === 2 ? 12 : 0), i % 4 === 0 ? 1 : 0.7);
    // pulse: 16th arpeggio over two octaves
    const up = [chord[0], chord[1], chord[2], chord[0] + 12];
    for (let i = 0; i < 16; i++) add('pulse', 'pulse', b + i * 0.25, 0.18, up[i % 4] + (Math.floor(i / 4) % 2 ? 12 : 0), i % 4 === 0 ? 1 : 0.65, i % 2 ? 0.5 : -0.5);
    // stabs: off-beat chord hits, and a noise riser into each new phrase
    for (const off of [0.5, 1.5, 2.5, 3.5]) if (!(phraseEnd && off > 2)) add('stabs', 'stab', b + off, 0.22, chord, off === 1.5 || off === 3.5 ? 1 : 0.8, 0, { chord: true });
    if (phraseEnd) add('stabs', 'riser', b, 4, 0, 1);
    // beat: four on the floor, clap and snare on 2 and 4, open hats on the off-beats
    for (let i = 0; i < 4; i++) {
      add('beat', 'bigkick', b + i, 0.5, 0, i === 0 ? 1 : 0.9);
      add('beat', 'ohat', b + i + 0.5, 0.5, 0, 0.9);
      if (i % 2) { add('beat', 'snare', b + i, 0.5, 0, 1); add('beat', 'clap', b + i, 0.5, 0, 1); }
    }
    if (phraseStart) add('beat', 'crash', b, 4, 0, 1);
    if (phraseEnd) {
      [[2, 50], [2.5, 47], [3, 43], [3.25, 43], [3.5, 40], [3.75, 40]].forEach(([s, m]) => add('beat', 'tom', b + s, 0.5, m, 1));
      for (let i = 0; i < 4; i++) add('beat', 'snare', b + 2 + i * 0.25, 0.25, 0, 0.35 + i * 0.15);
    }
  }
  ev.sort((a, c) => a.t - c.t);
  return ev;
}

// ---------- instruments and mix ----------
// Graph: voice -> stem gain -> balance -> pan -> (dry + reverb send + echo send)
//        -> mood level -> mood tone filter -> compressor -> limiter -> master -> out

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function room(ctx, secs, seed) {
  const len = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, len, ctx.sampleRate), r = rng(seed);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) {
      const x = i / len; lp += ((r() * 2 - 1) - lp) * (0.7 - 0.5 * x);
      d[i] = lp * Math.pow(1 - x, 2.4) * Math.min(1, i / (ctx.sampleRate * 0.015));
    }
  }
  return b;
}

const waves = new WeakMap();
function pulseWave(ctx, duty) {
  let m = waves.get(ctx); if (!m) waves.set(ctx, (m = {}));
  if (m[duty]) return m[duty];
  const N = 48, re = new Float32Array(N), im = new Float32Array(N);
  for (let k = 1; k < N; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(Math.PI * k * duty);
  return (m[duty] = ctx.createPeriodicWave(re, im));
}

// Per-stem output level (balance), reverb send, echo send, stereo position and gated-room send (drums).
const STEM_MIX = {
  bass: [0.9, 0.03, 0, 0], pad: [0.7, 0.35, 0.05, 0], arp: [0.6, 0.2, 0.35, 0], lead: [0.8, 0.22, 0.28, 0.05],
  drums: [0.85, 0.06, 0, 0, 0.6], keys: [0.8, 0.4, 0.25, -0.1], warm: [0.75, 0.3, 0, 0],
  drive: [0.8, 0.03, 0, 0], pulse: [0.5, 0.15, 0.2, 0], stabs: [0.6, 0.3, 0.12, 0], beat: [0.85, 0.05, 0, 0, 0.4],
};

function createMix(ctx, destination, volume = 0.8) {
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const out = gain(volume); out.connect(destination);
  const master = gain(0); master.connect(out);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.008; comp.release.value = 0.22;
  const makeup = gain(1.6); comp.connect(makeup);
  const limit = ctx.createDynamicsCompressor(); // safety limiter so loud moments never clip
  limit.threshold.value = -3; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.12;
  makeup.connect(limit); limit.connect(master);
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 15000; tone.Q.value = 0.6; tone.connect(comp);
  const level = gain(1); level.connect(tone);
  // reverb: a 2.2 s hall
  const verb = ctx.createConvolver(); verb.buffer = room(ctx, 2.2, 11);
  const wet = gain(1), verbOut = gain(0.5); wet.connect(verb); verb.connect(verbOut); verbOut.connect(level);
  // big gated snare room: short, dense, cut off hard (the 80s snare)
  const gate = ctx.createConvolver(); gate.buffer = (() => {
    const len = Math.floor(ctx.sampleRate * 0.32), b = ctx.createBuffer(2, len, ctx.sampleRate), r = rng(5);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * (i < len * 0.85 ? 0.9 : (1 - (i - len * 0.85) / (len * 0.15)) * 0.9); }
    return b;
  })();
  // only the snare-range content of the drum bus reaches the room (keeps the kick dry)
  const gateIn = filt(ctx, 'highpass', 900, 0.7), gateOut = gain(0.16); gateIn.connect(gate); gate.connect(gateOut); gateOut.connect(level);
  // echo: stereo ping-pong, dotted eighth, darkened on each repeat
  const echoIn = gain(1), dl = ctx.createDelay(2), dr = ctx.createDelay(2);
  dl.delayTime.value = BEAT * 0.75; dr.delayTime.value = BEAT * 0.75;
  const fb = gain(0.38), dark = ctx.createBiquadFilter(); dark.type = 'lowpass'; dark.frequency.value = 3200;
  const pl = ctx.createStereoPanner(), pr = ctx.createStereoPanner(); pl.pan.value = -0.7; pr.pan.value = 0.7;
  const echoOut = gain(0.45);
  echoIn.connect(dl); dl.connect(dark); dark.connect(pl); pl.connect(echoOut); dark.connect(dr); dr.connect(pr); pr.connect(echoOut); dr.connect(fb); fb.connect(dl);
  echoOut.connect(level); echoOut.connect(wet);
  const n = ctx.sampleRate * 2, noise = ctx.createBuffer(1, n, ctx.sampleRate), r = rng(3), d = noise.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
  const stems = {};
  for (const name of Object.keys(STEMS)) {
    const [bal, send, echo, pan, gateSend = 0] = STEM_MIX[name];
    const g = gain(0), b = gain(bal), s = gain(send), e = gain(echo), p = ctx.createStereoPanner(); p.pan.value = pan;
    g.connect(b); b.connect(p); p.connect(level); p.connect(s); s.connect(wet);
    if (echo) { p.connect(e); e.connect(echoIn); }
    if (gateSend) { const gs = gain(gateSend); p.connect(gs); gs.connect(gateIn); }
    stems[name] = g;
  }
  return { out, master, level, tone, stems, noise };
}

// ---- instruments: (ctx, mix, e, at, made). Each connects to mix.stems[e.stem].
function voiceOut(ctx, dest, pan) {
  const g = ctx.createGain(); g.gain.value = 0;
  if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); } else g.connect(dest);
  return g;
}
function osc(ctx, type, f, at, stop, made, detune = 0) {
  const o = ctx.createOscillator();
  if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
  o.frequency.value = f; o.detune.value = detune; o.start(at); o.stop(stop); made.push(o); return o;
}
function filt(ctx, type, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function adsr(g, at, dur, peak, a, sus, rel) {
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + a);
  g.gain.setTargetAtTime(peak * sus, at + a, Math.max(0.02, dur * 0.4));
  g.gain.setTargetAtTime(0, at + dur, rel);
}
function noiseHit(ctx, mix, dest, at, len, type, f, q, peak, decay, made, pan = 0) {
  const src = ctx.createBufferSource(); src.buffer = mix.noise;
  const fl = filt(ctx, type, f, q), g = voiceOut(ctx, dest, pan);
  g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(0.0008, at + decay);
  src.connect(fl); fl.connect(g); src.start(at, (at * 7.31) % 0.6, len); made.push(src);
  return g;
}

const INST = {
  bass(ctx, mix, e, at, made) {
    const f = hz(e.midi), stop = at + e.dur + 0.2, g = voiceOut(ctx, mix.stems[e.stem], 0);
    const lp = filt(ctx, 'lowpass', 400, 4);
    lp.frequency.setValueAtTime(f * 14, at); lp.frequency.setTargetAtTime(f * 2.5, at, 0.09);
    osc(ctx, 'sawtooth', f, at, stop, made, -6).connect(lp); osc(ctx, pulseWave(ctx, 0.5), f, at, stop, made, 6).connect(lp);
    const sub = ctx.createGain(); sub.gain.value = 0.9; osc(ctx, 'sine', f, at, stop, made).connect(sub); sub.connect(g);
    lp.connect(g); adsr(g, at, e.dur, 0.2 * e.vel, 0.005, 0.7, 0.04);
  },
  pad(ctx, mix, e, at, made) {
    const stop = at + e.dur + 1, g = voiceOut(ctx, mix.stems[e.stem], 0);
    const lp = filt(ctx, 'lowpass', 1400, 0.6); lp.connect(g);
    lp.frequency.setValueAtTime(900, at); lp.frequency.linearRampToValueAtTime(2200, at + e.dur * 0.6); lp.frequency.linearRampToValueAtTime(1300, at + e.dur);
    const sides = [-0.75, 0, 0.75].map((v) => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(lp); return p; });
    for (const m of e.midi) [-14, 0, 14].forEach((det, i) => osc(ctx, 'sawtooth', hz(m), at, stop, made, det + (m % 3) - 1).connect(sides[i]));
    const sub = ctx.createGain(); sub.gain.value = 0.7; osc(ctx, 'triangle', hz(e.root), at, stop, made).connect(sub); sub.connect(lp);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.022 * e.vel, at + 0.18);
    g.gain.linearRampToValueAtTime(0.017 * e.vel, at + e.dur); g.gain.setTargetAtTime(0, at + e.dur, 0.18);
  },
  arp(ctx, mix, e, at, made) {
    const f = hz(e.midi), stop = at + e.dur + 0.25, g = voiceOut(ctx, mix.stems[e.stem], e.pan);
    const lp = filt(ctx, 'lowpass', 2000, 2); lp.frequency.setValueAtTime(4200, at); lp.frequency.setTargetAtTime(1500, at, 0.06); lp.connect(g);
    osc(ctx, pulseWave(ctx, 0.25), f, at, stop, made, -5).connect(lp); osc(ctx, pulseWave(ctx, 0.5), f, at, stop, made, 5).connect(lp);
    adsr(g, at, e.dur, 0.05 * e.vel, 0.004, 0.45, 0.07);
  },
  lead(ctx, mix, e, at, made) {
    const notes = e.chord ? e.midi : [e.midi], stop = at + e.dur + 0.35, g = voiceOut(ctx, mix.stems[e.stem], e.pan);
    const lp = filt(ctx, 'lowpass', 3000, 1.4); lp.frequency.setValueAtTime(5200, at); lp.frequency.setTargetAtTime(2800, at, 0.08); lp.connect(g);
    for (const m of notes) {
      const f = hz(m), os = [osc(ctx, 'sawtooth', f, at, stop, made, -9), osc(ctx, pulseWave(ctx, 0.5), f, at, stop, made, 9)];
      os[0].connect(lp); os[1].connect(lp);
      if (e.dur > 0.2) { // delayed vibrato on the longer notes
        const l = osc(ctx, 'sine', 5.6, at, stop, made), lg = ctx.createGain();
        lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(f * 0.008, at + Math.min(0.3, e.dur));
        l.connect(lg); for (const o of os) lg.connect(o.frequency);
      }
    }
    adsr(g, at, e.dur, 0.05 * e.vel / Math.sqrt(notes.length), 0.008, 0.75, 0.06);
  },
  keys(ctx, mix, e, at, made) {
    const notes = e.chord ? e.midi : [e.midi], g = voiceOut(ctx, mix.stems[e.stem], e.pan), stop = at + 2;
    for (const m of notes) {
      const f = hz(m);
      osc(ctx, 'sine', f, at, stop, made).connect(g);
      const bell = ctx.createGain(); bell.gain.setValueAtTime(0.35, at); bell.gain.setTargetAtTime(0, at, 0.12);
      osc(ctx, 'sine', f * 2, at, at + 0.6, made, 4).connect(bell); bell.connect(g);
      const tine = ctx.createGain(); tine.gain.setValueAtTime(0.18, at); tine.gain.setTargetAtTime(0, at, 0.03);
      osc(ctx, 'sine', f * 7.1, at, at + 0.2, made).connect(tine); tine.connect(g);
    }
    const peak = 0.075 * e.vel / Math.sqrt(notes.length);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + 0.004); g.gain.setTargetAtTime(peak * 0.35, at + 0.005, 0.25);
    g.gain.setTargetAtTime(0, at + e.dur + 0.1, 0.3);
  },
  warm(ctx, mix, e, at, made) {
    const stop = at + e.dur + 1.2, g = voiceOut(ctx, mix.stems[e.stem], 0);
    const lp = filt(ctx, 'lowpass', 700, 0.5); lp.connect(g);
    const sides = [-0.5, 0.5].map((v) => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(lp); return p; });
    for (const m of e.midi) [-6, 6].forEach((det, i) => osc(ctx, 'triangle', hz(m), at, stop, made, det).connect(sides[i]));
    const sub = ctx.createGain(); sub.gain.value = 1.4; osc(ctx, 'sine', hz(e.root), at, stop, made).connect(sub); sub.connect(g);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.05 * e.vel, at + 0.5);
    g.gain.linearRampToValueAtTime(0.042 * e.vel, at + e.dur); g.gain.setTargetAtTime(0, at + e.dur, 0.3);
  },
  drive(ctx, mix, e, at, made) {
    const f = hz(e.midi), stop = at + e.dur + 0.12, g = voiceOut(ctx, mix.stems[e.stem], 0);
    const lp = filt(ctx, 'lowpass', 300, 5);
    lp.frequency.setValueAtTime(f * 16, at); lp.frequency.setTargetAtTime(f * 2.2, at, 0.04);
    osc(ctx, 'sawtooth', f, at, stop, made).connect(lp);
    const sub = ctx.createGain(); sub.gain.value = 0.6; osc(ctx, 'sine', f, at, stop, made).connect(sub); sub.connect(g);
    lp.connect(g); adsr(g, at, e.dur, 0.2 * e.vel, 0.003, 0.6, 0.025);
  },
  pulse(ctx, mix, e, at, made) {
    const f = hz(e.midi), stop = at + e.dur + 0.15, g = voiceOut(ctx, mix.stems[e.stem], e.pan);
    const lp = filt(ctx, 'lowpass', 2600, 3); lp.frequency.setValueAtTime(5000, at); lp.frequency.setTargetAtTime(1800, at, 0.04); lp.connect(g);
    osc(ctx, 'sawtooth', f, at, stop, made).connect(lp);
    adsr(g, at, e.dur, 0.05 * e.vel, 0.003, 0.4, 0.04);
  },
  stab(ctx, mix, e, at, made) {
    const stop = at + e.dur + 0.3, g = voiceOut(ctx, mix.stems[e.stem], 0);
    const lp = filt(ctx, 'lowpass', 600, 1.6);
    lp.frequency.setValueAtTime(700, at); lp.frequency.linearRampToValueAtTime(4200, at + 0.03); lp.frequency.setTargetAtTime(1600, at + 0.04, 0.08);
    lp.connect(g);
    for (const m of e.midi) for (const det of [-10, 10]) osc(ctx, 'sawtooth', hz(m), at, stop, made, det).connect(lp);
    adsr(g, at, e.dur, 0.036 * e.vel, 0.006, 0.5, 0.06);
  },
  riser(ctx, mix, e, at, made) {
    const src = ctx.createBufferSource(); src.buffer = mix.noise; src.loop = true;
    const bp = filt(ctx, 'bandpass', 400, 2.5), g = voiceOut(ctx, mix.stems[e.stem], 0);
    bp.frequency.setValueAtTime(300, at); bp.frequency.exponentialRampToValueAtTime(7000, at + e.dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.09, at + e.dur * 0.97); g.gain.linearRampToValueAtTime(0, at + e.dur + 0.02);
    src.connect(bp); bp.connect(g); src.start(at); src.stop(at + e.dur + 0.05); made.push(src);
  },
  kick(ctx, mix, e, at, made) {
    const g = voiceOut(ctx, mix.stems[e.stem], 0), o = osc(ctx, 'sine', 140, at, at + 0.35, made);
    o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(46, at + 0.11);
    g.gain.setValueAtTime(0.7 * e.vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.32); o.connect(g);
    noiseHit(ctx, mix, mix.stems[e.stem], at, 0.02, 'highpass', 2500, 0.7, 0.06 * e.vel, 0.015, made);
  },
  snare(ctx, mix, e, at, made) {
    const dest = mix.stems[e.stem];
    noiseHit(ctx, mix, dest, at, 0.25, 'bandpass', 2000, 0.6, 0.22 * e.vel, 0.17, made);
    const g = voiceOut(ctx, dest, 0), o = osc(ctx, 'triangle', 210, at, at + 0.12, made);
    o.frequency.exponentialRampToValueAtTime(150, at + 0.06);
    g.gain.setValueAtTime(0.2 * e.vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.1); o.connect(g);
    // crack: a short bright burst that drives the drum bus's gated room
    noiseHit(ctx, mix, dest, at, 0.05, 'highpass', 1200, 0.6, 0.14 * e.vel, 0.04, made);
  },
  hat(ctx, mix, e, at, made) { noiseHit(ctx, mix, mix.stems[e.stem], at, 0.06, 'highpass', 8000, 0.7, 0.05 * e.vel, 0.04, made, 0.25); },
  bigkick(ctx, mix, e, at, made) {
    const g = voiceOut(ctx, mix.stems[e.stem], 0), o = osc(ctx, 'sine', 170, at, at + 0.35, made);
    o.frequency.setValueAtTime(170, at); o.frequency.exponentialRampToValueAtTime(44, at + 0.08);
    g.gain.setValueAtTime(0.85 * e.vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.3); o.connect(g);
    noiseHit(ctx, mix, mix.stems[e.stem], at, 0.03, 'highpass', 3000, 0.7, 0.1, 0.02, made);
  },
  clap(ctx, mix, e, at, made) {
    for (const [d, v] of [[0, 0.6], [0.012, 0.5], [0.024, 1]]) noiseHit(ctx, mix, mix.stems[e.stem], at + d, 0.15, 'bandpass', 1300, 1.2, 0.16 * v * e.vel, d === 0.024 ? 0.13 : 0.012, made, 0.1);
  },
  ohat(ctx, mix, e, at, made) { noiseHit(ctx, mix, mix.stems[e.stem], at, 0.25, 'highpass', 7000, 0.7, 0.06 * e.vel, 0.2, made, -0.2); },
  tom(ctx, mix, e, at, made) {
    const f = hz(e.midi), g = voiceOut(ctx, mix.stems[e.stem], (e.midi - 45) / 12), o = osc(ctx, 'sine', f * 1.7, at, at + 0.45, made);
    o.frequency.exponentialRampToValueAtTime(f, at + 0.12);
    g.gain.setValueAtTime(0.5 * e.vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.4); o.connect(g);
  },
  crash(ctx, mix, e, at, made) { noiseHit(ctx, mix, mix.stems[e.stem], at, 1.6, 'highpass', 4500, 0.5, 0.11 * e.vel, 1.8, made, 0.2); },
};

// Every node a note uses is unplugged the moment the note has finished. Left plugged
// in they pile up by about eighty a second, and a phone ends up unable to render them
// all in time: the sound skips like a scratched record until the game is restarted.
const MAKERS = ['createGain', 'createOscillator', 'createBufferSource', 'createBiquadFilter', 'createStereoPanner'];
function noteDesk(ctx) {
  const desk = { bag: null, get currentTime() { return ctx.currentTime; }, createPeriodicWave: (...a) => ctx.createPeriodicWave(...a) };
  for (const k of MAKERS) desk[k] = () => { const n = ctx[k](); desk.bag.push(n); return n; };
  return desk;
}
const desks = new WeakMap();
function playEvent(ctx, mix, e, at, made) {
  let desk = desks.get(ctx); if (!desk) desks.set(ctx, (desk = noteDesk(ctx)));
  const bag = desk.bag = [], first = made.length;
  INST[e.inst](desk, mix, e, at, made);
  let left = made.length - first;
  const over = () => { if (--left === 0) for (const n of bag) n.disconnect(); };
  for (let i = first; i < made.length; i++) made[i].onended = over;
}

// ---------- engine ----------
const EVENTS = buildScore();
// Default crossfade times (s) into each mood: quick into danger, slow out of it.
const FADE = { intense: 0.6, normal: 1.6, subdued: 1.2 };
const LOOKAHEAD = 0.5, TICK = 0.1;

export function createGameMusic({ audioContext, destination, volume = 0.8 } = {}) {
  const ctx = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  const mix = createMix(ctx, destination || ctx.destination, volume);
  let startAt = 0, booked = 0, timer = null, mood = 'normal', playing = false, made = [];
  const levels = {}; // last target per stem, used to skip silent stems
  const quietSince = {};

  function book(from, to, only) {
    if (to <= from) return;
    const first = Math.floor(from / LOOP), last = Math.floor((to - 1e-9) / LOOP);
    for (let k = first; k <= last; k++) {
      const base = k * LOOP;
      for (const e of EVENTS) {
        const t = e.t + base;
        if (t < from) continue; if (t >= to) break;
        if (only ? !only.has(e.stem) : !audible(e.stem)) continue;
        playEvent(ctx, mix, e, startAt + t, made);
      }
    }
    if (made.length > 260) made = made.slice(-200);
  }
  // A stem is booked while its level is up, and for 3 s after it is set to zero (so fades finish).
  const audible = (s) => levels[s] > 0 || ctx.currentTime < (quietSince[s] || 0) + 3;

  function pump() {
    const songNow = ctx.currentTime - startAt;
    const to = songNow + LOOKAHEAD;
    if (to > booked) { book(Math.max(booked, songNow), to); booked = to; }
  }

  function apply(name, fade, at = ctx.currentTime) {
    const m = MOODS[name]; if (!m) throw new Error('Unknown mood: ' + name);
    const tc = Math.max(0.01, fade / 3), woke = new Set();
    for (const s of Object.keys(STEMS)) {
      const v = m.stems[s] || 0, g = mix.stems[s].gain;
      if (v > 0 && !audible(s)) woke.add(s);
      if (v === 0 && levels[s] > 0) quietSince[s] = at;
      levels[s] = v;
      g.cancelScheduledValues(at); g.setValueAtTime(g.value, at); g.setTargetAtTime(v, at, tc);
    }
    const tf = mix.tone.frequency, lv = mix.level.gain;
    tf.cancelScheduledValues(at); tf.setValueAtTime(tf.value, at); tf.setTargetAtTime(m.tone, at, tc);
    lv.cancelScheduledValues(at); lv.setValueAtTime(lv.value, at); lv.setTargetAtTime(m.level, at, tc);
    // stems that just woke up: book the window that was already booked for the others
    if (playing && woke.size) book(Math.max(0, at - startAt + 0.01), booked, woke);
  }

  return {
    context: ctx,
    get mood() { return mood; },
    get playing() { return playing; },
    /** Song position in seconds within the loop. */
    get position() { return playing ? ((ctx.currentTime - startAt) % LOOP + LOOP) % LOOP : 0; },
    start({ mood: m = 'normal', fadeIn = 2 } = {}) {
      if (playing) return;
      if (!MOODS[m]) throw new Error('Unknown mood: ' + m);
      if (ctx.state === 'suspended') ctx.resume();
      playing = true; mood = m; startAt = ctx.currentTime + 0.08; booked = 0;
      for (const s of Object.keys(STEMS)) { levels[s] = 0; quietSince[s] = -10; }
      apply(m, 0.03, ctx.currentTime);
      const g = mix.master.gain; g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(0, ctx.currentTime); g.linearRampToValueAtTime(1, startAt + Math.max(0.05, fadeIn));
      pump(); timer = setInterval(pump, TICK * 1000);
    },
    setMood(m, { fade } = {}) {
      if (!MOODS[m]) throw new Error('Unknown mood: ' + m);
      if (m === mood) return; mood = m;
      if (playing) apply(m, fade ?? FADE[m]);
    },
    stop({ fadeOut = 1.5 } = {}) {
      if (!playing) return; playing = false; clearInterval(timer);
      const now = ctx.currentTime, g = mix.master.gain;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + fadeOut);
      const old = made; made = [];
      setTimeout(() => { for (const o of old) { try { o.stop(); } catch {} } }, fadeOut * 1000 + 50);
    },
    /** Current level (0..1) of one stem, e.g. for a debug meter. */
    stemLevel(name) { return playing ? mix.stems[name].gain.value : 0; },
    setVolume(v, { fade = 0.15 } = {}) { mix.out.gain.setTargetAtTime(v, ctx.currentTime, Math.max(0.01, fade / 3)); },
    destroy() { this.stop({ fadeOut: 0.05 }); setTimeout(() => mix.out.disconnect(), 200); },
  };
}

// Offline helper (previews / checks): render `seconds` with a mood timeline [[time, mood], ...].
export async function renderOffline(seconds, timeline, { sampleRate = 48000, notesUntil = seconds } = {}) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
  const mix = createMix(ctx, ctx.destination, 0.8);
  mix.master.gain.value = 1;
  const set = (t, name, fade) => {
    const m = MOODS[name], tc = Math.max(0.01, fade / 3);
    for (const s of Object.keys(STEMS)) mix.stems[s].gain.setTargetAtTime(m.stems[s] || 0, t, tc);
    mix.tone.frequency.setTargetAtTime(m.tone, t, tc); mix.level.gain.setTargetAtTime(m.level, t, tc);
  };
  timeline.forEach(([t, name], i) => set(t, name, i === 0 ? 0.03 : FADE[name]));
  const used = new Set(); timeline.forEach(([, n]) => { for (const [s, v] of Object.entries(MOODS[n].stems)) if (v > 0) used.add(s); });
  const made = [];
  for (let base = 0; base < seconds; base += LOOP) for (const e of EVENTS) if (e.t + base < notesUntil && used.has(e.stem)) playEvent(ctx, mix, e, e.t + base, made);
  return ctx.startRendering();
}
