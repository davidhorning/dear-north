// Dear North - audio/index.js (owner: C)
// All sound is synthesized with WebAudio. Nothing starts before a user gesture; nothing throws.
// Music (original 8-bar music-box melody, C major, 72 BPM) lives here too, not in a separate music.js.

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
let muted = false, musicOn = true, unlocked = false;
let musicTimer = 0, nextBeat = 0, step = 0, windNodes = null;

const BPM = 72, BEAT = 60 / BPM;
// [midi, beats]; 0 = rest. 8 bars of 4/4 = 32 beats. Original tune, not a carol.
const N = { C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83, C6: 84, D6: 86, E6: 88 };
const MELODY = (() => {
  const bars = [
    [["E5", 1], ["G5", 1], ["C6", 2]],
    [["B5", 1], ["G5", 1], ["E5", 2]],
    [["F5", 1], ["A5", 1], ["D6", 2]],
    [["C6", 1], ["A5", 1], ["F5", 2]],
    [["G5", 1], ["E5", 1], ["C5", 1], ["E5", 1]],
    [["G5", 1.5], ["A5", 0.5], ["G5", 2]],
    [["F5", 1], ["E5", 1], ["D5", 2]],
    [["C5", 3], [null, 1]],
  ];
  const out = []; let b = 0;
  for (const bar of bars) for (const [n, d] of bar) { if (n) out.push([b, d, N[n]]); b += d; }
  return { notes: out, beats: b };
})();

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const safe = (fn) => (...a) => { try { return fn(...a); } catch (e) { return undefined; } };

function getCtor() { return typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null; }

function makeNoise() {
  const len = ctx.sampleRate * 1.5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/* --- building blocks --- */

function noise(t, dur, { type = "bandpass", f = 2000, f2 = null, q = 0.8, gain = 0.3, attack = 0.004, dest = sfxBus } = {}) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl); fl.connect(g); g.connect(dest);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}

function tone(t, freq, dur, { type = "sine", gain = 0.2, f2 = null, attack = 0.005, detune = 0, dest = sfxBus } = {}) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

function bell(t, mult = 1, gain = 1, dur = 1.8) {
  [[1320, 0.2, -6], [1980, 0.1, 5], [2640, 0.05, -3]].forEach(([f, g, dt]) => tone(t, f * mult, dur, { gain: g * gain, detune: dt, attack: 0.003 }));
}

const SFX = {
  paper(t) { noise(t, 0.08, { f: 2600, q: 0.8, gain: 0.32 }); },
  drop(t) { tone(t, 140, 0.12, { f2: 90, gain: 0.5 }); noise(t, 0.09, { f: 1800, q: 0.7, gain: 0.18 }); },
  stamp(t) {
    noise(t, 0.05, { type: "lowpass", f: 1400, q: 0.5, gain: 0.5 });
    tone(t, 70, 0.09, { gain: 0.6, attack: 0.002 });
    noise(t + 0.09, 0.02, { type: "highpass", f: 3500, q: 0.7, gain: 0.25, attack: 0.001 });
  },
  wrong(t) { tone(t, 659, 0.16, { type: "triangle", gain: 0.11 }); tone(t + 0.14, 523, 0.22, { type: "triangle", gain: 0.1 }); },
  open(t) { noise(t, 0.25, { f: 700, f2: 3600, q: 1.1, gain: 0.3, attack: 0.1 }); },
  bell(t) { bell(t); },
  sleigh(t) { for (let i = 0; i < 6; i++) bell(t + i * 0.2 + Math.random() * 0.07, 0.9 + Math.random() * 0.55, 0.5 + Math.random() * 0.35, 0.9); },
  brush(t) { noise(t, 0.16, { type: "highpass", f: 3000, q: 0.5, gain: 0.26, attack: 0.05 }); },
};

/* --- music --- */

function musicNote(t, midi, beats) {
  const f = mtof(midi), d = Math.max(0.9, beats * BEAT * 1.5);
  tone(t, f, d, { type: "triangle", gain: 0.12, attack: 0.004, dest: musicBus });
  tone(t, f * 2, d * 0.35, { type: "sine", gain: 0.025, dest: musicBus });
  tone(t, f / 2, d * 1.1, { type: "sine", gain: 0.06, attack: 0.01, dest: musicBus });
}

function scheduleMusic() {
  if (!ctx || !musicOn || muted || ctx.state !== "running") return;
  const ahead = ctx.currentTime + 0.6;
  while (nextBeat < ahead) {
    const startAt = nextBeat;
    // schedule whichever melody notes begin in this loop at this beat position
    const loopLen = MELODY.beats + 2; // two beats of air between loops
    for (const [b, d, m] of MELODY.notes) {
      const tt = startAt + b * BEAT;
      if (tt >= ctx.currentTime - 0.05) musicNote(tt, m, d);
    }
    nextBeat = startAt + loopLen * BEAT;
    step++;
  }
}

function startWind() {
  if (windNodes || !ctx) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380; lp.Q.value = 0.4;
  const g = ctx.createGain(); g.gain.value = 0.03;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lg = ctx.createGain(); lg.gain.value = 0.02;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(lp); lp.connect(g); g.connect(musicBus);
  src.start(); lfo.start();
  windNodes = { src, lfo, g };
}
function stopWind() {
  if (!windNodes) return;
  try { windNodes.src.stop(); windNodes.lfo.stop(); } catch (e) { /* ignore */ }
  windNodes = null;
}

function refreshMusic() {
  try {
    const want = unlocked && ctx && musicOn && !muted && !document.hidden;
    if (want) {
      startWind();
      if (!musicTimer) {
        nextBeat = ctx.currentTime + 0.4;
        musicTimer = setInterval(safe(scheduleMusic), 150);
        scheduleMusic();
      }
    } else {
      if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; }
      stopWind();
    }
  } catch (e) { /* never throw */ }
}

/* --- public API --- */

function unlock() {
  try {
    if (!ctx) {
      const Ctor = getCtor();
      if (!Ctor) return false;
      ctx = new Ctor();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
      noiseBuf = makeNoise();
      // iOS: a silent buffer inside the gesture fully unlocks output
      const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    }
    if (ctx.state !== "running") ctx.resume().then(() => refreshMusic()).catch(() => {});
    unlocked = true;
    refreshMusic();
    return true;
  } catch (e) { return false; }
}

function play(name) {
  try {
    if (!ctx || !unlocked || muted || !SFX[name]) return;
    if (ctx.state !== "running") { ctx.resume().catch(() => {}); return; }
    SFX[name](ctx.currentTime + 0.005);
  } catch (e) { /* never throw */ }
}

function setMuted(v) {
  muted = !!v;
  try {
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.01);
    refreshMusic();
  } catch (e) { /* ignore */ }
}

function setMusic(v) { musicOn = !!v; refreshMusic(); }
function isMuted() { return muted; }

export const audio = { unlock, play, setMuted, setMusic, isMuted };

// A first gesture anywhere unlocks audio, so callers may forget; still silent before any gesture.
if (typeof window !== "undefined" && typeof document !== "undefined") {
  try {
    const once = () => { unlock(); };
    for (const ev of ["pointerdown", "touchend", "keydown", "click"]) window.addEventListener(ev, once, { once: true, passive: true, capture: true });
    // iOS can leave the context "suspended"/"interrupted" (calls, Siri, route changes): any later touch revives it.
    window.addEventListener("pointerdown", () => { if (ctx && unlocked && !document.hidden && ctx.state !== "running") ctx.resume().then(refreshMusic).catch(() => {}); }, { passive: true, capture: true });
    window.addEventListener("pagehide", () => { if (ctx) { try { ctx.suspend(); } catch (e) { /* ignore */ } } });
    window.addEventListener("pageshow", () => { if (ctx && !document.hidden) { try { ctx.resume().then(refreshMusic).catch(() => {}); } catch (e) { /* ignore */ } } });
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) { try { ctx.suspend(); } catch (e) { /* ignore */ } }
      else { try { ctx.resume().then(refreshMusic).catch(() => {}); } catch (e) { /* ignore */ } }
      refreshMusic();
    });
  } catch (e) { /* ignore */ }
}
