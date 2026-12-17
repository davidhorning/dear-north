// Minimal stand-in for content/index.js (used if B's module is missing or throws).
const T = { noStamp: 0, underpaid: 0, owl: 0, lighthouse: 0 };
export const DAYS = [
  { day: 1, date: "Dec 13", weather: "Snow on every roof.", newRules: ["R1_santa", "R2_town"], bins: ["north", "town"], count: 6, mix: { letter: 3, postcard: 1 }, santa: ["L01", "L02"], replies: [], traps: { ...T }, snowy: 0, summaryBlurb: "A quiet first day." },
  { day: 2, date: "Dec 14", weather: "Clear and cold.", newRules: ["R3_away"], bins: ["north", "town", "away"], count: 8, mix: { letter: 3, postcard: 2 }, santa: ["L03", "L04"], replies: [], traps: { ...T }, snowy: 0, summaryBlurb: "Mail is heading everywhere." },
  { day: 3, date: "Dec 15", weather: "Grey sky, no wind.", newRules: ["R4_postage"], bins: ["north", "town", "away", "return"], count: 9, mix: { letter: 3, postcard: 2 }, santa: ["L05", "L06"], replies: [], traps: { ...T, noStamp: 2 }, snowy: 0, summaryBlurb: "Some mail forgot its stamp." },
];
const mk = (n, to) => ({
  id: "L0" + n, day: Math.ceil(n / 2), child: "Child " + n, age: 7, thread: null, street: "Bell Street",
  envelopeTo: ["To Santa", "North Pole"], paper: "lined", ink: "pencil", doodle: null,
  body: ["Dear Santa,", "Test letter " + n + ".", "Please keep the snow coming."], signoff: "From Child " + n, ps: "", caption: "Test letter " + n,
});
export const SANTA_LETTERS = [1, 2, 3, 4, 5, 6].map(mk);
export const POOLS = {
  townName: "Pinewick",
  streets: ["Bell Street", "Mill Row", "Kiln Lane", "Chapel Hill", "Orchard Way", "Lighthouse Lane"],
  closedStreet: "Lighthouse Lane",
  awayTowns: ["Southhaven", "Marrow Bay", "Gullport", "Ashby Cross", "Fernley"],
  firstNames: ["Ada", "Bram", "Cora", "Dell", "Edith", "Finn", "Greta", "Hugo"],
  surnames: ["Fern", "Holm", "Baker", "Wick", "Marsh", "Lund", "Pike", "Thorn"],
  postcardLines: ["Wish you were here."],
  parcelLabels: ["Knitting wool", "Spare boot"],
};
export const STRINGS = {
  rules: {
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
  },
  replies: { RP1: { to: "Mira", street: "Lighthouse Lane", label: "From the North, with care" } },
  title: {}, summary: {},
  ending: { lines: ["Merry Christmas from Pinewick.", "Every letter found its way."] },
  finale: { letterId: "L25" },
};
