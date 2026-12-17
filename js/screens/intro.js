import { h, backButton } from "../ui.js";
import { evaluate, noticeFor, binsForDay, RULE_DAY, BIN_LABEL } from "../rules.js";

function sample(ruleId, pools) {
  const it = {
    id: "ex", kind: "letter", to: { name: "Ada Fern", street: "Kiln Lane", town: pools.townName || "Pinewick" },
    from: { name: "R. Holm", town: "Gullport" }, stamps: [{ motif: "fox", value: 1 }], weightKg: null,
    postmarked: true, snow: 0, santaId: null, replyId: null, seed: 7,
  };
  switch (ruleId) {
    case "R1_santa": it.kind = "santa"; it.lines = ["To Santa", "North Pole"]; it.to = { name: "To Santa", street: "North Pole", town: "" }; it.stamps = []; it.postmarked = false; break;
    case "R3_away": it.to.town = "Southhaven"; break;
    case "R4_postage": it.stamps = []; break;
    case "R5_postmark": it.postmarked = true; break;
    case "R6_parcel": it.kind = "parcel"; it.weightKg = 1.4; break;
    case "R7_oldstamp": it.stamps = [{ motif: "owl", value: 1 }]; break;
    case "R8_closed": it.to.street = pools.closedStreet || "Lighthouse Lane"; break;
    case "R9_reply": it.kind = "reply"; it.from = { name: "The North", town: "North" }; break;
    case "R10_snow": it.snow = 1; break;
    default: break;
  }
  return it;
}

export function mount(ctx, arg) {
  const day = arg.day || 1;
  const def = ctx.dayDef(day);
  const { art, strings, pools } = ctx;
  const el = h("section", { class: "screen intro", "data-screen": "intro", "data-day": day });
  let rules = (def.newRules || []).filter((r) => RULE_DAY[r]);
  if (rules.length > 1) el.classList.add("multi");
  const cards = [];
  if (!rules.length) {
    cards.push(h("div", { class: "notice-card" }, h("i", { class: "pin", "aria-hidden": "true" }), h("div", { class: "rule-text" },
      day === 12 ? "Only Santa's letters today. Take your time." : "No new rules today. Same careful sorting.")));
  }
  for (const r of rules) {
    const it = sample(r, pools);
    const e = evaluate(it, 12, pools);
    const svg = it.kind === "parcel" ? art.parcelSVG(it) : art.envelopeSVG(it, { showPostmark: it.postmarked });
    const dest = r === "R10_snow" ? "Brush it, then sort" : r === "R5_postmark" ? "Stamp it, then sort" : "→ " + BIN_LABEL[e.bin];
    cards.push(h("div", { class: "notice-card" },
      h("i", { class: "pin", "aria-hidden": "true" }),
      h("div", { class: "rule-text" }, noticeFor(r, strings)),
      h("div", { class: "example" }, h("div", { class: "ex-item", html: svg }), h("div", { class: "ex-dest" }, dest))));
  }
  function briefing() {
    const ids = binsForDay(day);
    const santa = (def.santa || []).length + (def.replies || []).length;
    const n = def.count || 0;
    return h("div", { class: "briefing" },
      h("div", { class: "brief-title" }, "Today's mail"),
      h("div", { class: "brief-sacks" }, ids.map((id) => h("div", { class: "brief-sack" },
        h("div", { class: "brief-art", html: art.sackSVG(id, { label: BIN_LABEL[id] }) })))),
      h("p", { class: "brief-line" }, n + " pieces to sort" + (santa && day < 12 ? ", " + santa + " from children" : "") + ". Drag each one onto its sack."));
  }
  el.append(
    h("div", { class: "topline" }, backButton("Calendar", () => ctx.go("calendar"))),
    h("div", { class: "intro-body" },
      h("div", { class: "intro-day" }, "Day " + day),
      h("h2", {}, def.date),
      h("p", { class: "weather" }, def.weather || ""),
      h("div", { class: "cards" }, cards),
      briefing()),
    h("div", { class: "foot" }, h("button", { class: "btn primary big", type: "button", "data-action": "open", onClick: () => ctx.go("desk", { day }) }, "Open the post office")));
  return { el };
}
