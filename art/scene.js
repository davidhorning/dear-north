// Dear North - art/scene.js (owner: C)
// Sacks, notice board, desk background, title/ending illustrations, app icon.
import {
  C, FONT, mulberry, hashStr, uid, n1, txt, smoothClosed, wobbleRectPath, blobPath, wobLine, starPath,
} from "./stamps.js";

const SVG_OPEN = (vb, extra = "") => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${extra}>`;

/* ---------- sacks ---------- */

const SACK_COL = { north: C.berry, town: C.pine, away: C.frost, return: C.kraftDark };

function sackIcon(binId) {
  const st = `fill="none" stroke="${C.paper}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  switch (binId) {
    case "north": return `<path d="${starPath(12, 12.5, 11, 4.6)}" fill="${C.gold}" stroke="${C.ink}" stroke-opacity=".4" stroke-width="1" stroke-linejoin="round"/>`;
    case "town": return `<g ${st}><path d="M3 12L12 3L21 12M6 10V21H18V10M10 21V15H14V21"/></g>`;
    case "away": return `<g ${st}><path d="M2 11L22 3L16 21L11 14ZM11 14L22 3"/></g>`;
    default: return `<g ${st}><path d="M19 9A8 8 0 1 0 20 15M19 3V9H13"/></g>`;
  }
}

export function sackSVG(binId = "town", { label = "", closed = false } = {}) {
  const rng = mulberry(hashStr(binId) + 11);
  const col = SACK_COL[binId] || C.kraftDark;
  const g = uid("sk"), p = uid("sp");
  const J = () => (rng() - 0.5) * 3;
  let s = SVG_OPEN("0 0 100 130", `style="overflow:visible" role="img" aria-label="${binId} sack"`);
  s += `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".3"/></linearGradient>` +
    `<pattern id="${p}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5M0 2.5H5M0 0V5M2.5 0V5" stroke="${C.ink}" stroke-opacity=".13" stroke-width=".7"/></pattern></defs>`;
  s += `<ellipse cx="50" cy="123" rx="40" ry="6" fill="${C.ink}" opacity=".28"/>`;
  const label2 = String(label || "");
  const words = label2.split(" ");
  const lines = label2.length > 9 && words.length > 1
    ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")]
    : [label2];

  if (binId === "return") {
    // shallow tray with paper edges poking out
    s += `<path d="M14 40L86 40L92 66L8 66Z" fill="${C.ink}" opacity=".6"/>`;
    for (let i = 0; i < 4; i++) {
      const x = 20 + i * 15 + rng() * 4, tone = [C.paper, C.envCream, C.envBlue, C.envPink][i];
      s += `<path d="M${n1(x)} 58L${n1(x + 3)} 36L${n1(x + 18)} ${n1(34 + rng() * 4)}L${n1(x + 14)} 58Z" fill="${tone}" stroke="${C.ink}" stroke-opacity=".3" transform="rotate(${n1(-8 + rng() * 16)} ${n1(x + 8)} 48)"/>`;
    }
    const body = smoothClosed([[8, 60 + J() * .3], [50, 56], [92, 60], [97, 90], [96, 118 + J() * .4], [50, 124], [4, 118], [3, 90]]);
    s += `<path d="${body}" fill="${col}"/><path d="${body}" fill="url(#${p})"/><path d="${body}" fill="url(#${g})"/><path d="${body}" fill="none" stroke="${C.ink}" stroke-opacity=".5" stroke-width="1.6"/>`;
    s += `<path d="M10 66Q50 71 90 66" fill="none" stroke="${C.kraft}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  } else {
    const pts = [[30, 34], [22, 50 + J()], [12 + J(), 72], [9 + J(), 96], [16, 114 + J()], [34, 122], [50, 124], [66, 122], [84, 114 + J()], [91 + J(), 96], [88 + J(), 72], [78, 50 + J()], [70, 34], [50, 30]];
    const body = smoothClosed(pts);
    s += `<path d="${body}" fill="${col}"/><path d="${body}" fill="url(#${p})"/><path d="${body}" fill="url(#${g})"/><path d="${body}" fill="none" stroke="${C.ink}" stroke-opacity=".5" stroke-width="1.6"/>`;
    s += `<path d="M50 38V120" stroke="${C.ink}" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="3 3.5" fill="none"/>`;
    if (closed) {
      s += `<path d="M32 36Q26 18 38 12Q44 22 50 12Q56 22 62 12Q74 18 68 36Z" fill="${col}" stroke="${C.ink}" stroke-opacity=".5" stroke-width="1.5"/><path d="M32 36Q26 18 38 12Q44 22 50 12Q56 22 62 12Q74 18 68 36Z" fill="url(#${g})"/>` +
        `<path d="M30 37Q50 44 70 37" fill="none" stroke="${C.kraft}" stroke-width="4.5" stroke-linecap="round"/><path d="M50 41q-12 -6 -12 4q4 4 12 -4q12 8 12 -4q0 -10 -12 4" fill="none" stroke="${C.kraft}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else {
      s += `<ellipse cx="50" cy="33" rx="23" ry="7.5" fill="${C.ink}" opacity=".88"/>` +
        `<path d="M26 34Q50 48 74 34" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/><path d="M26 34Q50 48 74 34" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M27 34Q50 46 73 34" fill="none" stroke="${C.ink}" stroke-opacity=".4" stroke-width="1"/>`;
    }
  }
  // icon + stitched label tag
  const ty = binId === "return" ? 76 : 70;
  s += `<g transform="translate(38 ${binId === "return" ? 66 : 50}) scale(.9)">${sackIcon(binId)}</g>`;
  const twoLine = lines.length > 1;
  if (label2) {
    const tagY = binId === "return" ? 86 : 78, tagH = twoLine ? 34 : 24;
    s += `<g transform="rotate(${n1(-2 + rng() * 4)} 50 ${tagY + 12})"><rect x="14" y="${tagY}" width="72" height="${tagH}" rx="3" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".5" stroke-width="1.2"/>` +
      `<rect x="17" y="${tagY + 3}" width="66" height="${tagH - 6}" rx="2" fill="none" stroke="${C.kraftDark}" stroke-opacity=".6" stroke-width="1" stroke-dasharray="3 2.5"/>`;
    lines.forEach((ln, i) => {
      s += txt(ln, 50, tagY + (twoLine ? 15 + i * 13 : 17), twoLine ? 12.5 : 14, FONT.ui, C.ink, { anchor: "middle", weight: "bold", maxW: 62 });
    });
    s += `</g>`;
  }
  void ty;
  return s + `</svg>`;
}

/* ---------- notice board ---------- */

// Card text area for overlay: roughly x 24..176, y 40..128 (in 200x150 units).
export function noticeBoardSVG() {
  const rng = mulberry(918);
  const frame = wobbleRectPath(4, 6, 192, 138, 8, 1.2, rng);
  const card = wobbleRectPath(20, 20, 160, 114, 3, 1.1, rng, 30);
  const cork = uid("ck");
  let s = SVG_OPEN("0 0 200 150", `style="overflow:visible" aria-hidden="true"`);
  s += `<defs><pattern id="${cork}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${C.kraftDark}" opacity=".5"/><circle cx="6.5" cy="6" r=".8" fill="${C.desk}" opacity=".4"/></pattern></defs>`;
  s += `<path d="${frame}" fill="${C.kraftDark}" filter="url(#dn-shadow)"/>`;
  s += `<path d="${wobbleRectPath(11, 13, 178, 124, 4, 1, rng)}" fill="${C.kraft}"/><path d="${wobbleRectPath(11, 13, 178, 124, 4, 1, rng)}" fill="url(#${cork})"/>`;
  s += `<g transform="rotate(-1.2 100 77)"><path d="${card}" fill="${C.paper}" filter="url(#dn-paper)"/><path d="${card}" fill="none" stroke="${C.kraftDark}" stroke-opacity=".4"/>` +
    `<path d="M180 118Q170 120 168 134Q176 130 180 118Z" fill="${C.paper2}" stroke="${C.kraftDark}" stroke-opacity=".4" stroke-width=".8"/></g>`;
  s += `<circle cx="100" cy="19" r="4.5" fill="${C.berry}" stroke="${C.ink}" stroke-opacity=".5"/><circle cx="98.5" cy="17.5" r="1.5" fill="#fff" opacity=".5"/>`;
  s += ``;
  return s + `</svg>`;
}

/* ---------- desk background ---------- */

export function deskBackgroundSVG() {
  const rng = mulberry(1224);
  const sky = uid("ds"), wood = uid("dw"), vig = uid("dv"), lamp = uid("dl"), spk = uid("dp"), shelf = uid("dh");
  let s = SVG_OPEN("0 0 390 844", `preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" aria-hidden="true"`);
  s += `<defs>` +
    `<linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>` +
    `<linearGradient id="${wood}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.wood}"/><stop offset=".4" stop-color="${C.desk}"/><stop offset="1" stop-color="${C.desk}"/></linearGradient>` +
    `<radialGradient id="${vig}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".5"/></radialGradient>` +
    `<radialGradient id="${lamp}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.gold}" stop-opacity=".42"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${shelf}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".38"/></linearGradient>` +
    `<pattern id="${spk}" width="64" height="64" patternUnits="userSpaceOnUse">` +
    Array.from({ length: 22 }, () => `<circle cx="${n1(rng() * 64)}" cy="${n1(rng() * 64)}" r="${n1(0.4 + rng() * 0.7)}" fill="${rng() < 0.5 ? C.ink : C.woodLight}" opacity=".16"/>`).join("") +
    `</pattern></defs>`;
  // window onto the snowy night
  s += `<rect width="390" height="132" fill="url(#${sky})"/>`;
  for (let i = 0; i < 34; i++) s += `<circle cx="${n1(rng() * 390)}" cy="${n1(rng() * 90)}" r="${n1(0.4 + rng() * 1.1)}" fill="${C.snow}" opacity="${n1(0.35 + rng() * 0.6)}"/>`;
  s += `<circle cx="326" cy="48" r="17" fill="${C.paper}"/><circle cx="333" cy="43" r="15" fill="${C.night}" opacity=".5"/>`;
  s += `<path d="M0 112Q60 98 130 108T260 104T390 110V134H0Z" fill="${C.snowShade}" opacity=".35"/>`;
  for (let i = 0; i < 12; i++) {
    const x = 10 + i * 34 + rng() * 14, h = 18 + rng() * 22;
    s += `<path d="M${n1(x)} ${n1(116 - h)}L${n1(x + 9)} 116H${n1(x - 9)}Z" fill="${C.night}" opacity=".85"/>`;
  }
  s += `<path d="M0 118Q80 108 160 118T390 116V134H0Z" fill="${C.snow}" opacity=".8"/>`;
  // lit cottage windows far off
  s += `<rect x="188" y="104" width="7" height="6" fill="${C.gold}"/><rect x="62" y="108" width="6" height="5" fill="${C.gold}" opacity=".8"/>`;
  // window frame
  s += `<rect x="0" y="0" width="390" height="7" fill="${C.kraftDark}"/><rect x="124" y="0" width="8" height="134" fill="${C.kraftDark}"/><rect x="262" y="0" width="8" height="134" fill="${C.kraftDark}"/>`;
  s += `<rect x="0" y="130" width="390" height="14" fill="${C.woodLight}"/><rect x="0" y="130" width="390" height="3" fill="${C.snow}" opacity=".25"/><rect x="0" y="143" width="390" height="5" fill="${C.ink}" opacity=".35"/>`;
  // sill: cocoa mug + fir sprig
  s += `<g transform="translate(34 100)"><rect x="0" y="6" width="20" height="24" rx="3" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".5"/><path d="M20 12Q30 12 29 20Q28 26 20 25" fill="none" stroke="${C.paper}" stroke-width="3"/><ellipse cx="10" cy="8" rx="8" ry="2.2" fill="${C.desk}"/>` +
    `<path class="dn-steam" d="M6 2Q2 -6 7 -12M13 2Q9 -6 14 -12" fill="none" stroke="${C.snow}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/></g>`;
  s += `<g transform="translate(346 112)"><rect x="-8" y="8" width="16" height="12" rx="2" fill="${C.berry}"/><path d="M0 -6L8 8H-8ZM0 -12L6 -2H-6Z" fill="${C.pine}"/></g>`;
  // desk
  s += `<rect y="144" width="390" height="700" fill="url(#${wood})"/><rect y="144" width="390" height="700" fill="url(#${spk})"/>`;
  let grain = "";
  for (let i = 0; i < 9; i++) {
    const y = 170 + i * 74 + rng() * 30, a = 4 + rng() * 6;
    grain += `<path d="M-10 ${n1(y)}Q${n1(80 + rng() * 40)} ${n1(y - a)} ${n1(190 + rng() * 30)} ${n1(y + a * 0.5)}T400 ${n1(y - a * 0.3)}" fill="none" stroke="${i % 2 ? C.kraftDark : C.ink}" stroke-opacity="${n1(0.1 + rng() * 0.12)}" stroke-width="${n1(0.8 + rng() * 1.6)}"/>`;
  }
  s += grain;
  for (const [cx, cy] of [[70, 640], [330, 300]]) s += `<g fill="none" stroke="${C.ink}" stroke-opacity=".13"><ellipse cx="${cx}" cy="${cy}" rx="16" ry="7"/><ellipse cx="${cx}" cy="${cy}" rx="9" ry="4"/></g>`;
  s += `<path d="M0 330H390M0 590H390" stroke="${C.ink}" stroke-opacity=".28" stroke-width="2.5"/><path d="M0 332H390M0 592H390" stroke="${C.snow}" stroke-opacity=".06" stroke-width="1.5"/>`;
  // blotter
  const bl = wobbleRectPath(26, 196, 338, 372, 10, 1.1, rng, 60);
  s += `<path d="${bl}" fill="${C.ink}" opacity=".3" transform="translate(2 5)"/>`;
  s += `<path d="${bl}" fill="${C.night2}" opacity=".78"/><path d="${bl}" fill="url(#${spk})" opacity=".9"/>`;
  s += `<path d="${wobbleRectPath(34, 204, 322, 356, 7, 0.8, rng, 60)}" fill="none" stroke="${C.gold}" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  for (const [x, y, r] of [[26, 196, 0], [364, 196, 90], [364, 568, 180], [26, 568, 270]]) {
    s += `<path d="M0 0H34L0 34Z" fill="${C.kraftDark}" stroke="${C.ink}" stroke-opacity=".4" transform="translate(${x} ${y}) rotate(${r})"/>`;
  }
  s += `<path d="M96 340Q130 322 160 346T232 338" fill="none" stroke="${C.snow}" stroke-opacity=".07" stroke-width="3"/>`;
  // pencil + stray paper clip
  s += `<g transform="translate(10 380) rotate(8)"><rect x="-3" y="0" width="7" height="86" fill="${C.gold}" stroke="${C.ink}" stroke-opacity=".5" stroke-width=".8"/><path d="M-3 86L.5 98L4 86Z" fill="${C.paper2}"/><path d="M-1 94L.5 98L2 94Z" fill="${C.ink}"/><rect x="-3" y="-8" width="7" height="8" fill="${C.berry}" opacity=".9"/></g>`;
  // lower shelf shading + lamp warmth + vignette
  s += `<rect y="580" width="390" height="264" fill="url(#${shelf})"/>`;
  s += `<ellipse cx="60" cy="150" rx="320" ry="300" fill="url(#${lamp})" class="dn-lamp"/>`;
  s += `<rect width="390" height="844" fill="url(#${vig})"/>`;
  return s + `</svg>`;
}

/* ---------- fir trees, post office, houses (title + ending) ---------- */

function fir(cx, base, h, w, rng, dark = false) {
  let s = `<rect x="${n1(cx - w * 0.06)}" y="${n1(base - h * 0.1)}" width="${n1(w * 0.12)}" height="${n1(h * 0.1)}" fill="${C.desk}"/>`;
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const tw = w * (1 - i * 0.2), top = base - h * (0.22 + i * 0.2) - h * 0.2, bot = base - h * (0.08 + i * 0.2);
    const col = dark ? C.night2 : C.pine;
    s += `<path d="M${n1(cx)} ${n1(top)}L${n1(cx + tw / 2)} ${n1(bot)}Q${n1(cx)} ${n1(bot + 6)} ${n1(cx - tw / 2)} ${n1(bot)}Z" fill="${col}" stroke="${C.ink}" stroke-opacity=".35" stroke-width="1"/>`;
    if (!dark) s += `<path d="M${n1(cx)} ${n1(top)}L${n1(cx + tw * 0.34)} ${n1(top + (bot - top) * 0.62)}Q${n1(cx + tw * 0.15)} ${n1(top + (bot - top) * 0.52)} ${n1(cx)} ${n1(top + (bot - top) * 0.66)}Q${n1(cx - tw * 0.15)} ${n1(top + (bot - top) * 0.5)} ${n1(cx - tw * 0.34)} ${n1(top + (bot - top) * 0.62)}Z" fill="${C.snow}" opacity=".92"/>`;
  }
  if (!dark && rng() < 2) s += `<path d="${starPath(cx, base - h * 0.98, 5, 2.2)}" fill="${C.gold}"/>`;
  return s;
}

function lamppost(x, base, glowId) {
  return `<ellipse cx="${x}" cy="${base - 2}" rx="30" ry="5" fill="${C.gold}" opacity=".16"/>` +
    `<path d="M${x} ${base}V${base - 100}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 8} ${base}H${x + 8}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${base - 112}" r="42" fill="url(#${glowId})" class="dn-glow"/>` +
    `<path d="M${x - 9} ${base - 100}H${x + 9}L${x + 12} ${base - 124}H${x - 12}Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M${x - 15} ${base - 124}L${x} ${base - 136}L${x + 15} ${base - 124}Z" fill="${C.ink}"/><path d="M${x - 14} ${base - 127}Q${x} ${base - 141} ${x + 14} ${base - 127}Z" fill="${C.snow}"/>`;
}

function postOffice(cx, base, k, glowId, withSmoke = true) {
  const rng = mulberry(77);
  let s = `<g transform="translate(${cx} ${base}) scale(${k})">`;
  // chimney (behind roof)
  s += `<rect x="58" y="-242" width="28" height="86" fill="${C.berry}" stroke="${C.ink}" stroke-opacity=".5" stroke-width="2"/><path d="M58 -222H86M58 -204H86M58 -186H86M72 -242V-222M66 -222V-204M80 -204V-186" stroke="${C.ink}" stroke-opacity=".3" stroke-width="1.5"/>` +
    `<path d="M54 -242Q72 -254 90 -242V-236H54Z" fill="${C.snow}"/>`;
  if (withSmoke) for (let i = 0; i < 4; i++) s += `<circle class="dn-smoke" cx="${72 + i * 6}" cy="${-258 - i * 24}" r="${8 + i * 3}" fill="${C.snow}" opacity="${n1(0.34 - i * 0.07)}"/>`;
  // walls
  s += `<rect x="-115" y="-162" width="230" height="162" fill="${C.desk}" stroke="${C.ink}" stroke-width="2.5"/>`;
  let planks = "";
  for (let y = -146; y < 0; y += 15) planks += `M-115 ${y}H115`;
  s += `<path d="${planks}" stroke="${C.ink}" stroke-opacity=".28" stroke-width="1.3"/><path d="M-115 -162H115V-150H-115Z" fill="${C.kraftDark}" opacity=".5"/>`;
  s += `<path d="M-115 -162L0 -252L115 -162Z" fill="${C.desk}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  // round attic window
  s += `<circle cx="0" cy="-195" r="16" fill="${C.gold}" stroke="${C.kraftDark}" stroke-width="4"/><path d="M-16 -195H16M0 -211V-179" stroke="${C.kraftDark}" stroke-width="2.5"/><circle cx="0" cy="-195" r="30" fill="url(#${glowId})" class="dn-glow"/>`;
  // roof slopes
  s += `<path d="M-134 -146L0 -264L134 -146" fill="none" stroke="${C.kraftDark}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M-134 -146L0 -264L134 -146" fill="none" stroke="${C.ink}" stroke-opacity=".4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 8)"/>`;
  s += `<path d="M-136 -152L0 -272L136 -152" fill="none" stroke="${C.snow}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 0; i <= 10; i++) {
    const f = i / 10, rr = 3 + rng() * 3;
    s += `<circle cx="${n1(-132 + 132 * f + 2)}" cy="${n1(-148 - 116 * f + 8)}" r="${n1(rr)}" fill="${C.snow}"/><circle cx="${n1(132 - 132 * f - 2)}" cy="${n1(-148 - 116 * f + 8)}" r="${n1(rr)}" fill="${C.snow}"/>`;
  }
  // string lights along both eaves
  const cols = [C.berry, C.gold, C.aurora, C.paper];
  for (let i = 0; i <= 12; i++) {
    const f = i / 12, c = cols[i % 4];
    for (const sx of [-1, 1]) {
      const x = sx * (130 - 128 * f), y = -140 - 108 * f + Math.sin(i * 2) * 1.2 + 10;
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="7" fill="${c}" opacity=".22" class="${i % 2 ? "dn-twinkle" : "dn-twinkle2"}"/><circle cx="${n1(x)}" cy="${n1(y)}" r="2.8" fill="${c}"/>`;
    }
  }
  // sign
  s += `<path d="M-56 -128H56" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/><path d="M-38 -128V-120M38 -128V-120" stroke="${C.ink}" stroke-width="2"/>` +
    `<rect x="-54" y="-121" width="108" height="27" rx="3" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.2"/><rect x="-50" y="-117" width="100" height="19" rx="2" fill="none" stroke="${C.berry}" stroke-width="1.2"/>` +
    txt("POST OFFICE", 0, -103.5, 13, FONT.type, C.ink, { anchor: "middle", weight: "bold", maxW: 92 }) +
    `<path d="M-54 -121Q0 -127 54 -121V-124Q0 -131 -54 -124Z" fill="${C.snow}"/>`;
  // lit windows
  for (const wx of [-96, 52]) {
    s += `<circle cx="${wx + 22}" cy="-60" r="44" fill="url(#${glowId})" class="dn-glow"/>` +
      `<rect x="${wx}" y="-92" width="44" height="58" fill="${C.gold}" stroke="${C.kraftDark}" stroke-width="5"/>` +
      `<path d="M${wx + 22} -92V-34M${wx} -63H${wx + 44}" stroke="${C.kraftDark}" stroke-width="3"/>` +
      `<path d="M${wx + 4} -88L${wx + 8} -70L${wx + 4} -66ZM${wx + 40} -88L${wx + 36} -70L${wx + 40} -66Z" fill="${C.berry}" opacity=".55"/>` +
      `<rect x="${wx - 5}" y="-34" width="54" height="7" rx="2" fill="${C.snow}"/>`;
  }
  // door with wreath
  s += `<ellipse cx="0" cy="3" rx="44" ry="8" fill="${C.snow}"/><path d="M-27 0V-60Q-27 -82 0 -82Q27 -82 27 -60V0Z" fill="${C.berry}" stroke="${C.ink}" stroke-width="2.5"/>` +
    `<path d="M-17 -6V-52M17 -6V-52" stroke="${C.ink}" stroke-opacity=".25" stroke-width="1.5"/><circle cx="17" cy="-34" r="2.6" fill="${C.gold}"/>` +
    `<circle cx="0" cy="-52" r="12" fill="none" stroke="${C.pine}" stroke-width="7"/><circle cx="-6" cy="-60" r="2" fill="${C.berry}" stroke="${C.snow}" stroke-width=".8"/><circle cx="7" cy="-44" r="2" fill="${C.gold}"/>` +
    `<path d="M0 -40L-6 -33M0 -40L6 -33" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<ellipse cx="-74" cy="6" rx="46" ry="9" fill="${C.gold}" opacity=".2"/><ellipse cx="74" cy="6" rx="46" ry="9" fill="${C.gold}" opacity=".2"/>`;
  return s + `</g>`;
}

function stars(rng, n, maxY, W = 390) {
  let a = "", b = "";
  for (let i = 0; i < n; i++) {
    const c = `<circle cx="${n1(rng() * W)}" cy="${n1(rng() * maxY)}" r="${n1(0.5 + rng() * 1.3)}" fill="${C.snow}" opacity="${n1(0.4 + rng() * 0.6)}"/>`;
    if (i % 5 === 0) b += c; else a += c;
  }
  return `<g>${a}</g><g class="dn-twinkle">${b}</g>`;
}

function glowGrad(id, color = C.gold, op = 0.55) {
  return `<radialGradient id="${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
}

/* ---------- title scene ---------- */

export function titleSceneSVG() {
  const rng = mulberry(2412);
  const sky = uid("ts"), gnd = uid("tg"), glow = uid("tw"), halo = uid("th"), au = uid("ta");
  let s = SVG_OPEN("0 0 390 844", `preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" aria-hidden="true"`);
  s += `<defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset=".62" stop-color="${C.night2}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>` +
    `<linearGradient id="${gnd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.snow}"/><stop offset=".5" stop-color="${C.snowShade}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>` +
    glowGrad(glow) + glowGrad(halo, C.paper, 0.4) +
    `<linearGradient id="${au}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.aurora}" stop-opacity="0"/><stop offset=".5" stop-color="${C.aurora}" stop-opacity=".16"/><stop offset="1" stop-color="${C.aurora}" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect width="390" height="844" fill="url(#${sky})"/>`;
  s += `<path d="M-10 200Q100 120 200 200T400 170V330Q300 270 200 330T-10 300Z" fill="url(#${au})"/>`;
  s += stars(rng, 80, 440);
  s += `<circle cx="334" cy="236" r="56" fill="url(#${halo})"/><circle cx="334" cy="236" r="24" fill="${C.paper}"/><circle cx="327" cy="230" r="4" fill="${C.paper2}"/><circle cx="341" cy="243" r="6" fill="${C.paper2}"/>`;
  // lower scene sits higher so the buttons rest on the snow, not on the building
  s += `<rect y="690" width="390" height="154" fill="${C.snow}"/><g transform="translate(0 -110)">`;
  // far hills + pines
  s += `<path d="M-10 540Q70 480 150 530T300 500T400 530V700H-10Z" fill="${C.night}" opacity=".9"/><path d="M-10 560Q90 520 190 560T400 545V700H-10Z" fill="${C.snowShade}" opacity=".6"/>`;
  for (let i = 0; i < 14; i++) s += fir(14 + i * 28 + rng() * 10, 566 + rng() * 14, 50 + rng() * 30, 26, rng, true);
  // ground
  s += `<path d="M-10 640Q80 622 170 646T390 636V844H-10Z" fill="url(#${gnd})"/>`;
  s += fir(26, 676, 210, 112, rng) + fir(370, 668, 150, 84, rng) + fir(72, 640, 96, 52, rng) + fir(330, 636, 82, 46, rng);
  s += postOffice(195, 662, 1, glow);
  s += lamppost(48, 700, glow);
  // post box
  s += `<g transform="translate(346 704)"><rect x="-16" y="-48" width="32" height="48" rx="12" fill="${C.berry}" stroke="${C.ink}" stroke-width="2.2"/><rect x="-12" y="-36" width="24" height="5" rx="2" fill="${C.ink}"/><path d="M-18 -44Q0 -62 18 -44Q0 -52 -18 -44Z" fill="${C.snow}"/><rect x="-6" y="-26" width="12" height="9" fill="${C.paper}" opacity=".85"/></g>`;
  // drifts + footprints
  s += `<path d="M-10 704Q60 690 140 706T270 698T400 708V844H-10Z" fill="${C.snow}" opacity=".95"/><path d="M-10 740Q100 724 200 744T400 736V844H-10Z" fill="${C.snowShade}" opacity=".5"/><rect y="843" width="390" height="220" fill="${C.snow}" opacity=".95"/><rect y="843" width="390" height="220" fill="${C.snowShade}" opacity=".5"/>`;
  for (let i = 0; i < 10; i++) {
    const y = 690 + i * 15, x = 195 + Math.sin(i * 0.7) * 12 + (i % 2 ? 7 : -7);
    s += `<ellipse cx="${n1(x)}" cy="${y}" rx="3.2" ry="5" fill="${C.snowShade}" opacity="${n1(0.9 - i * 0.05)}" transform="rotate(${i % 2 ? 12 : -12} ${n1(x)} ${y})"/>`;
  }
  for (let i = 0; i < 14; i++) s += `<circle class="dn-twinkle" cx="${n1(rng() * 390)}" cy="${n1(720 + rng() * 120)}" r="1.1" fill="${C.snow}" opacity=".9"/>`;
  s += `</g>`;
  return s + `</svg>`;
}

/* ---------- ending scene ---------- */

function cottage(x, base, w, h, rng, glowId) {
  const lit = rng() < 0.85;
  let s = `<g transform="translate(${x} ${base})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${[C.desk, C.kraftDark, C.night2][Math.floor(rng() * 3)]}" stroke="${C.ink}" stroke-opacity=".6" stroke-width="1.5"/>` +
    `<path d="M${-w / 2 - 5} ${-h + 2}L0 ${-h - w * 0.4}L${w / 2 + 5} ${-h + 2}Z" fill="${C.night}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M${-w / 2 - 6} ${-h + 1}Q0 ${-h - w * 0.4 - 7} ${w / 2 + 6} ${-h + 1}L${w / 2 + 3} ${-h - 4}L0 ${-h - w * 0.4 - 4}L${-w / 2 - 3} ${-h - 4}Z" fill="${C.snow}"/>`;
  if (lit) s += `<circle cx="0" cy="${-h * 0.5}" r="${w * 0.6}" fill="url(#${glowId})" opacity=".8"/><rect x="${-w * 0.2}" y="${-h * 0.7}" width="${w * 0.4}" height="${h * 0.4}" fill="${C.gold}" stroke="${C.ink}" stroke-opacity=".5"/>`;
  s += `<rect x="${w * 0.22}" y="${-h - w * 0.36}" width="6" height="12" fill="${C.berry}"/><circle class="dn-smoke" cx="${w * 0.22 + 3}" cy="${-h - w * 0.36 - 10}" r="5" fill="${C.snow}" opacity=".25"/>`;
  return s + `</g>`;
}

export function endingSceneSVG() {
  const rng = mulberry(1225);
  const sky = uid("es"), gnd = uid("eg"), glow = uid("ew"), halo = uid("eh"), beam = uid("eb"), au = uid("ea");
  let s = SVG_OPEN("0 0 390 844", `preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" aria-hidden="true"`);
  s += `<defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset=".7" stop-color="${C.night2}"/><stop offset="1" stop-color="${C.frost}"/></linearGradient>` +
    `<linearGradient id="${gnd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.snow}"/><stop offset=".6" stop-color="${C.snowShade}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>` +
    glowGrad(glow) + glowGrad(halo, C.paper, 0.45) +
    `<linearGradient id="${beam}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${C.gold}" stop-opacity=".35"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${au}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.aurora}" stop-opacity="0"/><stop offset=".5" stop-color="${C.aurora}" stop-opacity=".2"/><stop offset="1" stop-color="${C.aurora}" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect width="390" height="844" fill="url(#${sky})"/>`;
  s += `<path d="M-10 150Q90 60 200 140T400 100V300Q300 220 200 290T-10 260Z" fill="url(#${au})"/>`;
  s += stars(rng, 90, 420);
  // moon with the sleigh crossing it
  s += `<circle cx="262" cy="170" r="84" fill="url(#${halo})"/><circle cx="262" cy="170" r="42" fill="${C.paper}"/><circle cx="248" cy="158" r="7" fill="${C.paper2}"/><circle cx="276" cy="184" r="9" fill="${C.paper2}"/>`;
  s += `<g transform="translate(244 166) rotate(-8)" fill="${C.night}" stroke="${C.night}" stroke-width="1.5" stroke-linejoin="round">` +
    `<path d="M-6 6Q-6 -4 4 -6H34Q40 -6 40 0Q40 6 32 6Z"/><path d="M-10 12Q-14 12 -12 6M-10 12H38Q44 12 44 4" fill="none" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="M-2 -6Q-2 -14 6 -14H12Q14 -8 10 -6Z"/>` +
    `<path d="M-8 4L-30 2" fill="none" stroke-width="1.2"/><g transform="translate(-34 -2)"><ellipse cx="0" cy="2" rx="9" ry="4.4"/><path d="M-8 2L-12 -4M8 2L12 -3M-5 6L-7 12M5 6L7 12" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="-11" cy="-4" r="3"/><path d="M-12 -7L-15 -12M-12 -7L-9 -12" fill="none" stroke-width="1.2"/></g>` +
    `<g transform="translate(-58 -6)"><ellipse cx="0" cy="2" rx="9" ry="4.4"/><path d="M-8 2L-12 -4M8 2L12 -3M-5 6L-7 12M5 6L7 12" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="-11" cy="-4" r="3"/><path d="M-12 -7L-15 -12M-12 -7L-9 -12" fill="none" stroke-width="1.2"/><circle cx="-14" cy="-4" r="1.2" fill="${C.berry}" stroke="none"/></g></g>`;
  for (let i = 0; i < 12; i++) s += `<circle class="dn-twinkle" cx="${n1(190 - i * 15 + rng() * 5)}" cy="${n1(176 + i * 4.6 + rng() * 6)}" r="${n1(2.4 - i * 0.14)}" fill="${C.gold}" opacity="${n1(0.9 - i * 0.06)}"/>`;
  // lighthouse beam + lighthouse on the far headland
  s += `<path d="M350 468L-20 400L-20 520Z" fill="url(#${beam})" class="dn-glow"/>`;
  s += `<path d="M250 640Q300 560 360 540Q390 540 400 560V660H250Z" fill="${C.night}"/><path d="M262 640Q310 574 366 556Q390 556 400 572V650Z" fill="${C.snowShade}" opacity=".5"/>`;
  s += `<g transform="translate(350 548)"><path d="M-9 0L-6 -70H6L9 0Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/><path d="M-8 -16L8 -22L7 -34L-7 -28ZM-6.5 -46L6.5 -52L6 -62L-6 -57Z" fill="${C.berry}"/><rect x="-10" y="-74" width="20" height="5" fill="${C.ink}"/><rect x="-5" y="-86" width="10" height="12" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.2"/><path d="M-8 -86L0 -96L8 -86Z" fill="${C.berry}" stroke="${C.ink}" stroke-width="1.2"/><circle cx="0" cy="-80" r="26" fill="url(#${glow})" class="dn-glow"/></g>`;
  // town sits higher so the buttons rest on the snow
  s += `<rect y="700" width="390" height="144" fill="${C.snow}"/><g transform="translate(0 -56)">`;
  // hills with pines, town row
  s += `<path d="M-10 600Q80 560 170 598T330 590T400 604V740H-10Z" fill="${C.night}" opacity=".9"/>`;
  for (let i = 0; i < 9; i++) s += fir(10 + i * 40 + rng() * 14, 618 + rng() * 8, 40 + rng() * 26, 22, rng, true);
  s += `<path d="M-10 676Q100 656 200 678T400 668V844H-10Z" fill="url(#${gnd})"/>`;
  [[28, 700, 34, 30], [84, 692, 38, 36], [316, 696, 36, 32], [264, 690, 30, 28]].forEach(([x, b, w, h]) => { s += cottage(x, b, w, h, rng, glow); });
  s += fir(120, 700, 70, 40, rng) + fir(346, 702, 64, 36, rng);
  s += postOffice(195, 706, 0.56, glow);
  // lantern lane winding up towards the lighthouse
  for (let i = 0; i < 9; i++) {
    const f = i / 8, x = 250 + f * 100 + Math.sin(f * 5) * 6, y = 700 - f * 142 - (f * f) * 10;
    s += `<circle class="${i % 2 ? "dn-twinkle" : "dn-twinkle2"}" cx="${n1(x)}" cy="${n1(y)}" r="9" fill="${C.gold}" opacity=".3"/><circle cx="${n1(x)}" cy="${n1(y)}" r="2.6" fill="${C.gold}"/>`;
  }
  s += `<path d="M-10 740Q110 722 210 744T400 732V844H-10Z" fill="${C.snow}"/><path d="M-10 790Q120 772 220 792T400 784V844H-10Z" fill="${C.snowShade}" opacity=".6"/>`;
  for (let i = 0; i < 16; i++) s += `<circle class="dn-twinkle" cx="${n1(rng() * 390)}" cy="${n1(750 + rng() * 90)}" r="1.1" fill="${C.snow}"/>`;
  s += `<rect y="843" width="390" height="120" fill="${C.snow}"/></g>`;
  return s + `</svg>`;
}

/* ---------- app icon (self-contained, 1024x1024, opaque, square corners) ---------- */

export function iconSVG() {
  const rng = mulberry(1024);
  const bg = uid("ib"), warm = uid("iw"), snowG = uid("is");
  let s = SVG_OPEN("0 0 1024 1024", `width="1024" height="1024"`);
  s += `<defs><linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>` +
    `<radialGradient id="${warm}" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${C.gold}" stop-opacity=".6"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${snowG}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.snow}"/><stop offset="1" stop-color="${C.snowShade}"/></linearGradient></defs>`;
  s += `<rect width="1024" height="1024" fill="url(#${bg})"/>`;
  for (let i = 0; i < 46; i++) s += `<circle cx="${n1(rng() * 1024)}" cy="${n1(rng() * 560)}" r="${n1(2 + rng() * 4)}" fill="${C.snow}" opacity="${n1(0.35 + rng() * 0.6)}"/>`;
  s += `<path d="${starPath(150, 150, 50, 20)}" fill="${C.gold}"/><path d="${starPath(880, 270, 30, 12)}" fill="${C.paper}" opacity=".9"/>`;
  s += `<circle cx="512" cy="560" r="480" fill="url(#${warm})"/>`;
  // envelope, back view with wax seal
  s += `<g transform="rotate(-5 512 560)">`;
  s += `<rect x="212" y="372" width="620" height="400" rx="26" fill="${C.ink}" opacity=".35" transform="translate(10 22)"/>`;
  s += `<rect x="190" y="350" width="644" height="410" rx="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="10"/>`;
  s += `<path d="M200 760L462 520M824 760L562 520" stroke="${C.kraftDark}" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M196 360Q512 360 828 360L512 600Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<path d="M200 362H824" stroke="${C.snow}" stroke-width="12" stroke-linecap="round" opacity=".6"/>`;
  // seal
  const seal = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = 92 + (rng() - 0.5) * 12; seal.push([512 + Math.cos(a) * r, 596 + Math.sin(a) * r]); }
  s += `<path d="${smoothClosed(seal)}" fill="${C.berry}" stroke="${C.ink}" stroke-width="9"/><circle cx="512" cy="596" r="62" fill="none" stroke="${C.ink}" stroke-opacity=".3" stroke-width="8"/>`;
  s += `<path d="${starPath(512, 596, 52, 22)}" fill="${C.gold}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M446 540Q462 518 496 510" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="10" stroke-linecap="round"/>`;
  // snow along the top edge
  s += `<path d="M186 352Q210 318 250 340Q290 306 340 338Q392 314 440 342Q500 312 560 340Q620 308 680 340Q740 316 790 342Q824 326 840 354V366H186Z" fill="url(#${snowG})" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `</g>`;
  // snowy ground
  s += `<path d="M0 860Q160 800 340 850T700 840T1024 830V1024H0Z" fill="url(#${snowG})"/><path d="M0 930Q200 890 420 930T1024 910V1024H0Z" fill="${C.snowShade}" opacity=".7"/>`;
  for (let i = 0; i < 18; i++) s += `<circle cx="${n1(rng() * 1024)}" cy="${n1(rng() * 1024)}" r="${n1(3 + rng() * 5)}" fill="${C.snow}" opacity=".9"/>`;
  return s + `</svg>`;
}
