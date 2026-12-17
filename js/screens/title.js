import { h, bg } from "../ui.js";
import { hasProgress, resetState } from "../state.js";
import { modal } from "../ui.js";

export function mount(ctx) {
  const { state, art } = ctx;
  const el = h("section", { class: "screen title", "data-screen": "title" });
  el.append(bg(ctx, art.titleSceneSVG()));
  const startNew = () => {
    resetState(state); ctx.save(); ctx.hintCounts = {};
    ctx.go("intro", { day: 1 });
  };
  const btns = [];
  if (hasProgress(state)) {
    btns.push(h("button", { class: "btn primary big", type: "button", "data-action": "continue", onClick: () => ctx.go("calendar") }, "Continue"));
    btns.push(h("button", { class: "btn big", type: "button", "data-action": "new", onClick: () => modal({
      title: "Start over?", text: "Your saved progress will be erased.",
      buttons: [{ label: "Keep playing" }, { label: "New game", primary: true, onClick: startNew }],
    }) }, "New Game"));
  } else {
    btns.push(h("button", { class: "btn primary big", type: "button", "data-action": "new", onClick: startNew }, "New Game"));
  }
  btns.push(h("button", { class: "btn big", type: "button", "data-action": "scrapbook", onClick: () => ctx.go("scrapbook", { from: "title" }) }, "Scrapbook"));
  el.append(
    h("button", { class: "icon-btn corner-left", type: "button", "aria-label": "Settings", "data-action": "settings", onClick: () => ctx.go("settings", { from: "title" }) }, "⚙"),
    h("div", { class: "logo" }, h("h1", {}, "Dear North"), h("p", {}, "A Pinewick Post Office Story")),
    h("div", { class: "menu-col" }, btns));
  return { el };
}
