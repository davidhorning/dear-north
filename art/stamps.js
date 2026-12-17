// Dear North - art/stamps.js (owner: C)
// Base module: shared drawing helpers + stamps, postmarks, wax seals.
// Every colour is a CSS variable (with a hex fallback so SVG still renders if theme.css is late).

/* ---------- shared helpers (re-used by paper.js / scene.js) ---------- */

export function mulberry(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s) {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

let _uid = 0;
export const uid = (p = "a") => `dn${p}${(++_uid).toString(36)}`;

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const n1 = (v) => Math.round(v * 10) / 10;

const PALETTE = [
  ["night", "night", "#1E2A3A"], ["night2", "night-2", "#2E4057"],
  ["paper", "paper", "#F6EFE0"], ["paper2", "paper-2", "#EDE2CA"],
  ["kraft", "kraft", "#C9A27A"], ["kraftDark", "kraft-dark", "#8A6A4A"],
  ["desk", "desk", "#6B4A35"], ["ink", "ink", "#2B2A33"],
  ["berry", "berry", "#B23A3A"], ["pine", "pine", "#3E6B4F"],
  ["frost", "frost-ink", "#3D5A80"], ["gold", "gold", "#D9A441"],
  ["snow", "snow", "#FDFBF7"], ["aurora", "aurora", "#7FD1B9"],
  ["fox", "fox", "#C8622D"], ["goldDark", "gold-dark", "#A9761F"],
  ["wood", "wood", "#8B5E3C"], ["woodLight", "wood-light", "#A57A52"],
  ["snowShade", "snow-shade", "#D6E2EE"],
  ["envCream", "env-cream", "#F3E8CF"], ["envBlue", "env-blue", "#DCE6EC"],
  ["envPink", "env-pink", "#F1DAD3"], ["envMint", "env-mint", "#DBE8DB"],
  ["envYellow", "env-yellow", "#F5E7B5"], ["envKraft", "env-kraft", "#D8BC94"],
  ["pencil", "ink-pencil", "#5B5B68"], ["blue", "ink-blue", "#2F4FA0"],
  ["redCrayon", "ink-red-crayon", "#C0392B"], ["greenCrayon", "ink-green-crayon", "#2E7D4F"],
  ["purple", "ink-purple", "#6A3D9A"],
];
export const C = {};
export const HEX = {};
for (const [k, css, hex] of PALETTE) { C[k] = `var(--${css},${hex})`; HEX[k] = hex; }

export const INKS = {
  pencil: C.pencil, blue: C.blue, "red-crayon": C.redCrayon,
  "green-crayon": C.greenCrayon, purple: C.purple,
};

export const FONT = {
  ui: "var(--font-ui,'Iowan Old Style',Palatino,Georgia,serif)",
  hand: "var(--font-hand,'Bradley Hand','Noteworthy','Chalkboard SE','Segoe Print','Comic Sans MS',cursive)",
  type: "var(--font-type,'American Typewriter','Courier New',monospace)",
};

/** <text> with a font stack and optional squeeze-to-fit. */
export function txt(s, x, y, size, font, fill, o = {}) {
  const str = String(s ?? "");
  const est = str.length * size * (font === FONT.type ? 0.62 : font === FONT.ui ? 0.52 : 0.48);
  const tl = o.maxW && est > o.maxW ? ` textLength="${n1(o.maxW)}" lengthAdjust="spacingAndGlyphs"` : "";
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" fill="${fill}"` +
    (o.weight ? ` font-weight="${o.weight}"` : "") +
    (o.anchor ? ` text-anchor="${o.anchor}"` : "") +
    (o.opacity != null ? ` opacity="${o.opacity}"` : "") +
    (o.spacing ? ` letter-spacing="${o.spacing}"` : "") +
    ` style="font-family:${font}"${tl}>${esc(str)}</text>`;
}

/** Catmull-Rom closed curve through points -> cubic bezier path. */
export function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return d + "Z";
}

/** Rounded rectangle whose outline is gently jittered, so no two are identical. */
export function wobbleRectPath(x, y, w, h, r, amp, rng, step = 38) {
  const pts = [];
  const J = () => (rng() - 0.5) * 2 * amp;
  const arc = (cx, cy, a0) => {
    for (let i = 0; i < 3; i++) {
      const a = a0 + (Math.PI / 2) * (i / 2);
      pts.push([cx + Math.cos(a) * r + J() * 0.4, cy + Math.sin(a) * r + J() * 0.4]);
    }
  };
  const edge = (x0, y0, x1, y1) => {
    const k = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 1; i < k; i++) { const f = i / k; pts.push([x0 + (x1 - x0) * f + J(), y0 + (y1 - y0) * f + J()]); }
  };
  arc(x + r, y + r, Math.PI); edge(x + r, y, x + w - r, y);
  arc(x + w - r, y + r, Math.PI * 1.5); edge(x + w, y + r, x + w, y + h - r);
  arc(x + w - r, y + h - r, 0); edge(x + w - r, y + h, x + r, y + h);
  arc(x + r, y + h - r, Math.PI / 2); edge(x, y + h - r, x, y + r);
  return smoothClosed(pts);
}

/** Closed blob around a centre. */
export function blobPath(cx, cy, rx, ry, rng, jit = 0.12, n = 9) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rng() - 0.5) * 2 * jit;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/** A hand-ruled line: one soft kink in the middle. */
export function wobLine(x1, y1, x2, y2, rng, amp = 1.2) {
  const mx = (x1 + x2) / 2 + (rng() - 0.5) * amp * 2, my = (y1 + y2) / 2 + (rng() - 0.5) * amp * 2;
  return `M${n1(x1)} ${n1(y1)}Q${n1(mx)} ${n1(my)} ${n1(x2)} ${n1(y2)}`;
}

export function starPath(cx, cy, R, r, n = 5, rot = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, rr = i % 2 ? r : R;
    d += (i ? "L" : "M") + n1(cx + Math.cos(a) * rr) + " " + n1(cy + Math.sin(a) * rr);
  }
  return d + "Z";
}

/* ---------- stamps ---------- */

// Perforated outline: semicircle bites along all four edges.
function perfPath(w, h, r = 2.2, step = 6.4) {
  const nx = Math.round(w / step), ny = Math.round(h / step), sx = w / nx, sy = h / ny;
  let d = "M0 0";
  for (let i = 0; i < nx; i++) { const m = i * sx + sx / 2; d += `L${n1(m - r)} 0A${r} ${r} 0 0 0 ${n1(m + r)} 0`; }
  d += `L${w} 0`;
  for (let i = 0; i < ny; i++) { const m = i * sy + sy / 2; d += `L${w} ${n1(m - r)}A${r} ${r} 0 0 0 ${w} ${n1(m + r)}`; }
  d += `L${w} ${h}`;
  for (let i = nx - 1; i >= 0; i--) { const m = i * sx + sx / 2; d += `L${n1(m + r)} ${h}A${r} ${r} 0 0 0 ${n1(m - r)} ${h}`; }
  d += `L0 ${h}`;
  for (let i = ny - 1; i >= 0; i--) { const m = i * sy + sy / 2; d += `L0 ${n1(m + r)}A${r} ${r} 0 0 0 0 ${n1(m - r)}`; }
  return d + "Z";
}
const PERF = perfPath(56, 64);

const PANEL = { fox: C.envYellow, tree: C.night2, star: C.frost, owl: C.kraft };

function motifInner(m) {
  switch (m) {
    case "fox":
      return `<path d="M14 13L23 22Q28 20 33 22L42 13L45 33Q38 46 28 47Q18 46 11 33Z" fill="${C.fox}" stroke="${C.ink}" stroke-width="1.1" stroke-linejoin="round"/>` +
        `<path d="M17 36Q28 30 39 36Q34 46 28 47Q22 46 17 36Z" fill="${C.snow}"/>` +
        `<path d="M16 17L21 23L16 27ZM40 17L35 23L40 27Z" fill="${C.ink}" opacity=".55"/>` +
        `<ellipse cx="21.5" cy="31.5" rx="1.6" ry="2.1" fill="${C.ink}"/><ellipse cx="34.5" cy="31.5" rx="1.6" ry="2.1" fill="${C.ink}"/>` +
        `<circle cx="28" cy="43" r="2.3" fill="${C.ink}"/>`;
    case "tree":
      return `<path d="M5 44Q28 40 51 44L51 50L5 50Z" fill="${C.snow}"/>` +
        `<path d="M28 10L37 23H32.5L40 34H34L43 45H13L22 34H16L23.5 23H19Z" fill="${C.pine}" stroke="${C.ink}" stroke-width="1" stroke-linejoin="round"/>` +
        `<rect x="26" y="44" width="4" height="5" fill="${C.kraftDark}"/>` +
        `<path d="M19 23L28 15L24 23ZM16 34L25 27L21 34Z" fill="${C.snow}" opacity=".85"/>` +
        `<path d="${starPath(28, 8.5, 3.6, 1.5)}" fill="${C.gold}"/>` +
        `<circle cx="11" cy="14" r=".9" fill="${C.snow}"/><circle cx="46" cy="19" r=".9" fill="${C.snow}"/><circle cx="9" cy="30" r=".8" fill="${C.snow}"/><circle cx="47" cy="34" r=".8" fill="${C.snow}"/>`;
    case "star":
      return `<circle cx="28" cy="27" r="21" fill="none" stroke="${C.paper}" stroke-width="1" opacity=".35"/>` +
        `<path d="${starPath(28, 27, 17, 7.2)}" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="1" stroke-linejoin="round"/>` +
        `<path d="M10 11L11.3 14L14.3 15.3L11.3 16.6L10 19.6L8.7 16.6L5.7 15.3L8.7 14ZM45 36L46 38.3L48.3 39.3L46 40.3L45 42.6L44 40.3L41.7 39.3L44 38.3Z" fill="${C.paper}" opacity=".85"/>`;
    case "owl":
      return `<path d="M5 44L51 44" stroke="${C.kraftDark}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M15 11L23 16L15 20ZM41 11L33 16L41 20Z" fill="${C.desk}"/>` +
        `<ellipse cx="28" cy="28" rx="13" ry="15.5" fill="${C.desk}" stroke="${C.ink}" stroke-width="1"/>` +
        `<ellipse cx="28" cy="34" rx="8" ry="9" fill="${C.paper2}"/>` +
        `<path d="M23 31Q28 34 33 31M23.5 36Q28 39 32.5 36M24.5 41Q28 43.5 31.5 41" fill="none" stroke="${C.kraftDark}" stroke-width=".9" stroke-linecap="round"/>` +
        `<circle cx="22" cy="22" r="5.6" fill="${C.paper}" stroke="${C.ink}" stroke-width=".8"/><circle cx="34" cy="22" r="5.6" fill="${C.paper}" stroke="${C.ink}" stroke-width=".8"/>` +
        `<circle cx="22.6" cy="22.4" r="2.5" fill="${C.ink}"/><circle cx="33.4" cy="22.4" r="2.5" fill="${C.ink}"/>` +
        `<path d="M28 24L25.4 29.2H30.6Z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width=".6" stroke-linejoin="round"/>`;
    default:
      return `<circle cx="28" cy="26" r="12" fill="${C.berry}"/>`;
  }
}

/** Stamp body without the <svg> wrapper, drawn in a 56x64 box. */
export function stampInner(motif = "star", { value = 1, retired = motif === "owl" } = {}) {
  const panel = PANEL[motif] || C.paper2;
  let s = `<path d="${PERF}" fill="${C.paper}" stroke="${C.kraftDark}" stroke-width=".8" stroke-opacity=".5"/>` +
    `<rect x="4.5" y="4.5" width="47" height="45" rx="1.5" fill="${panel}"/>` +
    motifInner(motif) +
    `<rect x="4.5" y="4.5" width="47" height="45" rx="1.5" fill="none" stroke="${C.ink}" stroke-width=".9" opacity=".7"/>` +
    txt(String(value), 28, 60.5, 11.5, FONT.type, C.ink, { weight: "bold", anchor: "middle" });
  if (retired) {
    // faded, sepia, old: a warm multiply wash so it can be spotted on the desk
    s = `<g opacity=".82">${s}</g>` +
      `<path d="${PERF}" fill="${C.kraftDark}" opacity=".42" style="mix-blend-mode:multiply"/>` +
      `<path d="M6 46L50 8" stroke="${C.paper}" stroke-width="1.2" opacity=".35"/>`;
  }
  return s;
}

export function stampSVG(motif = "star", { value = 1, retired = motif === "owl" } = {}) {
  return `<svg viewBox="0 0 56 64" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="${esc(motif)} stamp">` +
    `<g filter="url(#dn-shadow)">${stampInner(motif, { value, retired })}</g></svg>`;
}

/* ---------- postmarks ---------- */

const PM_W = 170, PM_H = 80;

/** Postmark body: wavy cancel lines left, ring right. Ring centre is at (125,40). */
export function postmarkInner({ town = "Pinewick", date = "17 DEC", rotate = 0, seed = 5, ink = C.frost, bottom = "POST" } = {}) {
  const rng = mulberry(seed * 31 + 7);
  const id = uid("pm"), id2 = uid("pb");
  let waves = "";
  for (const y of [24, 40, 56]) {
    const a = 3.2 + rng() * 1.8;
    waves += `<path d="M${n1(3 + rng() * 4)} ${y}q10 -${n1(a)} 20 0t20 0t20 0t20 0" />`;
  }
  const t = String(town).toUpperCase().slice(0, 12);
  return `<g transform="rotate(${n1(rotate)} 125 40)" opacity=".82" fill="none" stroke="${ink}" filter="url(#dn-ink)">` +
    `<g stroke-width="2.6" stroke-linecap="round">${waves}</g>` +
    `<circle cx="125" cy="40" r="36" stroke-width="2.6"/><circle cx="125" cy="40" r="26" stroke-width="1.4"/>` +
    `<path id="${id}" d="M97 40A28 28 0 0 1 153 40" stroke="none"/><path id="${id2}" d="M91 40A34 34 0 0 0 159 40" stroke="none"/>` +
    `<text font-size="8.5" font-weight="bold" letter-spacing="1.4" fill="${ink}" stroke="none" style="font-family:${FONT.type}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(t)}</textPath></text>` +
    `<text font-size="7" font-weight="bold" letter-spacing="1.6" fill="${ink}" stroke="none" style="font-family:${FONT.type}"><textPath href="#${id2}" startOffset="50%" text-anchor="middle">${esc(bottom)}</textPath></text>` +
    `<path d="M106 32.5H144M106 48H144" stroke-width="1"/>` +
    `<text x="125" y="43.6" font-size="10" font-weight="bold" text-anchor="middle" fill="${ink}" stroke="none" style="font-family:${FONT.type}">${esc(date)}</text>` +
    `</g>`;
}

export function postmarkSVG({ town = "Pinewick", date = "17 DEC", rotate = 0 } = {}) {
  const seed = hashStr(town + date) % 9999;
  return `<svg viewBox="0 0 ${PM_W} ${PM_H}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="postmark ${esc(town)}">` +
    postmarkInner({ town, date, rotate, seed }) + `</svg>`;
}

/* ---------- wax seals ---------- */

export function waxSealInner({ filled = true, color = "berry", seed = 3 } = {}) {
  const rng = mulberry(seed * 77 + 1);
  const col = color === "gold" ? C.gold : C.berry;
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r = 23 + (rng() - 0.5) * 5 + (i % 3 === 0 ? 1.5 : 0);
    pts.push([30 + Math.cos(a) * r, 30 + Math.sin(a) * r]);
  }
  if (!filled) {
    return `<circle cx="30" cy="30" r="21" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="4 4" opacity=".35"/>` +
      `<path d="${starPath(30, 30, 9, 4)}" fill="none" stroke="${C.ink}" stroke-width="1.6" opacity=".3" stroke-linejoin="round"/>`;
  }
  return `<path d="${smoothClosed(pts)}" fill="${col}" stroke="${C.ink}" stroke-opacity=".35" stroke-width="1"/>` +
    `<path d="${smoothClosed(pts.map(([x, y]) => [30 + (x - 30) * 0.9, 30 + (y - 30) * 0.9]))}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>` +
    `<circle cx="30" cy="30" r="15" fill="none" stroke="${C.ink}" stroke-opacity=".28" stroke-width="2"/>` +
    `<circle cx="30" cy="30" r="15.8" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1"/>` +
    `<path d="${starPath(30, 30, 9.5, 4.2)}" fill="${C.ink}" fill-opacity=".28" transform="translate(.8 .8)"/>` +
    `<path d="${starPath(30, 30, 9.5, 4.2)}" fill="${color === "gold" ? C.paper : C.gold}" fill-opacity=".9" stroke="${C.ink}" stroke-opacity=".25" stroke-width=".6" stroke-linejoin="round"/>` +
    `<path d="M16 20Q20 12 29 10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>`;
}

export function waxSealSVG({ filled = true, color = "berry", seed = 3 } = {}) {
  return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="${filled ? "wax seal" : "empty seal"}">` +
    `<g filter="url(#dn-shadow)">${waxSealInner({ filled, color, seed })}</g></svg>`;
}
