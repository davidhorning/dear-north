// Plain stand-in for art/index.js. Every export exists; shapes are crude.
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fill = (v, d) => `fill:var(${v},${d})`;
const svg = (vb, inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${inner}</svg>`;
const txt = (x, y, s, size = 16, st = "") => `<text x="${x}" y="${y}" font-size="${size}" style="font-family:'American Typewriter','Courier New',monospace;fill:#2B2A33;${st}">${esc(s)}</text>`;

export function stampSVG(motif, { value = 1, retired = motif === "owl" } = {}) {
  const c = { fox: "#C9732F", tree: "#3E6B4F", star: "#D9A441", owl: "#8A6A4A" }[motif] || "#B23A3A";
  return svg("0 0 56 64", `<rect x="2" y="2" width="52" height="60" style="fill:#F6EFE0;stroke:#2B2A33;stroke-width:2"/><rect x="9" y="9" width="38" height="38" style="fill:${c};${retired ? "opacity:.6" : ""}"/>${txt(24, 58, value, 14)}${txt(18, 34, motif[0].toUpperCase(), 18, "fill:#fff")}`);
}
export function postmarkSVG({ town = "Pinewick", date = "17 DEC", rotate = 0 } = {}) {
  return svg("0 0 80 80", `<g transform="rotate(${rotate} 40 40)" style="fill:none;stroke:#3D5A80;stroke-width:2;opacity:.8"><circle cx="40" cy="40" r="36"/><circle cx="40" cy="40" r="26"/></g>${txt(18, 44, town.slice(0, 8), 10, "fill:#3D5A80")}`);
}
export function waxSealSVG({ filled = true } = {}) {
  return svg("0 0 40 40", `<circle cx="20" cy="20" r="16" style="${filled ? "fill:#B23A3A;stroke:#7a2424" : "fill:none;stroke:#8A6A4A;stroke-dasharray:4 3"};stroke-width:2"/>`);
}
function stampsIn(item, x, y) {
  return (item.stamps || []).map((s, i) => `<rect x="${x - i * 30}" y="${y}" width="26" height="30" style="fill:${s.motif === "owl" ? "#8A6A4A" : "#D9A441"};stroke:#2B2A33"/>`).join("");
}
export function envelopeSVG(item, opts = {}) {
  const pm = opts.showPostmark !== undefined ? opts.showPostmark : item.postmarked;
  const hand = item.kind === "santa";
  const lines = hand && item.lines ? item.lines : [item.to && item.to.name, item.to && item.to.street, item.to && item.to.town];
  const bg = item.kind === "reply" ? "#F3E2B0" : item.kind === "postcard" ? "#EDE2CA" : hand ? "#FBE9E0" : "#F6EFE0";
  const f = hand ? "font-family:'Bradley Hand','Noteworthy',cursive;" : "";
  return svg("0 0 300 190", `<rect x="3" y="3" width="294" height="184" rx="8" style="fill:${bg};stroke:#2B2A33;stroke-width:2"/>
    ${lines.filter(Boolean).map((l, i) => txt(30, 90 + i * 26, l, 20, f)).join("")}
    ${item.kind === "reply" ? txt(30, 40, "From the North", 14) : ""}${stampsIn(item, 266, 14)}
    ${pm ? `<g style="fill:none;stroke:#3D5A80;stroke-width:3;opacity:.8"><circle cx="220" cy="70" r="26"/><circle cx="220" cy="70" r="18"/></g>` : ""}`);
}
export function parcelSVG(item) {
  return svg("0 0 300 190", `<rect x="3" y="3" width="294" height="184" rx="6" style="fill:#C9A27A;stroke:#8A6A4A;stroke-width:3"/>
    <path d="M150 3V187M3 95H297" style="stroke:#8A6A4A;stroke-width:3"/><rect x="20" y="20" width="90" height="34" style="fill:#F6EFE0;stroke:#2B2A33"/>${txt(26, 43, (item.weightKg || 0) + " kg", 18)}
    ${txt(170, 130, (item.to && item.to.name) || "", 16)}${txt(170, 152, (item.to && item.to.street) || "", 14)}${stampsIn(item, 266, 14)}
    ${item.postmarked ? `<g style="fill:none;stroke:#3D5A80;stroke-width:3"><circle cx="200" cy="60" r="24"/></g>` : ""}`);
}
export function letterPaperSVG(letter) {
  const rule = letter && letter.paper === "lined" ? Array.from({ length: 14 }, (_, i) => `<path d="M0 ${60 + i * 34}H300" style="stroke:#9db4cf;stroke-width:1"/>`).join("") : "";
  return svg("0 0 300 520", `<rect width="300" height="520" style="fill:#FBF6E9"/>${rule}`, 'preserveAspectRatio="none"');
}
export function sackSVG(binId, { label } = {}) {
  const c = { north: "#B23A3A", town: "#3E6B4F", away: "#3D5A80", return: "#8A6A4A" }[binId] || "#888";
  return svg("0 0 100 140", `<path d="M20 30 Q50 10 80 30 L92 130 Q50 140 8 130Z" style="fill:${c};stroke:#2B2A33;stroke-width:3"/>${`<text x="50" y="86" text-anchor="middle" font-size="15" style="fill:#fff;font-family:Georgia,serif;font-weight:700">${esc(label || binId)}</text>`}`);
}
export function noticeBoardSVG() { return svg("0 0 240 90", `<rect x="3" y="3" width="234" height="84" rx="6" style="fill:#EDE2CA;stroke:#8A6A4A;stroke-width:3"/>`, 'preserveAspectRatio="none"'); }
export function deskBackgroundSVG() { return svg("0 0 390 844", `<rect width="390" height="844" style="fill:#6B4A35"/><rect width="390" height="70" style="fill:#2E4057"/>`, 'preserveAspectRatio="none"'); }
export function titleSceneSVG() { return svg("0 0 390 844", `<rect width="390" height="844" style="fill:#1E2A3A"/><rect x="110" y="400" width="170" height="120" style="fill:#8A6A4A"/><rect x="160" y="430" width="40" height="40" style="fill:#D9A441"/>`); }
export function endingSceneSVG() { return svg("0 0 390 844", `<rect width="390" height="844" style="fill:#1E2A3A"/><path d="M0 200Q190 120 390 200" style="fill:none;stroke:#7FD1B9;stroke-width:20;opacity:.5"/>`); }
export function iconSVG() { return svg("0 0 100 100", `<rect width="100" height="100" style="fill:#1E2A3A"/><rect x="20" y="30" width="60" height="40" style="fill:#F6EFE0"/>`); }
export function snowOverlaySVG(level = 1) { return svg("0 0 300 190", `<g style="fill:#fff;opacity:${level > 1 ? 0.95 : 0.6}"><ellipse cx="90" cy="95" rx="80" ry="40"/><ellipse cx="190" cy="110" rx="70" ry="45"/><ellipse cx="150" cy="60" rx="90" ry="30"/></g>`); }
export const DOODLES = ["star", "lamp", "tree", "dog", "sledge", "heart", "snowman", "house"];
export function doodleSVG(name) { return svg("0 0 40 40", `<circle cx="20" cy="20" r="12" style="fill:none;stroke:#2B2A33;stroke-width:2"/>`); }
export function filterDefsSVG() { return `<svg width="0" height="0"><defs></defs></svg>`; }

// Simple canvas snow. Returns { stop(), setAurora(bool) }.
export function startSnow(canvas, { density = 60, aurora = false } = {}) {
  const ctx = canvas.getContext("2d");
  let raf = 0, run = true, aur = aurora, t = 0;
  const flakes = Array.from({ length: density }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.9, p: Math.random() * 6 }));
  function frame() {
    if (!run) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    t += 0.016;
    if (aur) {
      ctx.globalAlpha = 0.18; ctx.strokeStyle = "#7FD1B9"; ctx.lineWidth = h * 0.05;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, h * (0.15 + i * 0.07)); ctx.bezierCurveTo(w * 0.3, h * (0.05 + Math.sin(t + i) * 0.05), w * 0.6, h * (0.3 + Math.cos(t * 0.8 + i) * 0.05), w, h * (0.12 + i * 0.07)); ctx.stroke(); }
    }
    ctx.globalAlpha = 0.85; ctx.fillStyle = "#FDFBF7";
    for (const f of flakes) {
      f.y += 0.0009 * f.z * 60 * 0.4; f.x += Math.sin(t + f.p) * 0.0005;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      ctx.beginPath(); ctx.arc(f.x * w, f.y * h, 1.2 + f.z * 1.4, 0, 6.3); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); } else if (run) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", onVis);
  raf = requestAnimationFrame(frame);
  return {
    stop() { run = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onVis); ctx.clearRect(0, 0, canvas.width, canvas.height); },
    setAurora(b) { aur = !!b; },
  };
}
