// Merges real (B) content over fallback content and guarantees 12 days. Pure (no DOM).
function arr(a) { return Array.isArray(a) && a.length ? a : null; }

export function normalizeContent(real, fb) {
  const R = real || {};
  const POOLS = { ...fb.POOLS };
  if (R.POOLS && typeof R.POOLS === "object") {
    for (const [k, v] of Object.entries(R.POOLS)) {
      if (Array.isArray(v) ? v.length : v) POOLS[k] = v;
    }
  }
  const RS = (R.STRINGS && typeof R.STRINGS === "object") ? R.STRINGS : {};
  const STRINGS = { ...fb.STRINGS, ...RS };
  STRINGS.rules = { ...fb.STRINGS.rules };
  for (const [id, v] of Object.entries(RS.rules || {})) STRINGS.rules[id] = { ...(STRINGS.rules[id] || {}), ...v };
  STRINGS.replies = { ...fb.STRINGS.replies, ...(RS.replies || {}) };
  STRINGS.ending = { ...fb.STRINGS.ending, ...(RS.ending || {}) };
  if (!arr(STRINGS.ending.lines)) STRINGS.ending.lines = fb.STRINGS.ending.lines;
  STRINGS.finale = { ...fb.STRINGS.finale, ...(RS.finale || {}) };

  const SANTA_LETTERS = (arr(R.SANTA_LETTERS) || fb.SANTA_LETTERS).filter((l) => l && l.id);
  const finaleId = STRINGS.finale.letterId || "L25";
  const finaleLetter = SANTA_LETTERS.find((l) => l.id === finaleId);
  if (finaleLetter && !finaleLetter.day) finaleLetter.day = 12;

  const real_days = (arr(R.DAYS) || fb.DAYS).filter((d) => d && Number.isInteger(d.day));
  const byDay = new Map(real_days.map((d) => [d.day, d]));
  const DAYS = [];
  let last = null;
  for (let n = 1; n <= 12; n++) {
    let d = byDay.get(n);
    if (!d) {
      const src = last || fb.DAYS[0];
      d = { ...src, day: n, date: "Dec " + (12 + n), newRules: [], count: (src.count | 0) + (n - src.day), replies: src.replies || [], summaryBlurb: src.summaryBlurb };
    }
    d = { newRules: [], mix: { letter: 1 }, traps: {}, santa: [], replies: [], snowy: 0, count: 6, weather: "", date: "Dec " + (12 + n), ...d };
    DAYS.push(d);
    last = d;
  }
  return { DAYS, SANTA_LETTERS, POOLS, STRINGS, finaleId };
}
