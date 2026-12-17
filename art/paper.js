// Dear North - art/paper.js (owner: C)
// Envelopes, postcards, parcels, letter paper, doodles, snow overlay, shared filter defs.
import {
  C, FONT, INKS, mulberry, hashStr, esc, n1, txt, uid, smoothClosed, wobbleRectPath, blobPath,
  wobLine, starPath, stampInner, postmarkInner, waxSealInner,
} from "./stamps.js";

/* ---------- shared <defs> ---------- */

export function filterDefsSVG() {
  // Inject once into the page. Referenced everywhere as url(#dn-...).
  return `<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>` +
    // paper: speckle grain clipped to the shape + soft drop shadow
    `<filter id="dn-paper" x="-6%" y="-6%" width="114%" height="124%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 .36  0 0 0 0 .27  0 0 0 0 .17  .4 0 0 0 -.12" result="g"/>` +
    `<feComposite in="g" in2="SourceGraphic" operator="in" result="gc"/>` +
    `<feMerge result="body"><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge>` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feOffset in="b" dx="1" dy="4" result="o"/>` +
    `<feFlood flood-color="#1E2A3A" flood-opacity=".38"/><feComposite in2="o" operator="in" result="sh"/>` +
    `<feMerge><feMergeNode in="sh"/><feMergeNode in="body"/></feMerge></filter>` +
    // grain only (no shadow) for big flat sheets
    `<filter id="dn-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 .36  0 0 0 0 .27  0 0 0 0 .17  .34 0 0 0 -.1" result="g"/>` +
    `<feComposite in="g" in2="SourceGraphic" operator="in" result="gc"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge></filter>` +
    // shadow only
    `<filter id="dn-shadow" x="-15%" y="-15%" width="135%" height="140%">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="b"/><feOffset in="b" dx=".5" dy="2" result="o"/>` +
    `<feFlood flood-color="#1E2A3A" flood-opacity=".35"/><feComposite in2="o" operator="in" result="sh"/>` +
    `<feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    // crayon / pencil wobble
    `<filter id="dn-wobble" x="-8%" y="-8%" width="116%" height="116%">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="2" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>` +
    // rubber-stamp ink: uneven coverage and slightly shaky edge
    `<filter id="dn-ink" x="-6%" y="-6%" width="112%" height="112%">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="6" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8" result="t2"/>` +
    `<feColorMatrix in="t2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.7" result="m"/>` +
    `<feComposite in="d" in2="m" operator="in"/></filter>` +
    `</defs></svg>`;
}

/* ---------- doodles (80x80, crayon-style) ---------- */

export const DOODLES = ["star", "lamp", "tree", "dog", "sledge", "heart", "snowman", "house"];

function doodleInner(name, ink) {
  switch (name) {
    case "star":
      return `<path d="${starPath(40, 41, 29, 12)}"/><path d="M40 6V2M68 18L72 14M12 18L8 14"/>`;
    case "lamp":
      return `<path d="M30 22Q30 8 40 8Q50 8 50 22"/><path d="M26 22H54L58 30H22Z"/><path d="M24 30V60Q24 66 30 66H50Q56 66 56 60V30"/>` +
        `<path d="M40 56Q32 48 40 36Q48 48 40 56Z" fill="${ink}" fill-opacity=".35"/><path d="M62 38L72 34M62 48H74M62 58L72 62M18 38L8 34M18 48H6M18 58L8 62"/>`;
    case "tree":
      return `<path d="M40 8L56 30H47L64 52H16L33 30H24Z"/><path d="M40 52V68M32 68H48"/>` +
        `<circle cx="34" cy="42" r="2.4" fill="${ink}"/><circle cx="46" cy="36" r="2.4" fill="${ink}"/><circle cx="48" cy="48" r="2.4" fill="${ink}"/>` +
        `<path d="${starPath(40, 6, 4.5, 2)}" fill="${ink}"/>`;
    case "dog":
      return `<path d="M18 38Q18 30 28 30H52Q60 30 60 38V46Q60 50 56 50H22Q18 50 18 46Z"/><circle cx="20" cy="26" r="9"/>` +
        `<path d="M12 20L8 32L15 30"/><circle cx="17" cy="24" r="1.2" fill="${ink}"/><path d="M11 29Q8 29 8 27"/>` +
        `<path d="M24 50V62M34 50V62M46 50V62M55 50V62"/><path d="M60 34Q70 28 70 18"/>` +
        `<path d="M28 20Q40 14 48 22" stroke-dasharray="1 5"/>`;
    case "sledge":
      return `<path d="M10 56Q8 48 16 48H62Q70 48 70 56Q70 62 62 62H12"/><path d="M16 48V38M54 48V38M12 38H60"/>` +
        `<path d="M62 62Q74 60 74 50"/><path d="M60 42Q72 42 76 32"/><path d="M26 30V38M40 30V38" /><circle cx="33" cy="26" r="6"/>`;
    case "heart":
      return `<path d="M40 66C16 48 10 34 14 24C18 14 32 14 40 26C48 14 62 14 66 24C70 34 64 48 40 66Z"/>` +
        `<path d="M24 26Q28 20 34 22" opacity=".7"/>`;
    case "snowman":
      return `<circle cx="40" cy="58" r="16"/><circle cx="40" cy="34" r="11.5"/><path d="M30 24H50M34 24V14H46V24"/>` +
        `<circle cx="36" cy="32" r="1.4" fill="${ink}"/><circle cx="44" cy="32" r="1.4" fill="${ink}"/><path d="M40 35L50 37L40 38"/>` +
        `<path d="M24 52L10 42M56 52L70 40"/><circle cx="40" cy="54" r="1.6" fill="${ink}"/><circle cx="40" cy="62" r="1.6" fill="${ink}"/>`;
    case "house":
      return `<path d="M14 38L40 14L66 38"/><path d="M20 34V68H60V34"/><path d="M34 68V50H46V68"/><path d="M26 42H32V48H26ZM48 42H54V48H48Z"/>` +
        `<path d="M52 24V14H58V28"/><path d="M56 8Q60 4 56 0" opacity=".7"/>`;
    default:
      return "";
  }
}

export function doodleSVG(name, ink = C.ink) {
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="${esc(name)} doodle">` +
    `<g fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#dn-wobble)">${doodleInner(name, ink)}</g></svg>`;
}

/* ---------- envelopes ---------- */

const SANTA_ADDR = [
  ["To Santa", "North Pole"],
  ["Santa Claus", "Up North", "The Very Top"],
  ["Dear Santa", "The North Pole", "(far away)"],
  ["FOR SANTA", "Up North"],
  ["Mr S. Claus", "The Pole, North"],
];

function pickTone(rng, kind) {
  const r = rng();
  if (kind === "santa") return [C.envPink, C.envYellow, C.envMint, C.paper, C.envBlue, C.envCream][Math.floor(r * 6)];
  if (kind === "reply") return C.envCream;
  return r < 0.38 ? C.paper : r < 0.6 ? C.envCream : r < 0.76 ? C.envBlue : r < 0.88 ? C.envKraft : r < 0.95 ? C.envPink : C.envMint;
}

function stampGroup(stamps, rng, x, y, s, spread = 34) {
  const list = (stamps || []).slice(0, 2);
  let out = "";
  for (let i = list.length - 1; i >= 0; i--) {
    const st = list[i], rot = (rng() - 0.5) * 9;
    out += `<g transform="translate(${n1(x - i * spread)} ${n1(y + i * 4)}) rotate(${n1(rot)} ${28 * s} ${32 * s}) scale(${s})">` +
      `<g filter="url(#dn-shadow)">${stampInner(st.motif, { value: st.value ?? 1, retired: st.motif === "owl" })}</g></g>`;
  }
  return out;
}

function postmarkAt(rng, item, o, cx, cy, scale = 0.95) {
  const rot = (rng() - 0.5) * 24;
  return `<g transform="translate(${n1(cx - 125 * scale)} ${n1(cy - 40 * scale)}) scale(${scale})">` +
    postmarkInner({ town: o.town || "Pinewick", date: o.date || "17 DEC", rotate: rot, seed: (item.seed | 0) % 997 + 3 }) + `</g>`;
}

function addrLines(item, kind, rng) {
  if (kind === "santa") {
    if (Array.isArray(item.envelopeTo) && item.envelopeTo.length) return item.envelopeTo.slice(0, 3);
    const t = item.to;
    if (t && /santa|claus|north/i.test(`${t.name} ${t.street} ${t.town}`)) return [t.name, t.street, t.town].filter(Boolean).slice(0, 3);
    return SANTA_ADDR[Math.floor(rng() * SANTA_ADDR.length)];
  }
  const t = item.to || {};
  return [t.name, t.street, t.town].filter(Boolean);
}

export function envelopeSVG(item = {}, opts = {}) {
  item = item || {}; opts = opts || {};
  const kind = item.kind || "letter";
  const rng = mulberry(((item.seed | 0) ^ 0x9e3779b9) >>> 0);
  const showPm = opts.showPostmark ?? !!item.postmarked;
  if (kind === "postcard") return postcardSVG(item, opts, rng, showPm);
  const santa = kind === "santa", reply = kind === "reply";
  const tone = pickTone(rng, kind);
  const body = wobbleRectPath(8, 8, 284, 174, 9, 1.7, rng);
  const lines = addrLines(item, kind, rng);
  const hand = santa || reply ? true : (item.seed | 0) % 3 === 0;
  const font = santa ? FONT.hand : hand ? FONT.hand : FONT.type;
  const inkCol = santa ? [C.redCrayon, C.blue, C.greenCrayon, C.purple, C.pencil][Math.floor(rng() * 5)] : hand ? C.blue : C.ink;
  const airmail = !santa && !reply && rng() < 0.16;

  let s = `<svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="${esc(kind)} envelope">`;
  s += `<path d="${body}" fill="${tone}" filter="url(#dn-paper)"/>`;
  s += `<path d="${body}" fill="none" stroke="${C.kraftDark}" stroke-opacity=".45" stroke-width="1.1"/>`;
  if (airmail) {
    const inner = wobbleRectPath(15, 15, 270, 160, 6, 1, rng);
    s += `<path d="${inner}" fill="none" stroke="${C.berry}" stroke-width="5" stroke-dasharray="15 15" opacity=".85"/>` +
      `<path d="${inner}" fill="none" stroke="${C.frost}" stroke-width="5" stroke-dasharray="15 15" stroke-dashoffset="15" opacity=".85"/>`;
  }
  if (reply) {
    s += `<path d="${wobbleRectPath(15, 15, 270, 160, 6, 1, rng)}" fill="none" stroke="${C.gold}" stroke-width="3.2"/>` +
      `<path d="${wobbleRectPath(20, 20, 260, 150, 5, 1, rng)}" fill="none" stroke="${C.gold}" stroke-width="1" opacity=".8"/>`;
  }
  // faint flap V
  s += `<g fill="none" stroke="${C.kraftDark}" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round">` +
    `<path d="${wobLine(14, 13, 150, 76, rng, 1.5)}"/><path d="${wobLine(286, 13, 150, 76, rng, 1.5)}"/>` +
    `<path d="${wobLine(14, 177, 108, 112, rng, 1.2)}" opacity=".6"/><path d="${wobLine(286, 177, 192, 112, rng, 1.2)}" opacity=".6"/></g>`;

  // return address / sender
  const from = item.from || {};
  if (santa) {
    if (from.name) s += txt(`from ${from.name}`, 20, 172, 14, FONT.hand, inkCol, { maxW: 110, opacity: 0.85 });
    if (rng() < 0.55) {
      for (let i = 0; i < 3; i++) s += `<path d="${starPath(30 + i * 20, 28 + (i % 2) * 5, 6, 2.6)}" fill="${[C.gold, C.berry, C.pine][i]}" opacity=".85" transform="rotate(${n1((rng() - 0.5) * 30)} ${30 + i * 20} 30)"/>`;
    }
  } else if (reply) {
    s += txt("From the North", 22, 36, 12, FONT.hand, C.goldDark, { maxW: 95 });
  } else if (from.name || from.town) {
    s += txt(from.name || "", 20, 29, 10.5, FONT.type, C.ink, { maxW: 100, opacity: 0.75 });
    s += txt(from.town || "", 20, 42, 10.5, FONT.type, C.ink, { maxW: 100, opacity: 0.75 });
  }

  // address block
  const ax = santa ? 36 : reply ? 62 : 66;
  const sizes = santa ? [25, 22, 21] : [22, 19, 19];
  const rot = santa ? (rng() - 0.5) * 7 : hand ? (rng() - 0.5) * 3 : 0;
  s += `<g transform="rotate(${n1(rot)} 150 120)">`;
  lines.forEach((ln, i) => {
    const y = (lines.length === 3 ? 100 : lines.length === 2 ? 112 : 122) + i * 27 + (santa ? (rng() - 0.5) * 3 : 0);
    s += txt(ln, ax + (santa ? (rng() - 0.5) * 6 : 0), y, sizes[i] || 19, font, inkCol, { maxW: 270 - ax, weight: !hand && i === 0 ? "bold" : null });
    if (!santa) s += `<path d="${wobLine(ax - 4, y + 4, 264, y + 4, rng, 0.8)}" fill="none" stroke="${inkCol}" stroke-opacity=".16" stroke-width="1"/>`;
  });
  s += `</g>`;

  // stamp area
  const stamps = item.stamps || [];
  if (stamps.length) s += stampGroup(stamps, rng, 236, 16, 0.92);
  else if (santa) {
    const pick = ["star", "heart", "tree"][Math.floor(rng() * 3)];
    s += `<g transform="translate(228 14) scale(.72)" fill="none" stroke="${inkCol}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#dn-wobble)">${doodleInner(pick, inkCol)}</g>` +
      `<path d="M224 12H288V74H224Z" fill="none" stroke="${inkCol}" stroke-width="1.4" stroke-dasharray="3 5" opacity=".5"/>`;
  } else if (!reply) {
    s += `<path d="M232 14H286V72H232Z" fill="none" stroke="${C.ink}" stroke-opacity=".18" stroke-dasharray="3 4"/>`;
  }
  if (reply) {
    s += `<g transform="translate(128 40) scale(.66)"><g filter="url(#dn-shadow)">${waxSealInner({ filled: true, color: "gold", seed: item.seed | 0 })}</g></g>`;
    s += `<g transform="translate(196 128) scale(.62)" opacity=".75">${postmarkInner({ town: "North", date: "DEC", rotate: -10 + rng() * 6, seed: 11, ink: C.goldDark, bottom: "POLE" })}</g>`;
  }
  if (showPm) s += postmarkAt(rng, item, opts, 234, 50);
  return s + `</svg>`;
}

/* ---------- postcard ---------- */

function postcardSVG(item, o, rng, showPm) {
  const body = wobbleRectPath(8, 10, 284, 170, 5, 1.5, rng);
  const t = item.to || {}, from = item.from || {};
  const variant = Math.floor(rng() * 3);
  const sky = [[C.night, C.night2], [C.gold, C.berry], [C.envBlue, C.frost]][variant];
  const gid = uid("pc"), cid = uid("pk");
  let s = `<svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="postcard">` +
    `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>` +
    `<clipPath id="${cid}"><rect x="16" y="18" width="132" height="154" rx="3"/></clipPath></defs>`;
  s += `<path d="${body}" fill="${C.paper}" filter="url(#dn-paper)"/><path d="${body}" fill="none" stroke="${C.kraftDark}" stroke-opacity=".4"/>`;
  // scene
  s += `<g clip-path="url(#${cid})"><rect x="16" y="18" width="132" height="154" fill="url(#${gid})"/>`;
  if (variant === 0) {
    s += `<circle cx="${n1(104 + rng() * 14)}" cy="${n1(44 + rng() * 8)}" r="12" fill="${C.paper}"/><circle cx="110" cy="40" r="10" fill="${C.night}" opacity=".12"/>`;
    for (let i = 0; i < 9; i++) s += `<circle cx="${n1(22 + rng() * 120)}" cy="${n1(24 + rng() * 56)}" r="${n1(0.7 + rng() * 0.9)}" fill="${C.snow}"/>`;
  } else if (variant === 1) {
    s += `<circle cx="82" cy="104" r="${n1(24 + rng() * 6)}" fill="${C.paper}" opacity=".9"/>`;
  } else {
    s += `<path d="M30 52Q50 40 70 52Q86 42 110 52" fill="none" stroke="${C.snow}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  }
  const hill = (y, col, amp) => `<path d="M10 ${y}Q40 ${y - amp} 70 ${y}T150 ${y}V176H10Z" fill="${col}"/>`;
  s += hill(118, variant === 1 ? C.pine : C.snowShade, 18) + hill(140, C.snow, 12);
  for (let i = 0; i < 4; i++) {
    const x = 28 + i * 28 + rng() * 10, y = 124 + (i % 2) * 14, h = 16 + rng() * 10;
    s += `<path d="M${n1(x)} ${n1(y - h)}L${n1(x + 8)} ${n1(y)}H${n1(x - 8)}Z" fill="${C.pine}"/><path d="M${n1(x)} ${n1(y - h)}L${n1(x + 3)} ${n1(y - h + 8)}H${n1(x - 3)}Z" fill="${C.snow}"/>`;
  }
  s += `</g><rect x="16" y="18" width="132" height="154" rx="3" fill="none" stroke="${C.snow}" stroke-width="3"/><rect x="16" y="18" width="132" height="154" rx="3" fill="none" stroke="${C.ink}" stroke-opacity=".3" stroke-width=".8"/>`;
  const greet = from.town ? `Greetings from ${from.town}` : "Greetings!";
  s += txt(greet, 82, 36, 12.5, FONT.hand, C.snow, { anchor: "middle", maxW: 118, weight: "bold" });
  // divider + address
  s += `<path d="${wobLine(158, 80, 158, 170, rng, 0.8)}" stroke="${C.ink}" stroke-opacity=".4" stroke-width="1.2" fill="none"/>`;
  const lines = [t.name, t.street, t.town].filter(Boolean);
  const ink = (item.seed | 0) % 2 ? C.blue : C.pencil;
  lines.forEach((ln, i) => {
    const y = 106 + i * 24;
    s += txt(ln, 168, y, i === 0 ? 17 : 15.5, FONT.hand, ink, { maxW: 118 });
    s += `<path d="${wobLine(166, y + 5, 286, y + 5, rng, 0.8)}" fill="none" stroke="${C.ink}" stroke-opacity=".2"/>`;
  });
  const stamps = item.stamps || [];
  if (stamps.length) s += stampGroup(stamps, rng, 236, 18, 0.88);
  else s += `<path d="M234 18H284V72H234Z" fill="none" stroke="${C.ink}" stroke-opacity=".18" stroke-dasharray="3 4"/>`;
  if (showPm) s += postmarkAt(rng, item, o, 236, 48, 0.9);
  return s + `</svg>`;
}

/* ---------- parcel ---------- */

export function parcelSVG(item = {}) {
  item = item || {};
  const rng = mulberry(((item.seed | 0) ^ 0x51ed270b) >>> 0);
  const body = wobbleRectPath(8, 8, 284, 174, 6, 2.2, rng, 34);
  const t = item.to || {}, from = item.from || {};
  const kg = typeof item.weightKg === "number" ? item.weightKg : null;
  let s = `<svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" role="img" aria-label="parcel">`;
  s += `<path d="${body}" fill="${C.kraft}" filter="url(#dn-paper)"/><path d="${body}" fill="none" stroke="${C.kraftDark}" stroke-width="1.4" stroke-opacity=".7"/>`;
  // paper folds / tape
  s += `<path d="M10 92H290" stroke="${C.kraftDark}" stroke-opacity=".25" stroke-width="1.2"/><path d="M92 10V180" stroke="${C.kraftDark}" stroke-opacity=".18"/>`;
  s += `<rect x="${n1(116 + rng() * 6)}" y="6" width="46" height="26" fill="${C.paper2}" opacity=".55" transform="rotate(${n1((rng() - 0.5) * 6)} 140 20)"/>`;
  // string cross + knot
  const sx = 214 + rng() * 6, sy = 118 + rng() * 6;
  s += `<g fill="none" stroke="${C.desk}" stroke-width="3" stroke-linecap="round"><path d="M${n1(sx)} 8Q${n1(sx + 2)} 90 ${n1(sx)} 182"/><path d="M8 ${n1(sy)}Q150 ${n1(sy + 3)} 292 ${n1(sy)}"/>` +
    `<path d="M${n1(sx)} ${n1(sy)}q-16 -16 -24 -4q8 14 24 4q16 -16 24 -4q-8 14 -24 4" stroke-width="2.4"/></g><circle cx="${n1(sx)}" cy="${n1(sy)}" r="3.4" fill="${C.desk}"/>`;
  // address label
  s += `<g transform="rotate(${n1((rng() - 0.5) * 3)} 100 50)"><rect x="18" y="16" width="170" height="82" rx="2" fill="${C.paper}" stroke="${C.kraftDark}" stroke-opacity=".5"/>`;
  s += txt("TO", 25, 31, 9, FONT.type, C.ink, { opacity: 0.6, weight: "bold" });
  [t.name, t.street, t.town].filter(Boolean).forEach((ln, i) => {
    s += txt(ln, 25, 50 + i * 21, i === 0 ? 19 : 16.5, FONT.type, C.ink, { maxW: 158, weight: i === 0 ? "bold" : null });
  });
  s += `</g>`;
  if (from.town) s += txt(`from ${from.town}`, 20, 114, 11, FONT.type, C.ink, { opacity: 0.7, maxW: 150 });
  // stamps
  const stamps = item.stamps || [];
  if (stamps.length) s += stampGroup(stamps, rng, 246, 14, 0.78, 38);
  else s += `<path d="M246 14H290V64H246Z" fill="none" stroke="${C.ink}" stroke-opacity=".28" stroke-dasharray="3 4"/>`;
  // weight tag hanging from knot
  if (kg != null) {
    const tx = sx - 108, ty = sy + 24;
    s += `<g transform="rotate(${n1(-5 + rng() * 8)} ${n1(tx + 40)} ${n1(ty)})"><path d="M${n1(sx)} ${n1(sy)}Q${n1(sx - 40)} ${n1(sy + 30)} ${n1(tx + 82)} ${n1(ty + 4)}" fill="none" stroke="${C.desk}" stroke-width="1.8"/>` +
      `<path d="M${n1(tx)} ${n1(ty + 4)}L${n1(tx + 12)} ${n1(ty - 6)}H${n1(tx + 92)}V${n1(ty + 32)}H${n1(tx + 12)}Z" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round" filter="url(#dn-shadow)"/>` +
      `<circle cx="${n1(tx + 82)}" cy="${n1(ty + 4)}" r="2.8" fill="${C.kraftDark}"/>` +
      txt(`${kg.toFixed(1)} kg`, tx + 50, ty + 20, 17, FONT.type, C.ink, { anchor: "middle", weight: "bold", maxW: 70 }) + `</g>`;
  }
  if (item.postmarked) s += postmarkAt(rng, item, {}, 250, 50, 0.85);
  return s + `</svg>`;
}

/* ---------- snow overlay (envelope / parcel / postcard box) ---------- */

export function snowOverlaySVG(level = 1) {
  const L = level >= 2 ? 2 : 1;
  const rng = mulberry(4242 + L);
  const spots = L === 2
    ? [[150, 100, 118, 40], [80, 92, 62, 26], [222, 96, 66, 28], [150, 150, 125, 30], [40, 70, 38, 20], [262, 64, 34, 18], [150, 58, 72, 24], [60, 140, 50, 24], [246, 140, 50, 24], [110, 124, 60, 22], [196, 128, 58, 22]]
    : [[92, 118, 48, 20], [150, 134, 38, 15], [210, 112, 44, 18], [62, 150, 28, 11], [246, 150, 32, 12], [28, 98, 20, 10], [270, 100, 18, 9]];
  let shade = "", top = "";
  for (const [cx, cy, rx, ry] of spots) {
    shade += `<path d="${blobPath(cx + 1, cy + 4, rx, ry, rng, 0.14)}"/>`;
    top += `<path d="${blobPath(cx, cy, rx, ry, rng, 0.14)}"/>`;
  }
  let sp = "";
  for (let i = 0; i < 14; i++) sp += `<circle cx="${n1(20 + rng() * 260)}" cy="${n1(22 + rng() * 150)}" r="${n1(0.8 + rng() * 1.4)}"/>`;
  return `<svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg" style="overflow:visible" aria-hidden="true">` +
    `<g fill="${C.snowShade}">${shade}</g><g fill="${C.snow}" opacity="${L === 2 ? 0.97 : 0.92}">${top}</g><g fill="${C.snow}">${sp}</g></svg>`;
}

/* ---------- letter paper (Reader background) ---------- */

export function letterPaperSVG(letter = {}) {
  letter = letter || {};
  const type = letter.paper || "lined";
  const rng = mulberry(hashStr(letter.id || letter.child || "letter"));
  const W = 360, H = 560;
  const ink = INKS[letter.ink] || C.pencil;
  const tone = type === "notebook" ? C.paper : type === "squared" ? C.envCream : type === "plain" ? C.paper2 : C.paper;
  let shape;
  if (type === "notebook") {
    // torn-off spiral edge down the left side
    let d = `M14 0H${W}V${H}H14`;
    let y = H;
    while (y > 0) { const ny = Math.max(0, y - 16); d += `L${n1(6 + rng() * 6)} ${n1((y + ny) / 2)}L14 ${n1(ny)}`; y = ny; }
    shape = d + "Z";
  } else {
    shape = `M0 0H${W}V${H}H0Z`;
  }
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  s += `<path d="${shape}" fill="${tone}" filter="url(#dn-grain)"/>`;
  if (type === "lined" || type === "notebook") {
    let ln = "";
    for (let y = 78; y < H - 14; y += 30) ln += `M${type === "notebook" ? 20 : 6} ${y}H${W - 6}`;
    s += `<path d="${ln}" stroke="${C.frost}" stroke-opacity=".28" stroke-width="1.2" fill="none"/>`;
    s += `<path d="M44 0V${H}" stroke="${C.berry}" stroke-opacity=".38" stroke-width="1.4"/>`;
  } else if (type === "squared") {
    let g = "";
    for (let x = 0; x <= W; x += 20) g += `M${x} 0V${H}`;
    for (let y = 0; y <= H; y += 20) g += `M0 ${y}H${W}`;
    s += `<path d="${g}" stroke="${C.frost}" stroke-opacity=".17" stroke-width="1" fill="none"/>`;
  }
  if (type === "notebook") {
    for (let y = 40; y < H; y += 80) s += `<circle cx="22" cy="${y}" r="5.5" fill="${C.kraftDark}" fill-opacity=".35"/><circle cx="22" cy="${y}" r="4.2" fill="${C.desk}" fill-opacity=".25"/>`;
  }
  // folded-in-thirds creases
  s += `<path d="M0 ${H / 3}H${W}M0 ${(H * 2) / 3}H${W}" stroke="${C.kraftDark}" stroke-opacity=".13" stroke-width="2"/>` +
    `<path d="M0 ${H / 3 + 2}H${W}M0 ${(H * 2) / 3 + 2}H${W}" stroke="${C.snow}" stroke-opacity=".5" stroke-width="1.2"/>`;
  // tea ring
  if (rng() < 0.4) {
    const cx = 60 + rng() * 240, cy = 380 + rng() * 140;
    s += `<g fill="none" stroke="${C.kraftDark}" stroke-opacity=".16" stroke-width="3.5"><path d="${blobPath(cx, cy, 30, 28, rng, 0.05, 12)}"/></g>`;
  }
  if (letter.doodle && DOODLES.includes(letter.doodle)) {
    s += `<g transform="translate(${W - 100} ${H - 100}) rotate(${n1(-8 + rng() * 14)} 40 40)" opacity=".9"><g fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#dn-wobble)">${doodleInner(letter.doodle, ink)}</g></g>`;
  }
  return s + `</svg>`;
}
