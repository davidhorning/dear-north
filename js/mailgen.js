// Deterministic mail generation. Pure (no DOM). buildDayQueue(dayDef, content, rng) -> MailItem[]
import { pick, shuffle } from "./rng.js";

const DEF_STREETS = ["Bell Street", "Mill Row", "Kiln Lane", "Chapel Hill", "Orchard Way"];
const DEF_AWAY = ["Southhaven", "Marrow Bay", "Gullport", "Ashby Cross", "Fernley"];
const DEF_FIRST = ["Ada", "Bram", "Cora", "Dell", "Edith", "Finn", "Greta", "Hugo"];
const DEF_LAST = ["Fern", "Holm", "Baker", "Wick", "Marsh", "Lund", "Pike", "Thorn"];
const MOTIFS = ["fox", "tree", "star"];

export function makeSantaItem(letter, pools, id, seed = 1) {
  const lines = letter && letter.envelopeTo && letter.envelopeTo.length ? letter.envelopeTo.slice(0, 3) : ["To Santa", "North Pole"];
  return {
    id, kind: "santa",
    to: { name: lines[0] || "", street: lines[1] || "", town: lines[2] || "" }, lines, envelopeTo: lines.slice(),
    from: { name: (letter && letter.child) || "", town: (pools && pools.townName) || "Pinewick" },
    stamps: [], weightKg: null, postmarked: false, snow: 0,
    santaId: letter ? letter.id : null, replyId: null, seed,
  };
}

export function buildDayQueue(dayDef, content, rng) {
  const day = dayDef.day;
  const P = (content && content.POOLS) || {};
  const S = (content && content.STRINGS) || {};
  const letters = (content && content.SANTA_LETTERS) || [];
  const town = P.townName || "Pinewick";
  const closed = P.closedStreet || "Lighthouse Lane";
  const streets = (P.streets && P.streets.length ? P.streets : DEF_STREETS).filter((s) => s !== closed);
  const awayTowns = (P.awayTowns && P.awayTowns.length ? P.awayTowns : DEF_AWAY).filter((t) => t !== town);
  const firsts = P.firstNames && P.firstNames.length ? P.firstNames : DEF_FIRST;
  const lasts = P.surnames && P.surnames.length ? P.surnames : DEF_LAST;
  const pools = { townName: town, closedStreet: closed };

  const tdef = dayDef.traps || {};
  const active = { noStamp: day >= 3, underpaid: day >= 5, owl: day >= 6, lighthouse: day >= 7 };
  const traps = {};
  for (const k of Object.keys(active)) traps[k] = active[k] ? (tdef[k] | 0) : 0;
  const santaIds = dayDef.santa || [];
  const replyIds = dayDef.replies || [];
  const trapTotal = traps.noStamp + traps.underpaid + traps.owl + traps.lighthouse;
  const ordinaryCount = Math.max(0, (dayDef.count | 0) - santaIds.length - replyIds.length - trapTotal);

  const mix = dayDef.mix && Object.keys(dayDef.mix).length ? dayDef.mix : { letter: 1 };
  const kinds = Object.keys(mix).filter((k) => mix[k] > 0 && ["letter", "postcard", "parcel"].includes(k));
  const totalW = kinds.reduce((a, k) => a + mix[k], 0) || 1;
  const pickKind = (allowParcel = true) => {
    const ks = allowParcel ? kinds : kinds.filter((k) => k !== "parcel");
    if (!ks.length) return "letter";
    const tw = ks.reduce((a, k) => a + mix[k], 0);
    let r = rng() * tw;
    for (const k of ks) { r -= mix[k]; if (r <= 0) return k; }
    return ks[ks.length - 1];
  };
  const name = () => pick(rng, firsts) + " " + pick(rng, lasts);
  const base = (kind, away) => ({
    id: "", kind,
    to: { name: name(), street: pick(rng, streets), town: away ? pick(rng, awayTowns) : town },
    from: { name: name(), town: rng() < 0.5 ? pick(rng, awayTowns) : town },
    stamps: [{ motif: pick(rng, MOTIFS), value: 1 }],
    weightKg: null, postmarked: false, snow: 0, santaId: null, replyId: null, seed: rng.int(1e9),
  });
  const wantAway = () => day >= 2 && rng() < 0.5;
  const light = () => pick(rng, [0.3, 0.4, 0.6, 0.8, 0.9]);
  const heavy = () => pick(rng, [1.2, 1.4, 1.8, 2.2]);
  const items = [];
  const trapSet = new Set();

  for (let i = 0; i < ordinaryCount; i++) {
    const kind = pickKind();
    const it = base(kind, wantAway());
    if (kind === "parcel") {
      if (day >= 5 && rng() < 0.5) { it.weightKg = heavy(); it.stamps.push({ motif: pick(rng, MOTIFS), value: 1 }); }
      else it.weightKg = light();
    }
    items.push(it);
  }
  const addTrap = (it) => { items.push(it); trapSet.add(it); };
  for (let i = 0; i < traps.noStamp; i++) {
    const kind = pickKind(); const it = base(kind, wantAway());
    it.stamps = []; if (kind === "parcel") it.weightKg = light();
    addTrap(it);
  }
  for (let i = 0; i < traps.underpaid; i++) {
    const it = base("parcel", wantAway()); it.weightKg = heavy(); addTrap(it);
  }
  for (let i = 0; i < traps.owl; i++) {
    const it = base(pickKind(false), wantAway()); it.stamps = [{ motif: "owl", value: 1 }]; addTrap(it);
  }
  for (let i = 0; i < traps.lighthouse; i++) {
    const it = base(pickKind(false), false); it.to.street = closed; addTrap(it);
  }
  for (const id of replyIds) {
    const r = (S.replies && S.replies[id]) || {};
    const it = base("letter", false);
    it.kind = "reply"; it.replyId = id;
    it.to = { name: r.to || name(), street: r.street || pick(rng, streets), town };
    it.from = { name: "The North", town: "North" };
    it.stamps = [{ motif: "star", value: 1 }]; it.postmarked = true;
    if (r.label) it.label = r.label;
    items.push(it);
  }
  for (const id of santaIds) {
    const letter = letters.find((l) => l.id === id) || { id, child: "A child", envelopeTo: ["To Santa", "North Pole"] };
    items.push(makeSantaItem(letter, pools, "", rng.int(1e9)));
  }
  // snow (day 10+): ordinary non-trap items first, then traps; never Santa letters or replies
  const snowy = day >= 10 ? (dayDef.snowy | 0) : 0;
  if (snowy > 0) {
    const ord = items.filter((it) => it.kind !== "santa" && it.kind !== "reply");
    const cand = shuffle(rng, ord.filter((it) => !trapSet.has(it))).concat(shuffle(rng, ord.filter((it) => trapSet.has(it))));
    cand.slice(0, snowy).forEach((it) => { it.snow = 1 + rng.int(2); });
  }
  let out = shuffle(rng, items);
  if (day === 1) {
    const iTown = out.findIndex((it) => it.kind !== "santa");
    if (iTown >= 0) { const [t] = out.splice(iTown, 1); t.kind = "letter"; t.weightKg = null; out.unshift(t); }
    const iSanta = out.findIndex((it, i) => i > 0 && it.kind === "santa");
    if (iSanta > 1) { const [s] = out.splice(iSanta, 1); out.splice(1, 0, s); }
  }
  out.forEach((it, i) => { it.id = "d" + day + "-" + String(i + 1).padStart(2, "0"); });
  return out;
}
