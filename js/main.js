// Boot, content/art/audio loading (with fallbacks), router.
import * as fbContent from "./fallback/content.js";
import * as fbArt from "./fallback/art.js";
import * as fbAudio from "./fallback/audio.js";
import { normalizeContent } from "./contentnorm.js";
import { loadState, saveState, resetState, markRead, VERSION, LAST_DAY } from "./state.js";
import { parseParams, installDebug } from "./debug.js";
import { binsForDay } from "./rules.js";
import * as title from "./screens/title.js";
import * as calendar from "./screens/calendar.js";
import * as intro from "./screens/intro.js";
import * as desk from "./screens/desk.js";
import * as summary from "./screens/summary.js";
import * as scrapbook from "./screens/scrapbook.js";
import * as ending from "./screens/ending.js";
import * as settings from "./screens/settings.js";
import { createReader } from "./screens/reader.js";

const SCREENS = { title, calendar, intro, desk, summary, scrapbook, ending, settings };
const warned = new Set();
function warnOnce(key, e) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn("[fallback] " + key, e && e.message ? e.message : "");
}

// Wrap a real module so every fb export exists and a throwing/empty real function falls back.
function wrap(label, real, fb, { emptyFallsBack = true, objName = null } = {}) {
  const out = {};
  const realObj = objName ? real && real[objName] : real;
  const fbObj = objName ? fb[objName] : fb;
  for (const k of Object.keys(fbObj)) {
    const f = fbObj[k], r = realObj && realObj[k];
    if (typeof f === "function") {
      out[k] = (...a) => {
        if (typeof r === "function") {
          try {
            const v = r.apply(realObj, a);
            if (!emptyFallsBack || (v !== undefined && v !== null && !(typeof v === "string" && !v.trim()))) return v;
          } catch (e) { warnOnce(label + "." + k, e); }
        } else if (real) warnOnce(label + "." + k + " missing");
        return f.apply(fbObj, a);
      };
    } else out[k] = Array.isArray(r) && r.length ? r : f;
  }
  return out;
}
async function tryImport(label, loader) {
  try { return await loader(); } catch (e) { console.warn("[fallback] " + label, e && e.message ? e.message : ""); return null; }
}

async function boot() {
  const params = parseParams(location.search);
  const state = loadState();
  if (params.reset) { resetState(state, { keepSettings: false }); saveState(state); }
  if (params.mute) state.settings.sound = false;

  const [realContent, realArt, realAudio] = await Promise.all([
    tryImport("content", () => import("../content/index.js")),
    tryImport("art", () => import("../art/index.js")),
    tryImport("audio", () => import("../audio/index.js")),
  ]);
  const content = normalizeContent(realContent, fbContent);
  const art = wrap("art", realArt, fbArt);
  const audio = wrap("audio", realAudio, fbAudio, { emptyFallsBack: false, objName: "audio" });

  const root = document.documentElement;
  if (params.fast) root.classList.add("fast");
  const letterMap = new Map(content.SANTA_LETTERS.map((l) => [l.id, l]));
  const hostScreens = document.getElementById("screens");
  const overlays = document.getElementById("overlays");
  const muteBtn = document.getElementById("mute");
  const canvas = document.getElementById("snow");

  const ctx = {
    version: VERSION, state, params, content, art, audio,
    pools: content.POOLS, strings: content.STRINGS, letters: content.SANTA_LETTERS, finaleId: content.finaleId,
    seed: params.seed, hintCounts: {}, screenName: null, deskApi: null, introDay: null, current: null,
    save: () => saveState(state),
    dur: (ms) => (params.fast ? 0 : state.settings.reduceMotion ? Math.min(ms, 80) : ms),
    dayDef: (n) => content.DAYS[Math.max(1, Math.min(LAST_DAY, n)) - 1],
    letter(id) {
      return letterMap.get(id) || {
        id, day: 1, child: "A child", age: null, envelopeTo: ["To Santa", "North Pole"], paper: "plain", ink: "pencil", doodle: null,
        body: ["Dear Santa,", "Thank you for reading this."], signoff: "Love", ps: "", caption: "A letter",
      };
    },
    letterDay(l) { return l.id === content.finaleId ? 12 : (l.day || 1); },
    readLetter(id) { const n = markRead(state, id); saveState(state); return n; },
    bins: binsForDay,
  };

  // Snow / aurora canvas
  const snow = { inst: null, aurora: false };
  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }
  snow.start = () => {
    if (snow.inst || state.settings.reduceMotion) return;
    sizeCanvas();
    try { snow.inst = art.startSnow(canvas, { density: 60, aurora: snow.aurora }); } catch (e) { warnOnce("snow", e); }
  };
  snow.stop = () => {
    if (snow.inst) { try { snow.inst.stop(); } catch (e) { /* ignore */ } snow.inst = null; }
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  };
  snow.setAurora = (b) => { snow.aurora = !!b; if (snow.inst) { try { snow.inst.setAurora(!!b); } catch (e) { /* ignore */ } } };
  ctx.snow = snow;
  window.addEventListener("resize", sizeCanvas);

  ctx.reader = createReader(ctx);

  // Router
  ctx.go = (name, arg) => {
    const mod = SCREENS[name];
    if (!mod) { console.warn("unknown screen", name); return null; }
    ctx.reader.close(true);
    if (ctx.current && ctx.current.destroy) { try { ctx.current.destroy(); } catch (e) { console.error(e); } }
    ctx.deskApi = null;
    overlays.innerHTML = "";
    hostScreens.innerHTML = "";
    ctx.screenName = name;
    ctx.introDay = name === "intro" && arg ? arg.day : null;
    root.dataset.screen = name;
    snow.setAurora(name === "title" || name === "ending");
    const inst = mod.mount(ctx, arg || {});
    ctx.current = inst;
    hostScreens.append(inst.el);
    return inst;
  };

  ctx.applySettings = () => {
    const s = state.settings;
    root.classList.toggle("reduce-motion", s.reduceMotion);
    audio.setMuted(!s.sound);
    audio.setMusic(!!s.music);
    muteBtn.classList.toggle("muted", !s.sound);
    muteBtn.setAttribute("aria-pressed", String(!s.sound));
    if (s.reduceMotion) snow.stop(); else snow.start();
  };
  ctx.setSetting = (k, v) => { state.settings[k] = v; saveState(state); ctx.applySettings(); };
  ctx.resetAll = () => { resetState(state); saveState(state); ctx.hintCounts = {}; ctx.go("title"); };

  muteBtn.addEventListener("click", () => { ctx.setSetting("sound", !state.settings.sound); if (state.settings.sound) audio.play("paper"); });

  // First gesture unlocks audio.
  let unlocked = false;
  const unlock = () => {
    if (unlocked) return; unlocked = true;
    try { audio.unlock(); } catch (e) { /* ignore */ }
    audio.setMuted(!state.settings.sound); audio.setMusic(!!state.settings.music);
  };
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });

  // No zoom / bounce while playing (scrollable panes opt in with .scrollable).
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("touchmove", (e) => { if (!e.target.closest || !e.target.closest(".scrollable")) e.preventDefault(); }, { passive: false });
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("selectstart", (e) => e.preventDefault());

  // Shared SVG defs (paper grain, shadow)
  try { document.getElementById("defs").innerHTML = art.filterDefsSVG(); } catch (e) { warnOnce("defs", e); }

  installDebug(ctx);
  ctx.applySettings();

  if (params.unlock) { for (const l of content.SANTA_LETTERS) markRead(state, l.id); saveState(state); }
  const nDay = params.day != null ? Math.max(1, Math.min(LAST_DAY, Math.round(params.day))) : null;
  if (nDay) {
    for (let d = 1; d < nDay; d++) state.days[d] = { seals: 3, done: true };
    state.currentDay = Math.max(state.currentDay, nDay);
    if (!state.days[nDay]) state.currentDay = nDay;
    saveState(state);
    if (params.skipintro) ctx.go("desk", { day: nDay }); else ctx.go("intro", { day: nDay });
  } else if (params.screen && SCREENS[params.screen]) {
    const arg = params.screen === "scrapbook" || params.screen === "settings" ? { from: "title" } : {};
    ctx.go(params.screen, arg);
  } else ctx.go("title");
}

boot().catch((e) => {
  console.error(e);
  const p = document.createElement("pre"); p.textContent = "Dear North could not start: " + e.message;
  document.body.append(p);
});
