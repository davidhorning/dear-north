// The desk: sorting gameplay.
import { h, fitSvg, modal, sleep } from "../ui.js";
import { buildDayQueue } from "../mailgen.js";
import { mulberry32 } from "../rng.js";
import { checkDrop, expected, binsForDay, hintFor, noticeFor, activeRules, RULE_DAY, BIN_LABEL, GATE_TEXT } from "../rules.js";
import { enableDrag } from "../input.js";
import { sealsFor, completeDay, markSealed } from "../state.js";

const STAMP_ICON = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="4" width="20" height="26" rx="8" style="fill:var(--kraft-dark,#8A6A4A);stroke:var(--ink,#2B2A33);stroke-width:2.5"/><rect x="10" y="30" width="44" height="12" rx="3" style="fill:var(--berry,#B23A3A);stroke:var(--ink,#2B2A33);stroke-width:2.5"/><rect x="8" y="46" width="48" height="12" rx="3" style="fill:var(--frost-ink,#3D5A80);stroke:var(--ink,#2B2A33);stroke-width:2.5"/></svg>`;
const SLEIGH = `<svg viewBox="0 0 160 70" aria-hidden="true"><g style="fill:none;stroke:var(--gold,#D9A441);stroke-width:5;stroke-linecap:round"><path d="M10 60 Q40 62 52 48 L110 48 Q124 48 128 36"/><path d="M60 48 L66 28 L100 28 L104 48"/><path d="M128 36 L150 20"/><path d="M20 24 Q60 10 100 20" style="stroke:var(--aurora,#7FD1B9);opacity:.8"/></g></svg>`;

export function mount(ctx, arg) {
  const day = arg.day || 1;
  const def = ctx.dayDef(day);
  const { art, audio, state, pools, strings } = ctx;
  const H = strings.hints || {};
  const GATES = { postmark: H.gatePostmark || GATE_TEXT.postmark, snow: H.gateSnow || GATE_TEXT.snow };
  const binIds = binsForDay(day);
  const rng = mulberry32(ctx.seed != null ? ctx.seed : day * 1000);
  const queue = buildDayQueue(def, ctx.content, rng);
  const total = queue.length;
  let current = queue[0] || null;
  let curEl = null, smudges = 0, sorted = 0, dead = false, finishing = null, finaleBusy = false;
  const readToday = new Set();
  let dragging = false, coachShown = false;
  const taught = ctx.taught || (ctx.taught = { stamp: false, brush: false });
  const t0 = performance.now();

  const el = h("section", { class: "screen desk", "data-screen": "desk", "data-day": day });
  el.append(h("div", { class: "bg", "aria-hidden": "true", html: fitSvg(art.deskBackgroundSVG(), "xMidYMid slice") }));

  // top bar
  const pipsEl = h("div", { class: "pips", "aria-label": "Items left" });
  const warmthEl = h("div", { class: "warmth", title: "Warmth" });
  const menuBtn = h("button", { class: "icon-btn menu-btn", type: "button", "aria-label": "Menu", "data-action": "menu", onClick: openMenu }, "≡");
  const topbar = h("div", { class: "topbar" }, h("div", { class: "date" }, def.date || "Day " + day), pipsEl, warmthEl, menuBtn);

  // notice board + stack
  const newest = (def.newRules && def.newRules.find((r) => RULE_DAY[r])) || activeRules(day).filter((r) => r !== "R5_postmark" || day >= 4).pop();
  const noticeBtn = h("button", { class: "notice", type: "button", "data-action": "rules", onClick: showRules },
    h("div", { class: "notice-bg", "aria-hidden": "true", html: fitSvg(art.noticeBoardSVG(), "none") }),
    h("div", { class: "notice-text" }, noticeFor(newest, strings)));
  const stackEl = h("div", { class: "stack", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("b", {}));
  const upper = h("div", { class: "upper" }, noticeBtn, stackEl);

  // blotter
  const slot = h("div", { class: "slot-area" });
  const blotter = h("div", { class: "blotter" + (day >= 4 ? " has-stamp" : "") }, slot);
  let stampBtn = null;
  if (day >= 4) {
    stampBtn = h("button", { class: "stamp-btn", type: "button", "data-action": "postmark", "aria-label": "Postmark", html: STAMP_ICON, onClick: () => { doPostmark(); } });
    blotter.append(stampBtn);
  }

  // sacks
  const sacks = {};
  const sacksEl = h("div", { class: "sacks" });
  for (const id of binIds) {
    const s = h("div", { class: "sack", "data-bin": id, html: art.sackSVG(id, { label: BIN_LABEL[id] }) });
    sacks[id] = s; sacksEl.append(s);
  }
  const hintEl = h("div", { class: "hint", role: "status" });
  el.append(topbar, upper, blotter, sacksEl, hintEl);

  // ---------- helpers ----------
  let hintTimer = 0;
  function showHint(text) {
    hintEl.textContent = text;
    hintEl.classList.remove("coach");
    hintEl.classList.add("show");
    coachShown = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { hintEl.classList.remove("show"); updateCoach(); }, ctx.params.fast ? 900 : 2600);
  }
  // First-time teaching: a sticky note plus a glowing target, only where a new player needs it.
  function coachFor(item) {
    if (!item || dead) return null;
    const e = expected(item, day, pools);
    if (day === 1 && sorted < 3) {
      if (item.kind === "santa") return { text: "A letter to Santa! Tap it to read, then drag it Up North.", bin: "north" };
      return { text: "Addressed to Pinewick? Drag it onto the Pinewick sack.", bin: e };
    }
    if (e === "gate:postmark" && !taught.stamp) return { text: "Tap the stamp to postmark it, then sort it.", stamp: true };
    if (e === "gate:snow" && !taught.brush) return { text: "Snowy! Tap the letter to brush the snow off.", item: true };
    return null;
  }
  function updateCoach() {
    for (const k in sacks) sacks[k].classList.remove("coach");
    if (stampBtn) stampBtn.classList.remove("coach");
    if (curEl) curEl.classList.remove("coach");
    const c = dragging || ctx.reader.isOpen() ? null : coachFor(current);
    if (!c) { if (coachShown) { hintEl.classList.remove("show", "coach"); coachShown = false; } return; }
    if (!coachShown && hintEl.classList.contains("show")) return; // a real hint is on screen; it will call back
    coachShown = true;
    hintEl.textContent = c.text;
    hintEl.classList.add("show", "coach");
    if (c.bin && sacks[c.bin]) sacks[c.bin].classList.add("coach");
    if (c.stamp && stampBtn) stampBtn.classList.add("coach");
    if (c.item && curEl) curEl.classList.add("coach");
  }
  function pulse(node, cls, ms = 450) {
    if (!node) return;
    node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), ms);
  }
  function updateHud() {
    const left = queue.length;
    pipsEl.innerHTML = "";
    for (let i = 0; i < total; i++) pipsEl.append(h("span", { class: "pip" + (i >= total - left ? " left" : "") }));
    warmthEl.textContent = "♥ " + sorted;
    stackEl.querySelector("b").textContent = left > 1 ? String(left - 1) : "";
    stackEl.classList.toggle("empty", left <= 1);
  }
  function renderInner(node, item) {
    node.innerHTML = item.kind === "parcel" ? art.parcelSVG(item) : art.envelopeSVG(item, { showPostmark: item.postmarked });
    if (item.snow > 0) node.append(h("div", { class: "snow-ov", html: art.snowOverlaySVG(item.snow) }));
    if (item.kind === "santa" && state.lettersRead.includes(item.santaId)) node.append(h("div", { class: "read-tick" }, "✓ read"));
  }
  function springBack(node) {
    if (!node) return;
    node.style.transition = `transform ${ctx.dur(300)}ms cubic-bezier(.2,1.3,.4,1)`;
    node.style.transform = "";
    node._pos = null;
    node.classList.remove("dragging");
  }
  function flyInto(node, sack) {
    if (!node) return;
    const a = node.getBoundingClientRect(), b = sack.getBoundingClientRect();
    const p = node._pos || { x: 0, y: 0 };
    const x = p.x + (b.left + b.width / 2) - (a.left + a.width / 2);
    const y = p.y + (b.top + b.height * 0.4) - (a.top + a.height / 2);
    const d = ctx.dur(240);
    node.style.pointerEvents = "none";
    node.removeAttribute("data-item-id");
    node.style.transition = `transform ${d}ms ease-in, opacity ${d}ms ease-in`;
    node.style.transform = `translate(${x}px,${y}px) scale(.25) rotate(10deg)`;
    node.style.opacity = "0";
    setTimeout(() => node.remove(), d + 30);
  }

  function present() {
    if (!current) { curEl = null; return; }
    const item = current;
    const node = h("div", { class: `item kind-${item.kind} enter`, "data-item-id": item.id, "data-kind": item.kind });
    renderInner(node, item);
    slot.append(node);
    curEl = node;
    audio.play("paper");
    enableDrag(node, {
      getBins: () => Object.keys(sacks).map((id) => ({ id, el: sacks[id] })),
      canDrag: () => !(current && current.snow > 0),
      onLift: () => { dragging = true; updateCoach(); },
      onBlocked: () => { pulse(node, "wiggle", 500); showHint(GATES.snow); },
      onHover: (id) => { for (const k in sacks) sacks[k].classList.toggle("hover", k === id); },
      onTap: () => {
        if (item !== current) return;
        if (item.snow > 0) doBrush();
        else if (item.kind === "santa") openLetter();
      },
      onDrop: (binId) => {
        dragging = false;
        if (item !== current) return;
        if (!binId) { springBack(node); updateCoach(); return; }
        const r = trySort(binId);
        if (!r.ok) springBack(node);
      },
    });
  }

  // ---------- actions ----------
  function ruleHint(ruleId) {
    const n = ctx.hintCounts[ruleId] || 0;
    ctx.hintCounts[ruleId] = n + 1;
    return hintFor(ruleId, strings, n);
  }
  function trySort(binId) {
    if (dead || !current) return { ok: false, reason: "no-item" };
    if (!sacks[binId]) return { ok: false, reason: "no-such-bin" };
    const item = current;
    const r = checkDrop(item, binId, day, pools);
    if (r.ok) { accept(item, binId); return { ok: true, reason: "ok" }; }
    if (r.reason === "gate:snow") {
      pulse(curEl, "wiggle", 500); showHint(GATES.snow); springBack(curEl);
    } else if (r.reason === "gate:postmark") {
      springBack(curEl); pulse(stampBtn, "glow", 1400); showHint(GATES.postmark);
    } else {
      smudges++;
      audio.play("wrong");
      pulse(sacks[binId], "shake", 450);
      showHint(ruleHint(r.rule));
      springBack(curEl);
    }
    return { ok: false, reason: r.reason };
  }
  function accept(item, binId) {
    audio.play("drop");
    sorted++;
    if (item.kind === "santa" && item.santaId && markSealed(state, item.santaId)) ctx.save();
    flyInto(curEl, sacks[binId]);
    pulse(sacks[binId], "gulp", 400);
    queue.shift();
    current = queue[0] || null;
    updateHud();
    if (current) present(); else { curEl = null; finish(); }
    updateCoach();
  }
  function doPostmark() {
    const it = current;
    if (!it || day < 4) return false;
    if (it.snow > 0) { showHint(GATES.snow); return false; }
    if (it.postmarked) return false;
    if (!it.stamps.length || it.kind === "santa") { showHint("Nothing to postmark."); return false; }
    it.postmarked = true;
    taught.stamp = true;
    audio.play("stamp");
    if (curEl) { renderInner(curEl, it); pulse(curEl, "stamped", 300); }
    updateCoach();
    return true;
  }
  function doBrush() {
    const it = current;
    if (!it || !(it.snow > 0)) return false;
    it.snow--;
    taught.brush = true;
    audio.play("brush");
    if (curEl) renderInner(curEl, it);
    updateCoach();
    return true;
  }
  function openLetter() {
    const it = current;
    if (!it || it.kind !== "santa" || ctx.reader.isOpen()) return false;
    const letter = ctx.letter(it.santaId);
    readToday.add(letter.id);
    ctx.reader.open(letter, { onClose: () => { if (curEl && current === it && !dead) renderInner(curEl, it); updateCoach(); } });
    updateCoach();
    return true;
  }

  // ---------- day end ----------
  function finish() {
    if (finishing) return finishing;
    const seals = sealsFor(smudges);
    completeDay(state, day, seals);
    ctx.save();
    finishing = (async () => {
      await sleep(ctx.dur(350));
      if (dead) return;
      sacksEl.classList.add("cinched");
      audio.play("bell");
      await sleep(ctx.dur(600));
      if (dead) return;
      if (day === 12) await finale();
      else ctx.go("summary", { day, seals, warmth: sorted, read: readToday.size, ms: performance.now() - t0 });
    })();
    return finishing;
  }
  async function finale() {
    if (finaleBusy) return;
    finaleBusy = true;
    ctx.snow.setAurora(true);
    const ov = h("div", { class: "finale" }, h("div", { class: "sleigh", html: SLEIGH }));
    el.append(ov);
    if (sacks.north) sacks.north.classList.add("carried");
    audio.play("sleigh");
    await sleep(ctx.dur(3800));
    if (dead) return;
    const letter = ctx.letter(ctx.finaleId);
    state.finished = true;
    ctx.save();
    ctx.reader.open(letter, { closeLabel: "Fold & keep", onClose: () => ctx.go("ending") });
  }

  // ---------- menus ----------
  function showRules() {
    const list = activeRules(day).map((r) => h("li", {}, noticeFor(r, strings)));
    modal({ title: "Notice board", body: h("ul", { class: "rules-list" }, list), buttons: [{ label: "Got it", primary: true }] });
  }
  function openMenu() {
    modal({
      title: "Paused",
      buttons: [
        { label: "Resume", primary: true },
        { label: "Restart day", onClick: () => { ctx.go("desk", { day }); } },
        { label: "Back to calendar", onClick: () => { ctx.go("calendar"); } },
      ],
    });
  }

  // ---------- debug / test API ----------
  async function autoplay() {
    let guard = 0;
    while (current && !dead && guard++ < 300) {
      if (ctx.reader.isOpen()) ctx.reader.close();
      let e = expected(current, day, pools);
      let g = 0;
      while (e === "gate:snow" && g++ < 5) { doBrush(); e = expected(current, day, pools); }
      if (e === "gate:postmark") { doPostmark(); e = expected(current, day, pools); }
      const r = trySort(e);
      if (!r.ok) break;
      await sleep(0);
    }
    if (finishing) await finishing;
    return { sorted, smudges, seals: sealsFor(smudges) };
  }
  ctx.deskApi = {
    day,
    queue: () => queue.slice(),
    current: () => current,
    expectedBin: (item) => { const it = item || current; return it ? expected(it, day, pools) : null; },
    sort: trySort, postmark: doPostmark, brush: doBrush, openLetter, autoplay,
  };

  updateHud();
  present();
  updateCoach();
  if (!current) finish();
  return { el, destroy() { dead = true; clearTimeout(hintTimer); } };
}
