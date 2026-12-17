import { h } from "../ui.js";
import { isUnlocked } from "../state.js";
import { backButton } from "../ui.js";

export function mount(ctx) {
  const { state, art } = ctx;
  const el = h("section", { class: "screen calendar", "data-screen": "calendar" });
  const grid = h("div", { class: "doors" });
  for (let n = 1; n <= 12; n++) {
    const def = ctx.dayDef(n);
    const rec = state.days[n];
    const done = !!(rec && rec.done);
    const next = n === state.currentDay && !done;
    const open = isUnlocked(state, n);
    const seals = done ? h("div", { class: "door-seals" }, [0, 1, 2].map((i) => h("span", { class: "mini-seal", html: art.waxSealSVG({ filled: i < rec.seals }) }))) : null;
    const door = h("button", {
      class: "door " + (done ? "done" : next ? "next" : "locked"), type: "button", "data-day": n,
      "aria-label": "Day " + n + (open ? "" : " (locked)"), disabled: !open ? true : null,
      onClick: () => ctx.go("intro", { day: n }),
    }, h("span", { class: "door-num" }, n), h("span", { class: "door-date" }, def.date), seals);
    grid.append(door);
  }
  const collected = new Set([...state.lettersRead, ...state.lettersSealed]).size;
  el.append(
    h("div", { class: "topline" }, backButton("Title", () => ctx.go("title")), h("h2", {}, "Pinewick Post")),
    h("p", { class: "sub" }, "Twelve days until Christmas"),
    grid,
    h("div", { class: "foot" }, h("button", { class: "btn", type: "button", "data-action": "scrapbook", onClick: () => ctx.go("scrapbook", { from: "calendar" }) }, "Scrapbook (" + collected + " / 25)")));
  return { el };
}
