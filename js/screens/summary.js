import { h, bg, fmtTime } from "../ui.js";

export function mount(ctx, arg) {
  const { art, audio } = ctx;
  const def = ctx.dayDef(arg.day);
  const el = h("section", { class: "screen summary", "data-screen": "summary", "data-day": arg.day });
  const seals = h("div", { class: "seals" }, [0, 1, 2].map((i) =>
    h("span", { class: "seal" + (i < arg.seals ? " earned" : ""), style: "animation-delay:" + ctx.dur(300 + i * 350) + "ms", html: art.waxSealSVG({ filled: i < arg.seals }) })));
  el.append(h("div", { class: "card summary-card" },
    h("h2", {}, "Day " + arg.day + " sorted!"),
    seals,
    h("dl", {},
      h("dt", {}, "Warmth"), h("dd", {}, String(arg.warmth)),
      h("dt", {}, "Letters read today"), h("dd", {}, String(arg.read)),
      h("dt", {}, "Time"), h("dd", {}, fmtTime(arg.ms))),
    def.summaryBlurb ? h("p", { class: "blurb" }, def.summaryBlurb) : null,
    h("button", { class: "btn primary big", type: "button", "data-action": "next", onClick: () => ctx.go("calendar") }, "Next")));
  const t = setTimeout(() => audio.play("bell"), ctx.dur(250));
  return { el, destroy: () => clearTimeout(t) };
}
