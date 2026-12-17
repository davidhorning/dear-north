// URL params and window.__game.
export function parseParams(search) {
  const q = new URLSearchParams(search || "");
  const num = (k) => { const v = q.get(k); if (v == null || v === "") return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
  return {
    day: num("day"), skipintro: q.get("skipintro") === "1", fast: q.get("fast") === "1", seed: num("seed"),
    mute: q.get("mute") === "1", reset: q.get("reset") === "1", unlock: q.get("unlock") === "1", screen: q.get("screen"),
  };
}
export function installDebug(ctx) {
  const d = () => ctx.deskApi;
  const g = {
    version: ctx.version,
    state: ctx.state,
    screen: () => ctx.screenName,
    queue: () => (d() ? d().queue() : []),
    current: () => (d() ? d().current() : null),
    expectedBin: (item) => (d() ? d().expectedBin(item) : null),
    sort: (bin) => (d() ? d().sort(bin) : { ok: false, reason: "no-desk" }),
    postmark: () => (d() ? d().postmark() : false),
    brush: () => (d() ? d().brush() : false),
    openLetter: () => (d() ? d().openLetter() : false),
    closeLetter: () => ctx.reader.close(),
    autoplay: async () => {
      if (ctx.screenName === "intro" && ctx.introDay) ctx.go("desk", { day: ctx.introDay });
      if (!d()) return null;
      return d().autoplay();
    },
    goto: (name, arg) => ctx.go(name, arg),
    reset: () => ctx.resetAll(),
  };
  Object.defineProperty(window, "__game", { value: g, configurable: true });
}
