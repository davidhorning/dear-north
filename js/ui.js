// Small DOM helpers shared by screens.
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return e;
}
// Force the root <svg>'s preserveAspectRatio (used for full-bleed backgrounds).
export function fitSvg(s, par) {
  s = String(s);
  const head = s.slice(0, s.indexOf(">") + 1);
  if (/preserveAspectRatio="/.test(head)) return s.replace(head, head.replace(/preserveAspectRatio="[^"]*"/, `preserveAspectRatio="${par}"`));
  return s.replace("<svg", `<svg preserveAspectRatio="${par}"`);
}
export function bg(ctx, svgString, par = "xMidYMid slice") {
  return h("div", { class: "bg", "aria-hidden": "true", html: fitSvg(svgString, par) });
}
export function backButton(label, onClick) {
  return h("button", { class: "back-btn", type: "button", onClick, "aria-label": label }, "‹ " + label);
}
// Modal dialog in #overlays. buttons: [{ label, primary, onClick }] (modal closes after each click unless it returns false).
export function modal({ title, text, body, buttons }) {
  const host = document.getElementById("overlays");
  const wrap = h("div", { class: "modal-wrap" });
  const close = () => wrap.remove();
  const box = h("div", { class: "modal scrollable", role: "dialog" },
    title ? h("h2", {}, title) : null,
    text ? h("p", {}, text) : null,
    body || null,
    h("div", { class: "modal-btns" }, (buttons || [{ label: "OK", primary: true }]).map((b) =>
      h("button", { class: "btn" + (b.primary ? " primary" : ""), type: "button", onClick: () => { const r = b.onClick && b.onClick(); if (r !== false) close(); } }, b.label))));
  wrap.append(box);
  host.append(wrap);
  return { close, el: wrap };
}
export function fmtTime(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
