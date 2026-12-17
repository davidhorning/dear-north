import { h, bg, backButton } from "../ui.js";
import { makeSantaItem } from "../mailgen.js";

export function mount(ctx, arg) {
  const { state, art } = ctx;
  const from = (arg && arg.from) || "title";
  const el = h("section", { class: "screen scrapbook", "data-screen": "scrapbook" });
  el.append(bg(ctx, art.deskBackgroundSVG()));
  const spread = h("div", { class: "spread" });
  const label = h("div", { class: "page-label" });
  const cover = h("div", { class: "cover" });
  let page = 0;
  const PAGES = 3;
  const bookFrom = from === "calendar" ? "calendar" : from === "ending" ? "ending" : "title";

  function slot(letter) {
    if (!letter) return h("div", { class: "slot-empty" }, "?");
    const read = state.lettersRead.includes(letter.id), sealed = state.lettersSealed.includes(letter.id);
    if (!read && !sealed) return h("div", { class: "slot-empty" }, "?");
    const open = () => ctx.reader.open(letter, { onClose: render });
    if (read) {
      return h("button", { class: "slot slot-read", type: "button", "data-letter": letter.id, onClick: open },
        h("div", { class: "slot-paper", html: art.letterPaperSVG(letter) }),
        h("div", { class: "slot-name" }, letter.child || "A child"),
        h("div", { class: "slot-cap" }, letter.caption || ""));
    }
    const item = makeSantaItem(letter, ctx.pools, "sb-" + letter.id, 3);
    return h("button", { class: "slot slot-sealed", type: "button", "data-letter": letter.id, onClick: open },
      h("div", { class: "slot-env", html: art.envelopeSVG(item, { showPostmark: false }) }),
      h("div", { class: "slot-name" }, "Sealed"));
  }
  function render() {
    spread.innerHTML = "";
    const collected = new Set([...state.lettersRead, ...state.lettersSealed]);
    cover.textContent = collected.size + " / 25 letters";
    const d0 = page * 4 + 1;
    label.textContent = "Dec " + (12 + d0) + " – " + (12 + Math.min(12, d0 + 3));
    for (let d = d0; d < d0 + 4 && d <= 12; d++) {
      const ls = ctx.letters.filter((l) => ctx.letterDay(l) === d).sort((a, b) => (a.id < b.id ? -1 : 1));
      const n = Math.max(ls.length, d === 12 ? 3 : 2);
      const row = h("div", { class: "day-row" }, h("div", { class: "day-tag" }, "Day " + d));
      const slots = h("div", { class: "day-slots" });
      for (let i = 0; i < n; i++) slots.append(slot(ls[i]));
      row.append(slots);
      spread.append(row);
    }
    prev.disabled = page === 0; next.disabled = page === PAGES - 1;
  }
  const prev = h("button", { class: "icon-btn", type: "button", "aria-label": "Previous page", "data-action": "prev", onClick: () => { page = Math.max(0, page - 1); render(); } }, "‹");
  const next = h("button", { class: "icon-btn", type: "button", "aria-label": "Next page", "data-action": "next", onClick: () => { page = Math.min(PAGES - 1, page + 1); render(); } }, "›");
  el.append(
    h("div", { class: "topline" }, backButton("Back", () => ctx.go(bookFrom)), h("h2", {}, "Scrapbook")),
    cover,
    h("div", { class: "pager" }, prev, label, next),
    spread);
  // swipe between spreads
  let sx = null;
  spread.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  spread.addEventListener("pointerup", (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 60) { page = Math.max(0, Math.min(PAGES - 1, page + (dx < 0 ? 1 : -1))); render(); }
  });
  render();
  return { el };
}
