import { h, bg } from "../ui.js";

export function mount(ctx) {
  const { art, strings } = ctx;
  const el = h("section", { class: "screen ending", "data-screen": "ending" });
  el.append(bg(ctx, art.endingSceneSVG()));
  const lines = (strings.ending && strings.ending.lines) || [];
  el.append(
    h("div", { class: "card ending-card" },
      h("h2", {}, "Merry Christmas from Pinewick"),
      lines.map((l) => h("p", {}, l)),
      h("p", { class: "credits" }, "Made with care.")),
    h("div", { class: "menu-col foot" },
      h("button", { class: "btn primary big", type: "button", "data-action": "scrapbook", onClick: () => ctx.go("scrapbook", { from: "ending" }) }, "Scrapbook"),
      h("button", { class: "btn big", type: "button", "data-action": "calendar", onClick: () => ctx.go("calendar") }, "Calendar"),
      h("button", { class: "btn big", type: "button", "data-action": "title", onClick: () => ctx.go("title") }, "Back to title")));
  return { el };
}
