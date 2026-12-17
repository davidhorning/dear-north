// Sorting rules. Pure (no DOM) so it can be tested under node.
export const RULE_DAY = {
  R1_santa: 1, R2_town: 1, R3_away: 2, R4_postage: 3, R5_postmark: 4,
  R6_parcel: 5, R7_oldstamp: 6, R8_closed: 7, R9_reply: 8, R10_snow: 10,
};
export const BIN_DAY = { north: 1, town: 1, away: 2, return: 3 };
export const BINS = ["north", "town", "away", "return"];
export const BIN_LABEL = { north: "Up North", town: "Pinewick", away: "Away", return: "Return to Sender" };
export const GATE_TEXT = { postmark: "Postmark first!", snow: "Brush the snow off first!" };
export const DEFAULT_RULES = {
  R1_santa: { notice: "Letters to Santa go Up North. They need no stamp.", hint: "That's for Santa!", short: "North!" },
  R2_town: { notice: "Mail for Pinewick stays in town.", hint: "That one is for Pinewick.", short: "Town!" },
  R3_away: { notice: "Mail for anywhere else goes Away.", hint: "That's addressed out of town.", short: "Away!" },
  R4_postage: { notice: "No stamp? Return to sender.", hint: "No stamp. Return to sender.", short: "Return!" },
  R5_postmark: { notice: "Postmark every stamped item before it leaves the desk.", hint: "Postmark first!", short: "Postmark!" },
  R6_parcel: { notice: "Parcels over 1 kg need two stamps.", hint: "Heavy parcel, one stamp. Return it.", short: "Underpaid!" },
  R7_oldstamp: { notice: "Owl stamps were retired in autumn. Return them.", hint: "Owl stamps are retired.", short: "Owl!" },
  R8_closed: { notice: "Lighthouse Lane is shut for winter. Return its mail.", hint: "Lighthouse Lane is closed.", short: "Closed!" },
  R9_reply: { notice: "Letters from the North come to Pinewick children.", hint: "A reply from the North. Deliver it in town.", short: "Town!" },
  R10_snow: { notice: "Snowy mail: brush it off before reading.", hint: "Brush the snow off first.", short: "Brush!" },
};

export function binsForDay(day) { return BINS.filter((b) => BIN_DAY[b] <= day); }
export function activeRules(day) { return Object.keys(RULE_DAY).filter((r) => RULE_DAY[r] <= day); }

// Returns { bin, rule, gate }. gate is null | "snow" | "postmark" (blocks the sort until resolved).
export function evaluate(item, day, pools = {}) {
  const town = pools.townName || "Pinewick";
  const closed = pools.closedStreet || "Lighthouse Lane";
  const on = (r) => day >= RULE_DAY[r];
  const stamps = item.stamps || [];
  let bin, rule;
  if (item.kind === "santa") { bin = "north"; rule = "R1_santa"; }
  else if (item.kind === "reply") { bin = "town"; rule = "R9_reply"; }
  else if (on("R4_postage") && stamps.length === 0) { bin = "return"; rule = "R4_postage"; }
  else if (on("R6_parcel") && item.kind === "parcel" && (item.weightKg || 0) > 1 && stamps.length < 2) { bin = "return"; rule = "R6_parcel"; }
  else if (on("R7_oldstamp") && stamps.some((s) => s.motif === "owl")) { bin = "return"; rule = "R7_oldstamp"; }
  else if (on("R8_closed") && item.to && item.to.town === town && item.to.street === closed) { bin = "return"; rule = "R8_closed"; }
  else if ((item.to && item.to.town === town) || !on("R3_away")) { bin = "town"; rule = "R2_town"; }
  else { bin = "away"; rule = "R3_away"; }
  let gate = null;
  if (on("R10_snow") && item.snow > 0) gate = "snow";
  else if (on("R5_postmark") && (bin === "town" || bin === "away") && item.kind !== "reply" && !item.postmarked) gate = "postmark";
  return { bin, rule, gate };
}
export function correctBin(item, day, pools) { return evaluate(item, day, pools).bin; }
export function expected(item, day, pools) {
  const e = evaluate(item, day, pools);
  return e.gate ? "gate:" + e.gate : e.bin;
}
// What happens if the player drops `item` on `binId`.
// reason: "ok" | "wrong" | "gate:snow" | "gate:postmark". Only "wrong" is a smudge.
export function checkDrop(item, binId, day, pools) {
  const e = evaluate(item, day, pools);
  if (e.gate === "snow") return { ok: false, reason: "gate:snow", rule: "R10_snow", bin: e.bin };
  if (binId !== e.bin) return { ok: false, reason: "wrong", rule: e.rule, bin: e.bin };
  if (e.gate === "postmark") return { ok: false, reason: "gate:postmark", rule: "R5_postmark", bin: e.bin };
  return { ok: true, reason: "ok", rule: e.rule, bin: e.bin };
}
// Full text for the first 2 hints of a rule, then the short form.
export function hintFor(ruleId, strings, count) {
  const r = (strings && strings.rules && strings.rules[ruleId]) || {};
  const d = DEFAULT_RULES[ruleId] || {};
  const full = r.hint || d.hint || "Not quite.";
  return count < 2 ? full : (r.short || d.short || full);
}
export function noticeFor(ruleId, strings) {
  const r = (strings && strings.rules && strings.rules[ruleId]) || {};
  return r.notice || (DEFAULT_RULES[ruleId] || {}).notice || "";
}
