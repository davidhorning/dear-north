// Letter Reader overlay (not a routed screen). ctx.reader.open(letter, { onClose, finale, closeLabel }).
import { h, fitSvg } from "../ui.js";

const INK = { pencil: "#4a4a55", blue: "#2a4aa0", "red-crayon": "#b23a3a", "green-crayon": "#3e6b4f", purple: "#6b3fa0" };

export function createReader(ctx) {
  let node = null, onCloseCb = null, keyHandler = null;

  function close(silent) {
    if (!node) return false;
    node.remove(); node = null;
    if (keyHandler) { window.removeEventListener("keydown", keyHandler); keyHandler = null; }
    const cb = onCloseCb; onCloseCb = null;
    if (silent !== true) { ctx.audio.play("paper"); if (cb) cb(); }
    return true;
  }

  function open(letter, opts = {}) {
    if (node) close(true);
    ctx.readLetter(letter.id);
    ctx.audio.play("open");
    onCloseCb = opts.onClose || null;
    const ink = INK[letter.ink] || INK.pencil;
    const lines = (letter.body || []).map((p) => h("p", {}, p));
    const text = h("div", { class: "letter-text" },
      lines,
      letter.signoff ? h("p", { class: "signoff" }, letter.signoff) : null,
      letter.ps ? h("p", { class: "ps" }, letter.ps) : null);
    const paper = h("div", { class: "paper paper-" + (letter.paper || "plain"), style: "color:" + ink },
      h("div", { class: "paper-bg", "aria-hidden": "true", html: fitSvg(ctx.art.letterPaperSVG(letter), "none") }),
      text);
    node = h("div", { class: "reader opening", "data-screen": "reader", "data-letter-id": letter.id },
      h("div", { class: "reader-top" },
        h("div", { class: "reader-title" }, letter.caption || ""),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Close letter", onClick: () => close() }, "✕")),
      h("div", { class: "sheet scrollable" }, paper),
      h("div", { class: "reader-foot" },
        h("button", { class: "btn primary", type: "button", onClick: () => close() }, opts.closeLabel || "Fold & send north")));
    document.getElementById("overlays").append(node);
    keyHandler = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", keyHandler);
    return true;
  }
  return { open, close, isOpen: () => !!node };
}
