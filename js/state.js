// Game state and persistence. Key: dearnorth.save.v1
export const SAVE_KEY = "dearnorth.save.v1";
export const VERSION = "1.0.0";
export const LAST_DAY = 12;

export function defaultSettings() {
  let rm = false;
  try { rm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* ignore */ }
  return { sound: true, music: true, reduceMotion: rm };
}
export function defaultState() {
  return { version: 1, currentDay: 1, days: {}, lettersRead: [], lettersSealed: [], settings: defaultSettings(), finished: false };
}
function strArr(a) { return Array.isArray(a) ? a.filter((x) => typeof x === "string") : []; }

export function sanitize(o) {
  if (!o || typeof o !== "object" || o.version !== 1) return null;
  const s = defaultState();
  const cd = Number(o.currentDay);
  if (!Number.isInteger(cd) || cd < 1 || cd > LAST_DAY) return null;
  s.currentDay = cd;
  if (o.days && typeof o.days === "object") {
    for (const [k, v] of Object.entries(o.days)) {
      const n = Number(k);
      if (Number.isInteger(n) && n >= 1 && n <= LAST_DAY && v && typeof v === "object") {
        s.days[n] = { seals: Math.max(0, Math.min(3, v.seals | 0)), done: !!v.done };
      }
    }
  }
  s.lettersRead = strArr(o.lettersRead);
  s.lettersSealed = strArr(o.lettersSealed).filter((id) => !s.lettersRead.includes(id));
  const st = o.settings || {};
  s.settings = { sound: st.sound !== false, music: st.music !== false, reduceMotion: !!st.reduceMotion };
  s.finished = !!o.finished;
  return s;
}
export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    return sanitize(JSON.parse(raw)) || defaultState();
  } catch (e) { return defaultState(); }
}
export function saveState(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode etc. */ }
}
// Mutates in place so references (window.__game.state) stay live. Settings are kept.
export function resetState(s, { keepSettings = true } = {}) {
  const settings = keepSettings ? { ...s.settings } : defaultSettings();
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, defaultState());
  s.settings = settings;
  return s;
}
export function sealsFor(smudges) { return smudges === 0 ? 3 : smudges <= 2 ? 2 : 1; }
export function completeDay(s, day, seals) {
  const prev = s.days[day];
  s.days[day] = { seals: Math.max(prev ? prev.seals : 0, seals), done: true };
  if (day >= s.currentDay && day < LAST_DAY) s.currentDay = day + 1;
}
export function isUnlocked(s, day) { return day <= s.currentDay || !!(s.days[day] && s.days[day].done); }
export function hasProgress(s) { return Object.keys(s.days).length > 0 || s.lettersRead.length > 0 || s.lettersSealed.length > 0 || s.currentDay > 1; }
export function markRead(s, id) {
  const i = s.lettersSealed.indexOf(id);
  if (i >= 0) s.lettersSealed.splice(i, 1);
  if (s.lettersRead.includes(id)) return false;
  s.lettersRead.push(id);
  return true;
}
export function markSealed(s, id) {
  if (!id || s.lettersRead.includes(id) || s.lettersSealed.includes(id)) return false;
  s.lettersSealed.push(id);
  return true;
}
