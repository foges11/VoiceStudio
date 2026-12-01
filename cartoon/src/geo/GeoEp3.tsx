// Geo episode 3: "If Elon Musk Is Richer Than Your Country, It's Deleted. Only 1 Survives".
// Same engine as episode 2: every round puts a bigger pile of billionaire money against each country's yearly GDP;
// under-the-pile countries go red, then dark. Timing comes from the voice's word timestamps (ep3-words.json, already
// shifted for the bubble pauses) and the pauses themselves (ep3-marks.json). GDP: ep3-gdp-map.json (IMF WEO 2026, $B).
// Fortunes: Forbes (Nov 1, 2026 monthly ranking; March 2026 annual list for the $100B club and all billionaires).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import AMP from "./ep3-amp.json";
import GDP_MAP from "./ep3-gdp-map.json";
import MARKS from "./ep3-marks.json";
import WORDS_JSON from "./ep3-words.json";
import WORLD from "./world.json";
import { Beret, ChefHat, Clipboard, CorkHat, Cowboy, Face, FLAGS, Headband, Host, INK, Mood, PartyHat, Toque, TopHat, Ushanka } from "./GeoCast";

export const GEO3_FPS = 30;
const TOT = MARKS.tot;
export const GEO3_FRAMES = Math.ceil(TOT * GEO3_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const MK = MARKS.marks as unknown as [string, number, number][];
const M: Record<string, [number, number]> = Object.fromEntries(MK.map(([l, t, d]) => [l, [t, d]]));
const mEnd = (k: string) => M[k][0] + M[k][1];
// words carry final (paused) times; cues are written against the unpaused take, so undo the pauses before comparing
const base = (t: number) => t - MK.filter(([, mt, d]) => mt + d <= t + 1e-6).reduce((s, [, , d]) => s + d, 0);
const NUMW: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", eight: "8", ten: "10" };
const n = (s: string) => {
  const x = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return NUMW[x] ?? x;
};
const TW = (w: string, after: number) => {
  const x = WORDS.find((y) => base(y[1]) >= after - 0.05 && (/^[0-9]+$/.test(n(w)) ? n(y[0]) === n(w) : n(y[0]).startsWith(n(w))));
  if (!x) throw new Error(`no word "${w}" after ${after}`);
  return x[1];
};

const RED = "#e8423a";
const GOLD = "#f5c518";
const GREEN = "#2fb36b";
const DEAD = "#3b4263";
const GREY = "#6b7280";
const PAPER = "#eef4ff";

// ------------------------------------------------------------------ cues (after = time in the unpaused take)
const C = {
  man: TW("man", 0),
  richer: TW("elon", 2),
  small: TW("small", 7),
  almost: TW("almost", 9),
  gone0: TW("gone", 10.5),
  find: TW("find", 11),
  host: TW("im", 14.5),
  every: TW("every", 17.8),
  pile: TW("pile", 18.9),
  other: TW("other", 21),
  bigger: TW("bigger", 26),
  fair: TW("quick", 27.5),
  fortune: TW("fortune", 28.8),
  economy: TW("economy", 31),
  wild: TW("wild", 38.5),
  r1: TW("round", 40.2),
  elon1: TW("869", 42.5),
  gone1: TW("gone", 48),
  take: TW("take", 50.5),
  combined: TW("combined", 56.8),
  nigeria: TW("nigeria", 59.5),
  d_ne: TW("deleted", 67.5),
  qatar: TW("qatar", 68.3),
  d_qa: TW("deleted", 76),
  nz: TW("new", 76.6),
  d_nz: TW("deleted", 82),
  greece: TW("greece", 82.8),
  d_gr: TW("deleted", 87.5),
  portugal: TW("portugal", 88.7),
  d_pt: TW("deleted", 94.7),
  denmark: TW("denmark", 95.5),
  d_dk: TW("deleted", 103.4),
  bangla: TW("bangladesh", 104),
  d_bd: TW("deleted", 113),
  vietnam: TW("vietnam", 113.8),
  thailand: TW("thailand", 115.6),
  austria: TW("austria", 118.2),
  d_vn: TW("deleted", 120.3),
  d_th: TW("deleted", 121.1),
  d_at: TW("deleted", 121.9),
  norway: TW("norway", 122.6),
  d_no: TW("deleted", 127.9),
  uae: TW("united", 128.7),
  dubai: TW("dubai", 130.6),
  d_ae: TW("deleted", 134),
  singapore: TW("singapore", 137.1),
  ireland: TW("ireland", 138.9),
  d_sg: TW("gone", 140.7),
  d_ie: TW("gone", 141.7),
  close: TW("now", 142.3),
  sweden: TW("sweden", 143.7),
  israel: TW("israel", 145.5),
  argentina: TW("argentina", 148),
  d_three: TW("deleted", 151),
  closest: TW("closest", 152.9),
  belgium: TW("belgium", 154.7),
  short96: TW("96", 157.9),
  waffles: TW("waffles", 160.6),
  over170: TW("over", 166),
  d_r1: TW("deleted", 167.5),
  left22: TW("22", 170.9),
  taiwan: TW("taiwan", 174.1),
  r2: TW("round", 182.2),
  bezos: TW("jeff", 184.4),
  together2: TW("together", 187),
  d_tw: TW("deleted", 195),
  poland: TW("poland", 196),
  d_pl: TW("deleted", 200.4),
  swiss: TW("switzerland", 201.1),
  d_ch: TW("deleted", 207.2),
  saudi: TW("saudi", 211.3),
  left19: TW("19", 214.8),
  warning: TW("quick", 216),
  r3: TW("round", 224.1),
  musk3: TW("musk", 227),
  buffett: TW("buffett", 235.2),
  top10: TW("2", 237.2),
  elevator: TW("10", 238.9),
  saudi3: TW("saudi", 243.9),
  d_sa: TW("deleted", 247.8),
  neth: TW("netherlands", 248.5),
  d_nl: TW("deleted", 249.9),
  indo: TW("indonesia", 250.6),
  turkey: TW("turkey", 258.4),
  spain: TW("spain", 260.5),
  australia: TW("australia", 263),
  mexico: TW("mexico", 265),
  korea: TW("south", 267),
  d_five: TW("gone", 269.1),
  canada: TW("canada", 269.7),
  d_ca: TW("deleted", 275),
  brazil: TW("brazil", 275.7),
  d_br: TW("deleted", 277.6),
  italy: TW("italy", 278.6),
  d_it: TW("deleted", 283.1),
  shock: TW("shock", 286.7),
  russia: TW("russia", 287.1),
  left8: TW("8", 296),
  r4: TW("round", 302.8),
  club: TW("20", 305.1),
  pile4: TW("3", 312.2),
  russia4: TW("russia", 313.7),
  d_ru: TW("deleted", 318),
  france: TW("france", 318.8),
  d_fr: TW("deleted", 323.8),
  india4: TW("india", 325.5),
  japan4: TW("japan", 334.3),
  uk4: TW("united", 336.8),
  left6: TW("6", 340.5),
  r5: TW("round", 342.1),
  every5: TW("every", 343.7),
  pile5: TW("20", 349.7),
  germany: TW("germany", 351.8),
  d_de: TW("deleted", 355.6),
  japan: TW("japan", 356.3),
  d_jp: TW("deleted", 362.9),
  uk: TW("united", 363.5),
  d_uk: TW("deleted", 365.7),
  india: TW("india", 366.6),
  d_in: TW("deleted", 372.7),
  four: TW("four", 373.1),
  two: TW("then", 375.4),
  china: TW("china", 376.6),
  usa: TW("united", 384.7),
  over190: TW("over", 391.8),
  final: TW("final", 397.9),
  comment: TW("comment", 399.8),
  word: TW("word", 404),
  next: TW("next", 406.7),
  belgium2: TW("belgium", 414),
};

// ------------------------------------------------------------------ map data
type WCountry = { n: string; g: string; d: string; lo: string; b: number[] };
const WC = WORLD.c as WCountry[];
const GDP = GDP_MAP as Record<string, number | null>;
const PILES = [869, 1230, 2800, 3800, 20100]; // $B per round
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const mix = (a: string, b: string, u: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * clamp(u))).join(",")})`;
};
const roundOf = (g: string) => {
  const v = GDP[g] ?? 0; // no IMF figure = a tiny economy (Cuba, North Korea, Vatican...): gone in round 1
  const r = PILES.findIndex((p) => v < p);
  return r < 0 ? 5 : r;
};
// union bbox of countries (by map name), padded, as a camera box
const BB: Record<string, number[]> = {};
WC.forEach((c) => {
  const b = BB[c.n];
  BB[c.n] = b ? [Math.min(b[0], c.b[0]), Math.min(b[1], c.b[1]), Math.max(b[2], c.b[2]), Math.max(b[3], c.b[3])] : [...c.b];
});
BB["United States of America"] = [330, 270, 590, 420]; // lower 48 (the full shape includes Alaska and Hawaii)
const ctr = (nm: string): [number, number] => {
  const b = BB[nm];
  if (!b) throw new Error(`no country ${nm}`);
  return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
};
const box = (names: string[], pad = 30, minW = 160): number[] => {
  const bs = names.map((k) => BB[k] ?? (() => { throw new Error(`no country ${k}`); })());
  let [a, b, c, d] = [Math.min(...bs.map((x) => x[0])), Math.min(...bs.map((x) => x[1])), Math.max(...bs.map((x) => x[2])), Math.max(...bs.map((x) => x[3]))];
  const w = Math.max(c - a + 2 * pad, minW);
  const h = Math.max(d - b + 2 * pad, (minW * 9) / 16);
  const [cx, cy] = [(a + c) / 2, (b + d) / 2];
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
};
const BOX: Record<string, number[]> = {
  world: [30, 40, 1890, 1050],
  africa: box(["Nigeria", "Egypt"], 60),
  gulf: box(["Qatar", "United Arab Emirates", "Saudi Arabia"], 20),
  nz: box(["New Zealand"], 40),
  seurope: box(["Greece", "Portugal", "Denmark"], 20),
  bangla: box(["Bangladesh"], 40, 200),
  seasia: box(["Vietnam", "Thailand", "Singapore"], 30),
  austria: box(["Austria", "Switzerland"], 50),
  nordic: box(["Norway", "Sweden", "Denmark"], 20),
  ireland: box(["Ireland"], 50),
  israel: box(["Israel"], 40),
  argentina: box(["Argentina"], 40),
  belgium: box(["Belgium"], 30, 120),
  taiwan: box(["Taiwan"], 60, 240),
  poland: box(["Poland", "Switzerland"], 40),
  indo: box(["Indonesia"], 30),
  final: [300, 200, 1700, 600],
};

// map countries that die on their own line (by map name)
const NAMED: Record<string, number> = {
  Nigeria: C.d_ne,
  Egypt: C.d_ne,
  Qatar: C.d_qa,
  "New Zealand": C.d_nz,
  Greece: C.d_gr,
  Portugal: C.d_pt,
  Denmark: C.d_dk,
  Bangladesh: C.d_bd,
  Vietnam: C.d_vn,
  Thailand: C.d_th,
  Austria: C.d_at,
  Norway: C.d_no,
  "United Arab Emirates": C.d_ae,
  Singapore: C.d_sg,
  Ireland: C.d_ie,
  Sweden: C.d_three,
  Israel: C.d_three,
  Argentina: C.d_three,
  Belgium: C.waffles - 0.2,
  Taiwan: C.d_tw,
  Poland: C.d_pl,
  Switzerland: C.d_ch,
  "Saudi Arabia": C.d_sa,
  Netherlands: C.d_nl,
  Indonesia: TW("loses", 257),
  Turkey: C.d_five,
  Spain: C.d_five,
  Mexico: C.d_five,
  "South Korea": C.d_five,
};
// countries that also stand on the stage die with their character
const CAST_MAP: Record<string, string> = { "United States of America": "USA", China: "CHINA", Germany: "GERMANY", Japan: "JAPAN", "United Kingdom": "UK", India: "INDIA", France: "FRANCE", Russia: "RUSSIA", Italy: "ITALY", Canada: "CANADA", Brazil: "BRAZIL", Australia: "AUSTRALIA" };
const ROUND_AT = [C.r1, C.r2, C.r3, C.r4, C.r5];
const ROUND_DEL = [C.d_r1, C.left19 - 0.3, C.left8 - 0.3, C.left6 - 0.3, C.four];
const delAt = (g: string): number | undefined => {
  const r = roundOf(g);
  if (r >= 5) return undefined;
  const cast = CAST_MAP[g];
  if (cast && OUT[cast] !== undefined) return OUT[cast];
  return NAMED[g] ?? ROUND_DEL[r];
};
// the 74 smallest economies (IMF list cutoff: Burkina Faso, $32.4B), lit up for "add them all together"
const SMALL = (g: string) => (GDP[g] ?? 0) <= 32.5;
const FINAL2 = ["United States of America", "China"];

const fillOf = (c: WCountry, t: number) => {
  const g = c.g;
  const col = colorOf(g);
  // hook preview: round 1's victims flash red and die, then the whole map comes back for the game
  if (t < C.host + 0.3) {
    if (roundOf(g) === 0 && t >= C.almost - 0.2) return t < C.gone0 ? mix(col, RED, 0.55 + 0.45 * Math.sin((t - C.almost) * 12)) : DEAD;
    return col;
  }
  if (t >= C.over190 && FINAL2.includes(g)) return mix(col, GOLD, clamp((t - C.over190) / 0.5) * 0.7);
  const d = delAt(g);
  if (d !== undefined && t >= d) return t < d + 0.18 ? "#ffffff" : DEAD;
  if (t >= C.take && t < C.nigeria && SMALL(g)) return mix(col, GOLD, 0.6 + 0.4 * Math.sin((t - C.take) * 8));
  const r = roundOf(g);
  if (r < 5 && t >= ROUND_AT[r] + 2.4) return mix(col, RED, 0.6 + 0.3 * Math.sin((t - ROUND_AT[r]) * 9));
  return col;
};

const LEFT: [number, number][] = [
  [C.d_r1, 22],
  [C.d_pl, 21],
  [C.d_ch, 20],
  [C.left19, 19],
  [C.left8 - 0.3, 8],
  [C.left6 - 0.3, 6],
  [C.four, 2],
];

// ------------------------------------------------------------------ cast (stage)
const ORDER = ["USA", "CHINA", "GERMANY", "JAPAN", "UK", "INDIA", "FRANCE", "RUSSIA", "ITALY", "CANADA", "BRAZIL", "AUSTRALIA"];
const NAME: Record<string, string> = { USA: "USA", CHINA: "CHINA", GERMANY: "GERMANY", JAPAN: "JAPAN", UK: "UK", INDIA: "INDIA", FRANCE: "FRANCE", RUSSIA: "RUSSIA", ITALY: "ITALY", CANADA: "CANADA", BRAZIL: "BRAZIL", AUSTRALIA: "AUSTRALIA" };
const GDPT: Record<string, string> = { USA: "$32.64T", CHINA: "$21.55T", GERMANY: "$5.47T", JAPAN: "$4.34T", UK: "$4.27T", INDIA: "$4.06T", FRANCE: "$3.55T", RUSSIA: "$2.86T", ITALY: "$2.70T", CANADA: "$2.49T", BRAZIL: "$2.66T", AUSTRALIA: "$2.11T" };
const Panda = (
  <g>
    <circle cx={-62} cy={-80} r={24} fill={INK} />
    <circle cx={62} cy={-80} r={24} fill={INK} />
  </g>
);
const Crown = <path d="M -80 30 L -90 -50 L -45 -10 L 0 -70 L 45 -10 L 90 -50 L 80 30 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
const PROP: Record<string, React.ReactNode> = { USA: Cowboy, CANADA: Toque, RUSSIA: Ushanka, BRAZIL: PartyHat, UK: TopHat, FRANCE: Beret, JAPAN: Headband, AUSTRALIA: CorkHat, ITALY: ChefHat, GERMANY: Clipboard, CHINA: Panda, INDIA: null };
const BASEM: Record<string, Mood> = { USA: "cool", CHINA: "smug", GERMANY: "cool", JAPAN: "happy", UK: "smug", INDIA: "happy", FRANCE: "smug", RUSSIA: "angry", ITALY: "happy", CANADA: "smug", BRAZIL: "happy", AUSTRALIA: "happy" };
const ZAP = 0.7;
const OUT: Record<string, number> = {
  AUSTRALIA: C.d_five,
  CANADA: mEnd("b_can") - 0.25,
  BRAZIL: C.d_br,
  ITALY: mEnd("b_ita") - 0.25,
  RUSSIA: C.d_ru,
  FRANCE: mEnd("b_fra") - 0.25,
  GERMANY: mEnd("b_ger") - 0.2,
  JAPAN: mEnd("b_jap") - 0.25,
  UK: C.d_uk,
  INDIA: mEnd("b_india2") - 0.25,
};
const aliveAt = (t: number) => ORDER.filter((k) => !(OUT[k] !== undefined && t >= OUT[k] + ZAP));
const MOODS: [string, number, number, Mood][] = [
  ["CANADA", C.canada, C.d_ca + 0.5, "shocked"],
  ["ITALY", C.italy, mEnd("b_ita"), "crying"],
  ["RUSSIA", C.russia, C.left8, "cool"],
  ["RUSSIA", C.russia4, C.d_ru, "scared"],
  ["FRANCE", C.france, mEnd("b_fra"), "angry"],
  ["INDIA", C.india4, mEnd("b_india"), "happy"],
  ["GERMANY", C.germany, mEnd("b_ger"), "angry"],
  ["JAPAN", C.japan, mEnd("b_jap"), "crying"],
  ["UK", C.uk, C.d_uk, "scared"],
  ["INDIA", C.india, mEnd("b_india2"), "crying"],
  ["CHINA", C.china, C.usa, "smug"],
  ["USA", C.usa, TOT, "cool"],
  ["CHINA", C.usa, C.comment, "shocked"],
];
const moodOf = (k: string, t: number): Mood => {
  let m = BASEM[k];
  for (const [w, a, b, x] of MOODS) if (w === k && t >= a && t < b) m = x;
  if (OUT[k] !== undefined && t >= OUT[k] - 0.05) m = "shocked";
  return m;
};

type Slot = { x: number; y: number; s: number };
const slots = (list: string[]): Record<string, Slot> => {
  const r: Record<string, Slot> = {};
  const row = (ks: string[], floor: number, s: number, x0: number, x1: number) =>
    ks.forEach((k, i) => (r[k] = { x: x0 + ((i + 0.5) * (x1 - x0)) / ks.length, y: floor - 196 * s, s }));
  if (list.length <= 2) row(list, 985, 1.35, 760, 1660);
  else if (list.length <= 6) row(list, 985, Math.min(1.15, 1300 / list.length / 260), 560, 1860);
  else {
    const f = list.filter((_, i) => i % 2 === 0);
    const b = list.filter((_, i) => i % 2 === 1);
    const s = Math.min(0.95, 1300 / f.length / 250);
    row(b, 725, s * 0.85, 560 + 1300 / f.length / 2, 1860 - 1300 / f.length / 2);
    row(f, 990, s, 560, 1860);
  }
  return r;
};
const CHANGES = Object.values(OUT).map((x) => x + ZAP).sort((a, b) => a - b);
const slotAt = (k: string, t: number): Slot => {
  const now = slots(aliveAt(t));
  const tc = [...CHANGES].reverse().find((x) => x <= t);
  const prev = tc === undefined ? now : slots(aliveAt(tc - 0.01));
  const u = tc === undefined ? 1 : inOut((t - tc) / 0.8);
  const a = prev[k] ?? now[k];
  const b = now[k] ?? prev[k];
  if (!a) return slots(aliveAt(OUT[k] - 0.01))[k];
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: a.s + (b.s - a.s) * u };
};
const HOST = { x: 250, y: 990 - 236, s: 1 };

// ------------------------------------------------------------------ camera
type Target = string; // "host" | "wide" | "stage" | cast key | "map:<box>"
const SHOTS: [number, Target][] = [
  [0, "map:world"],
  [C.host - 0.2, "host"],
  [C.every - 0.2, "wide"],
  [C.fair - 0.2, "host"],
  [C.r1 - 0.3, "map:world"],
  [C.nigeria - 0.2, "map:africa"],
  [C.qatar - 0.2, "map:gulf"],
  [C.nz - 0.2, "map:nz"],
  [C.greece - 0.2, "map:seurope"],
  [C.bangla - 0.2, "map:bangla"],
  [C.vietnam - 0.2, "map:seasia"],
  [C.austria - 0.2, "map:austria"],
  [C.norway - 0.2, "map:nordic"],
  [C.uae - 0.2, "map:gulf"],
  [C.singapore - 0.2, "map:seasia"],
  [C.ireland - 0.2, "map:ireland"],
  [C.close - 0.2, "map:world"],
  [C.sweden - 0.2, "map:nordic"],
  [C.israel - 0.2, "map:israel"],
  [C.argentina - 0.2, "map:argentina"],
  [C.closest - 0.2, "map:world"],
  [C.belgium - 0.2, "map:belgium"],
  [C.over170 - 0.3, "map:world"],
  [C.taiwan - 0.2, "map:taiwan"],
  [C.r2 - 0.3, "map:world"],
  [C.d_tw - 0.9, "map:taiwan"],
  [C.poland - 0.2, "map:poland"],
  [C.saudi - 0.2, "map:gulf"],
  [C.left19 - 0.3, "map:world"],
  [C.warning - 0.2, "host"],
  [C.r3 - 0.3, "wide"],
  [C.saudi3 - 0.2, "map:gulf"],
  [C.neth - 0.2, "map:austria"],
  [C.indo - 0.2, "map:indo"],
  [C.turkey - 0.2, "map:world"],
  [C.canada - 0.2, "CANADA"],
  [C.brazil - 0.2, "BRAZIL"],
  [C.italy - 0.2, "ITALY"],
  [C.russia - 0.2, "RUSSIA"],
  [C.left8 - 0.3, "stage"],
  [C.r4 - 0.3, "wide"],
  [C.russia4 - 0.2, "RUSSIA"],
  [C.france - 0.2, "FRANCE"],
  [C.india4 - 0.2, "INDIA"],
  [C.japan4 - 0.2, "stage"],
  [C.r5 - 0.3, "wide"],
  [C.germany - 0.2, "GERMANY"],
  [C.japan - 0.2, "JAPAN"],
  [C.uk - 0.2, "UK"],
  [C.india - 0.2, "INDIA"],
  [C.four - 0.2, "stage"],
  [C.china - 0.2, "CHINA"],
  [C.usa - 0.2, "USA"],
  [C.over190 - 0.3, "map:final"],
  [C.final - 0.5, "host"],
  [C.comment - 0.3, "stage"],
  [C.next + 0.4, "host"],
  [C.belgium2 - 0.6, "map:belgium"],
];
type Cam = { cx: number; cy: number; z: number };
const isMap = (tg: Target) => tg.startsWith("map:");
const camOf = (tg: Target, t: number): Cam => {
  if (tg === "wide" || tg === "map:world") return { cx: 960, cy: 540, z: 1 };
  if (isMap(tg)) {
    const [a, b, c, d] = BOX[tg.slice(4)];
    return { cx: (a + c) / 2, cy: (b + d) / 2, z: Math.min(1920 / (c - a), 1080 / (d - b)) * 0.8 };
  }
  if (tg === "host") return { cx: HOST.x + 40, cy: HOST.y + 10, z: 1.75 };
  if (tg === "stage") return aliveAt(t).length <= 6 ? { cx: 1210, cy: 760, z: 1.3 } : { cx: 1210, cy: 700, z: 1.32 };
  const p = slotAt(tg, t);
  return { cx: p.x, cy: p.y + 30 * p.s, z: clamp(205 / (100 * p.s), 1.3, 2.5) };
};
const shotCam = (i: number, t: number): Cam => {
  const [t0, tg] = SHOTS[i];
  const c = camOf(tg, t);
  c.z *= 1 + 0.035 * clamp((t - t0) / 6);
  return c;
};
const cameras = (t: number): { stage: Cam; map: Cam; mapOp: number } => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  const u = inOut((t - SHOTS[i][0]) / 0.6);
  const pick = (m: boolean): Cam => {
    let j = i;
    while (j >= 0 && isMap(SHOTS[j][1]) !== m) j--;
    if (j < 0) return { cx: 960, cy: 540, z: 1 };
    const cur = shotCam(j, t);
    if (j !== i || i === 0 || isMap(SHOTS[i - 1][1]) !== m) return cur;
    const prev = shotCam(i - 1, t);
    // two far-apart zoomed shots: pull back, travel, push in (a straight pan at full zoom is an unreadable blur)
    const dist = Math.hypot(cur.cx - prev.cx, cur.cy - prev.cy);
    const zMid = Math.max(1, Math.min(prev.z, cur.z, 1500 / (dist + 1)));
    if (m && zMid < Math.min(prev.z, cur.z) * 0.85) {
      const v = inOut((t - SHOTS[i][0]) / 1.2);
      const lz2 = v < 0.5 ? Math.exp(Math.log(prev.z) + (Math.log(zMid) - Math.log(prev.z)) * inOut(v * 2)) : Math.exp(Math.log(zMid) + (Math.log(cur.z) - Math.log(zMid)) * inOut((v - 0.5) * 2));
      const kp = inOut(clamp((v - 0.1) / 0.55));
      return { cx: prev.cx + (cur.cx - prev.cx) * kp, cy: prev.cy + (cur.cy - prev.cy) * kp, z: lz2 };
    }
    const lz = Math.exp(Math.log(prev.z) + (Math.log(cur.z) - Math.log(prev.z)) * u);
    const k = Math.abs(cur.z - prev.z) < 1e-6 ? u : clamp((lz - prev.z) / (cur.z - prev.z));
    return { cx: prev.cx + (cur.cx - prev.cx) * k, cy: prev.cy + (cur.cy - prev.cy) * k, z: lz };
  };
  const curMap = isMap(SHOTS[i][1]);
  const prevMap = i > 0 && isMap(SHOTS[i - 1][1]);
  const mapOp = curMap ? (prevMap || i === 0 ? 1 : u) : prevMap ? 1 - u : 0;
  return { stage: pick(false), map: pick(true), mapOp };
};
const project = (cam: Cam, x: number, y: number): [number, number] => [960 + (x - cam.cx) * cam.z, 540 + (y - cam.cy) * cam.z];

// ------------------------------------------------------------------ map view
const RINGS: [string, number, number][] = [
  ["Qatar", C.qatar, C.d_qa],
  ["Singapore", C.singapore, C.ireland],
  ["Belgium", C.belgium, C.waffles - 0.2],
  ["Taiwan", C.taiwan, C.r2 - 0.3],
  ["Israel", C.israel, C.argentina],
];
// DELETED stamps on named map countries
const MAP_STAMPS: [string, number][] = [
  ["Nigeria", C.d_ne],
  ["Egypt", C.d_ne],
  ["Qatar", C.d_qa],
  ["New Zealand", C.d_nz],
  ["Greece", C.d_gr],
  ["Portugal", C.d_pt],
  ["Denmark", C.d_dk],
  ["Bangladesh", C.d_bd],
  ["Vietnam", C.d_vn],
  ["Thailand", C.d_th],
  ["Austria", C.d_at],
  ["Norway", C.d_no],
  ["United Arab Emirates", C.d_ae],
  ["Singapore", C.d_sg],
  ["Ireland", C.d_ie],
  ["Sweden", C.d_three],
  ["Argentina", C.d_three],
  ["Belgium", C.waffles - 0.2],
  ["Taiwan", C.d_tw],
  ["Poland", C.d_pl],
  ["Switzerland", C.d_ch],
  ["Saudi Arabia", C.d_sa],
  ["Netherlands", C.d_nl],
  ["Indonesia", NAMED.Indonesia],
];
const MapView: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const inv = 1 / cam.z;
  const hi = cam.z >= 2.5;
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#2a6fb0" />
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        {WC.map((c, i) => (
          <path key={i} d={hi ? c.d : c.lo} fill={fillOf(c, t)} stroke={INK} strokeWidth={1.4 * inv} strokeLinejoin="round" />
        ))}
        {RINGS.map(([k, a, b]) => {
          if (t < a - 0.2 || t > b) return null;
          const [x, y] = ctr(k);
          const o = ease((t - a + 0.2) / 0.3) * clamp((b - t) / 0.3);
          return <circle key={k} cx={x} cy={y} r={(30 + 6 * Math.sin(t * 8)) * inv} fill="none" stroke={GOLD} strokeWidth={7 * inv} opacity={o} />;
        })}
        {MAP_STAMPS.map(([k, at]) => {
          const u = t - at - 0.1;
          if (u < 0 || u > 1.3) return null;
          const [x, y] = ctr(k);
          const s = (1.5 - 0.5 * ease(u / 0.18)) * inv;
          return (
            <g key={k} transform={`translate(${x} ${y}) rotate(-10) scale(${s})`} opacity={ease(u / 0.12) * clamp((1.3 - u) / 0.3)}>
              <rect x={-150} y={-42} width={300} height={84} rx={14} fill="rgba(255,255,255,0.92)" stroke={RED} strokeWidth={9} />
              <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill={RED}>
                DELETED
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ stage
const Stage: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-800} y={-600} width={3520} height={2300} fill="#1f2a55" />
    {[-1, 0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${300 + i * 420 + Math.sin(t * 0.4 + i) * 60} -200 L ${150 + i * 420} 1000 L ${520 + i * 420} 1000 Z`} fill="#ffffff" opacity={0.05} />
    ))}
    {Array.from({ length: 26 }, (_, i) => (
      <circle key={i} cx={-200 + i * 95} cy={70} r={9} fill={Math.floor(t * 3 + i) % 3 === 0 ? GOLD : "#3a4680"} />
    ))}
    {/* the pile of money on the back wall, growing every round */}
    <MoneyWall t={t} />
    <rect x={520} y={725} width={1400} height={420} rx={12} fill="#2d3a72" stroke={INK} strokeWidth={6} />
    <rect x={-800} y={985} width={3520} height={700} fill="#3a2a5e" />
    <rect x={-800} y={985} width={3520} height={14} fill={GOLD} />
  </g>
);
const pileAt = (t: number) => (t >= C.r5 ? 4 : t >= C.r4 ? 3 : t >= C.r3 ? 2 : t >= C.r2 ? 1 : 0);
const PILE_LABEL = ["$869 BILLION", "$1.23 TRILLION", "$2.8 TRILLION", "$3.8 TRILLION", "$20.1 TRILLION"];
const Bill: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-46} y={-22} width={92} height={44} rx={5} fill="#7cc56b" stroke={INK} strokeWidth={4} />
    <circle r={13} fill="#a8e39b" stroke={INK} strokeWidth={3} />
    <text y={8} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={20} fill={INK}>
      $
    </text>
  </g>
);
const MoneyWall: React.FC<{ t: number }> = ({ t }) => {
  const lvl = pileAt(t);
  const rows = [3, 5, 7, 9, 12][lvl];
  const grow = ease((t - [C.r1, C.r2, C.r3, C.r4, C.r5][lvl]) / 0.8);
  return (
    <g transform="translate(1210 640)" opacity={0.6}>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: 14 - Math.floor(r * 0.8) }, (_, i) => {
          const w = 14 - Math.floor(r * 0.8);
          const vis = r < rows - 2 || grow > (r - rows + 2) / 2;
          return vis ? <Bill key={`${r}-${i}`} x={(i - (w - 1) / 2) * 88} y={-r * 38} r={((i * 37 + r * 11) % 9) - 4} /> : null;
        }),
      )}
      <g transform={`translate(0 ${-rows * 38 - 40})`}>
        <rect x={-260} y={-48} width={520} height={92} rx={46} fill={INK} stroke={GOLD} strokeWidth={6} />
        <text y={16} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={48} fill={GOLD}>
          {PILE_LABEL[lvl]}
        </text>
      </g>
    </g>
  );
};

const Char: React.FC<{ k: string; t: number; p: Slot }> = ({ k, t, p }) => {
  const ph = ORDER.indexOf(k) * 1.7;
  const bob = Math.sin(t * 2.2 + ph) * 4;
  const out = OUT[k];
  let sc = 1;
  let rot = 0;
  let flash = 0;
  if (out !== undefined && t >= out) {
    const u = (t - out) / ZAP;
    sc = u < 0.25 ? 1 + 0.25 * (u / 0.25) : 1.25 * Math.max(0, 1 - (u - 0.25) / 0.75);
    rot = 120 * ease(u);
    flash = clamp(1 - u * 1.6);
  }
  const b = BUBBLES.find((x) => x.who === k && t >= x.at && t < x.at + 0.3);
  const hop = b ? -16 * Math.sin(((t - b.at) / 0.3) * Math.PI) : 0;
  const id = `e3h-${k}`;
  return (
    <g transform={`translate(${p.x} ${p.y + bob + hop}) scale(${p.s})`}>
      <ellipse cx={0} cy={200 - bob / p.s - hop / p.s} rx={95 * sc} ry={16} fill={INK} opacity={0.15} />
      <g transform={`rotate(${rot}) scale(${sc})`}>
        <path d="M -28 110 L -34 196 M 28 110 L 34 196" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <path d="M -80 40 Q -118 70 -110 112 M 80 40 Q 118 70 110 112" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <defs>
          <clipPath id={id}>
            <circle r={100} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>{FLAGS[k]}</g>
        <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
        <Face mood={moodOf(k, t)} />
        {PROP[k]}
        {flash > 0 ? <circle r={110} fill="#fff" opacity={flash} /> : null}
      </g>
      {sc > 0.6 ? (
        <g transform="translate(0 236)">
          <rect x={-NAME[k].length * 13 - 18} y={-26} width={NAME[k].length * 26 + 36} height={46} rx={23} fill={INK} />
          <text y={9} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill="#fff">
            {NAME[k]}
          </text>
        </g>
      ) : null}
    </g>
  );
};

const Particles: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Object.entries(OUT).map(([k, t0]) => {
      const u = (t - t0 - 0.15) / 0.8;
      if (u < 0 || u > 1) return null;
      const p = slots(aliveAt(t0 - 0.01))[k];
      return (
        <g key={k} opacity={1 - u}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + i;
            const r = 60 + 260 * ease(u) * p.s;
            const col = ["#7cc56b", GOLD, "#3f7fe0", RED][i % 4];
            const px = p.x + Math.cos(a) * r;
            const py = p.y + Math.sin(a) * r;
            return <rect key={i} x={px - 9} y={py - 9} width={18} height={18} fill={col} stroke={INK} strokeWidth={3} transform={`rotate(${u * 300 + i * 30} ${px} ${py})`} />;
          })}
        </g>
      );
    })}
  </g>
);

// GDP tags above the cast while their round is being read (world space)
const TAG_AT: [string, number][] = [
  ["CANADA", C.canada],
  ["BRAZIL", C.brazil],
  ["ITALY", C.italy],
  ["RUSSIA", C.russia],
  ["FRANCE", C.france],
  ["INDIA", C.india4],
  ["JAPAN", C.japan4],
  ["UK", C.uk4],
  ["GERMANY", C.germany],
  ["CHINA", C.china],
  ["USA", C.usa],
];
const GdpTags: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {TAG_AT.map(([k, at]) => {
      if (t < at || !aliveAt(t).includes(k) || t >= C.comment - 0.3) return null;
      if (k !== "USA" && k !== "CHINA" && t > at + 9) return null;
      const p = slotAt(k, t);
      const a = ease((t - at) / 0.3);
      const win = (k === "USA" || k === "CHINA") && t >= C.over190;
      return (
        <g key={k} transform={`translate(${p.x} ${p.y - 262 * p.s}) scale(${p.s * (0.85 + 0.15 * a)})`} opacity={a}>
          <rect x={-130} y={-50} width={260} height={96} rx={28} fill={win ? GOLD : "#fff"} stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={54} fill={INK}>
            {GDPT[k]}
          </text>
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ overlays
type Rule = [number, string, string, number];
const RULES: Rule[] = [
  [C.r1 - 0.4, "ROUND 1", "ELON MUSK: $869 BILLION", 1],
  [C.r2 - 0.4, "ROUND 2", "ELON + BEZOS: $1.23 TRILLION", 2],
  [C.r3 - 0.4, "ROUND 3", "TOP 10 RICHEST: $2.8 TRILLION", 10],
  [C.r4 - 0.4, "ROUND 4", "THE $100B CLUB: $3.8 TRILLION", 20],
  [C.r5 - 0.4, "ROUND 5", "EVERY BILLIONAIRE: $20.1 TRILLION", 40],
  [C.final - 0.4, "FINAL", "YOU DECIDE", 0],
];
export const Bag: React.FC<{ s?: number; label?: string; mood?: Mood }> = ({ s = 1, label, mood }) => (
  <g transform={`scale(${s})`}>
    <path d="M -60 -40 Q -90 40 -70 80 Q 0 110 70 80 Q 90 40 60 -40 Z" fill="#c9a35a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -34 -42 L -50 -78 L 0 -62 L 50 -78 L 34 -42 Z" fill="#b38a40" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {mood ? (
      <g transform="translate(0 30) scale(0.55)">
        <Face mood={mood} />
      </g>
    ) : (
      <text y={58} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={84} fill="#2b5a1f">
        $
      </text>
    )}
    {label ? (
      <g transform="translate(0 132)">
        <rect x={-label.length * 13 - 16} y={-26} width={label.length * 26 + 32} height={44} rx={22} fill={INK} />
        <text y={8} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={28} fill="#fff">
          {label}
        </text>
      </g>
    ) : null}
  </g>
);
const RuleCard: React.FC<{ t: number }> = ({ t }) => {
  const i = [...RULES].reverse().findIndex((r) => t >= r[0]);
  if (i < 0 || t >= C.belgium2 - 0.6) return null;
  const [t0, head, line, bags] = RULES[RULES.length - 1 - i];
  const u = inOut((t - t0 - 2.4) / 0.5);
  const slam = ease((t - t0) / 0.22);
  const w = Math.max(head.length * 70, line.length * 44) + 140;
  const dock = { x: 40 + w * 0.22, y: 95, k: 0.44 };
  const x = 960 + (dock.x - 960) * u;
  const y = 470 + (dock.y - 470) * u;
  const k = (1 + (dock.k - 1) * u) * (1.25 - 0.25 * slam);
  const fin = head === "FINAL";
  return (
    <g>
      {u < 1 ? <rect x={0} y={0} width={1920} height={1080} fill={INK} opacity={0.45 * (1 - u) * slam} /> : null}
      <g transform={`translate(${x} ${y}) scale(${k})`} opacity={slam}>
        <rect x={-w / 2} y={-150} width={w} height={270} rx={34} fill="#fff" stroke={INK} strokeWidth={10} />
        <rect x={-190} y={-200} width={380} height={100} rx={22} fill={fin ? GOLD : RED} stroke={INK} strokeWidth={8} />
        <text y={-128} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={fin ? INK : "#fff"}>
          {head}
        </text>
        <text y={50} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={74} fill={INK}>
          {line}
        </text>
        {/* the bags of money for this round, under the card while it is big */}
        {bags > 0 && u < 0.5 ? (
          <g transform="translate(0 260)" opacity={1 - u * 2}>
            {Array.from({ length: Math.min(bags, 10) }, (_, j) => (
              <g key={j} transform={`translate(${(j - (Math.min(bags, 10) - 1) / 2) * (bags > 2 ? 120 : 220)} ${40 * (1 - ease((t - t0 - 0.2 - j * 0.06) / 0.25))})`} opacity={ease((t - t0 - 0.2 - j * 0.06) / 0.25)}>
                <Bag s={bags > 2 ? 0.7 : 1} label={bags === 1 ? "ELON" : bags === 2 ? (j === 0 ? "ELON" : "BEZOS") : undefined} mood={bags <= 2 ? "smug" : undefined} />
              </g>
            ))}
            {bags > 10 ? (
              <text x={0} y={-90} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
                {bags === 20 ? "x 20 PEOPLE" : "x 3,428 PEOPLE"}
              </text>
            ) : null}
          </g>
        ) : null}
      </g>
    </g>
  );
};

const LeftPill: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.d_r1 || t >= C.over190) return null;
  let v = 22;
  let at = 0;
  for (const [a, x] of LEFT) if (t >= a) [v, at] = [x, a];
  const kick = 1 + 0.25 * clamp(1 - (t - at) / 0.25);
  return (
    <g transform={`translate(1700 90) scale(${kick})`}>
      <rect x={-170} y={-50} width={340} height={100} rx={50} fill={INK} stroke={GOLD} strokeWidth={6} />
      <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={50} fill={GOLD}>
        {`${v} LEFT`}
      </text>
    </g>
  );
};

// chips: countries named in passing, with their economy, struck when deleted
type Chip = { label: string; at: number; v: string };
const chip = (label: string, at: number, v: string): Chip => ({ label, at, v });
const CHIPS: [number, number, number, Chip[]][] = [
  [C.vietnam - 0.3, C.norway - 0.3, C.d_vn, [chip("VIETNAM", C.vietnam, "$542B"), chip("THAILAND", C.thailand, "$599B"), chip("AUSTRIA", C.austria, "$617B")]],
  [C.singapore - 0.3, C.close - 0.3, C.d_sg, [chip("SINGAPORE", C.singapore, "$668B"), chip("IRELAND", C.ireland, "$710B")]],
  [C.sweden - 0.3, C.closest - 0.3, C.d_three, [chip("SWEDEN", C.sweden, "$745B"), chip("ISRAEL", C.israel, "$747B"), chip("ARGENTINA", C.argentina, "$768B")]],
  [C.turkey - 0.3, C.canada - 0.3, C.d_five, [chip("TURKEY", C.turkey, "$1.82T"), chip("SPAIN", C.spain, "$2.09T"), chip("AUSTRALIA", C.australia, "$2.11T"), chip("MEXICO", C.mexico, "$2.18T"), chip("S. KOREA", C.korea, "$2.25T")]],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const g = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!g) return null;
  const [, b, strike, chips] = g;
  const o = clamp((b - t) / 0.3);
  let x = 40;
  return (
    <g opacity={o}>
      {chips.map((c, i) => {
        const w = c.label.length * 24 + c.v.length * 22 + 70;
        const cx = x;
        x += w + 14;
        const a = ease((t - c.at) / 0.22);
        if (a <= 0) return null;
        const s = ease((t - strike - i * 0.06) / 0.2);
        return (
          <g key={i} transform={`translate(${cx} 190) scale(${0.85 + 0.15 * a})`} opacity={a}>
            <rect width={w} height={72} rx={36} fill={s > 0 ? "#ffd9d6" : "#fff"} stroke={INK} strokeWidth={5} />
            <text x={26} y={48} fontFamily="Poppins" fontWeight={800} fontSize={34} fill={INK}>
              {c.label}
            </text>
            <text x={w - 24} y={48} textAnchor="end" fontFamily="Poppins" fontWeight={800} fontSize={32} fill={GREEN}>
              {c.v}
            </text>
            {s > 0 ? <rect x={20} y={32} width={(w - 40) * s} height={9} rx={4} fill={RED} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// info cards (big facts): the scoreboard of each comparison
type Info = { a: number; b: number; big: string; small?: string; tone?: "gold" | "red" | "green" };
const INFO: Info[] = [
  { a: C.fortune - 0.2, b: C.economy - 0.2, big: "FORTUNE", small: "WHAT SOMEONE OWNS", tone: "green" },
  { a: C.economy - 0.2, b: C.wild - 0.6, big: "ECONOMY (GDP)", small: "WHAT A COUNTRY MAKES IN ONE YEAR" },
  { a: C.combined - 0.3, b: C.nigeria - 0.3, big: "$841B < $869B", small: "THE 74 SMALLEST ECONOMIES, COMBINED", tone: "red" },
  { a: TW("830", 63.5) - 0.2, b: C.d_ne + 0.6, big: "$830B < $869B", small: "NIGERIA + EGYPT", tone: "red" },
  { a: TW("203", 73) - 0.2, b: C.d_qa, big: "$203B", small: "QATAR'S WHOLE ECONOMY. ELON x 4." },
  { a: TW("273", 77) - 0.2, b: C.d_nz, big: "$273B", small: "NEW ZEALAND" },
  { a: TW("305", 83.5) - 0.2, b: C.d_gr, big: "$305B", small: "GREECE" },
  { a: TW("375", 89.4) - 0.2, b: C.d_pt, big: "$375B", small: "PORTUGAL" },
  { a: TW("499", 96.4) - 0.2, b: C.d_dk, big: "$499B", small: "DENMARK" },
  { a: TW("506", 107.7) - 0.2, b: C.d_bd, big: "$506B", small: "BANGLADESH: 170 MILLION PEOPLE" },
  { a: TW("652", 125.3) - 0.2, b: C.d_no, big: "$652B", small: "NORWAY. ALL THAT OIL." },
  { a: TW("661", 133.2) - 0.2, b: C.d_ae, big: "$661B", small: "UNITED ARAB EMIRATES" },
  { a: TW("773", 155.6) - 0.2, b: C.short96 - 0.1, big: "$773B vs $869B", small: "BELGIUM vs ONE MAN", tone: "red" },
  { a: C.short96 - 0.1, b: C.over170 - 0.4, big: "$96B SHORT", small: "THE CLOSEST CALL OF ROUND 1", tone: "red" },
  { a: TW("1", 174.9) - 0.2, b: C.r2 - 0.5, big: "$1.02T vs $869B", small: "TAIWAN SURVIVES BY $150B", tone: "gold" },
  { a: C.together2 - 0.1, b: C.d_tw - 1, big: "$869B + $361B = $1.23T", small: "ELON + BEZOS" },
  { a: TW("1", 196.5) - 0.2, b: C.d_pl, big: "$1.13T", small: "POLAND" },
  { a: TW("1", 205.6) - 0.2, b: C.d_ch, big: "$1.14T", small: "SWITZERLAND, HOME OF THE BANKS" },
  { a: TW("1", 212.8) - 0.2, b: C.left19 - 0.3, big: "$1.34T", small: "SAUDI ARABIA SURVIVES. FOR NOW.", tone: "gold" },
  { a: C.warning, b: C.r3 - 0.6, big: "THE WINNER?", small: "YOU DECIDE IT AT THE END", tone: "gold" },
  { a: TW("1", 253.6) - 0.2, b: NAMED.Indonesia, big: "280 MILLION vs 10", small: "INDONESIA: $1.48T", tone: "red" },
  { a: TW("about", 281) - 0.1, b: C.d_it, big: "$100B SHORT", small: "ITALY: $2.70T vs $2.8T", tone: "red" },
  { a: TW("60", 292.8) - 0.3, b: C.left8 - 0.4, big: "$2.86T vs $2.8T", small: "RUSSIA SURVIVES BY $60B", tone: "gold" },
  { a: TW("260", 332.6) - 0.3, b: C.japan4 - 0.2, big: "$4.06T vs $3.8T", small: "INDIA SURVIVES BY $260B", tone: "gold" },
  { a: TW("1", 382.4) - 0.2, b: C.usa - 0.2, big: "$21.55T vs $20.1T", small: "CHINA BEATS EVERY BILLIONAIRE COMBINED", tone: "gold" },
  { a: TW("12", 390.4) - 0.2, b: C.over190 - 0.3, big: "$32.64T vs $20.1T", small: "USA: MORE THAN $12T AHEAD", tone: "gold" },
];
const InfoCards: React.FC<{ t: number }> = ({ t }) => {
  const c = INFO.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const a = ease((t - c.a) / 0.25) * clamp((c.b - t) / 0.2);
  const w = Math.max(c.big.length * 50, (c.small ?? "").length * 23) + 110;
  const fill = c.tone === "gold" ? GOLD : c.tone === "red" ? RED : c.tone === "green" ? "#7cc56b" : "#fff";
  const ink = c.tone === "red" ? "#fff" : INK;
  return (
    <g transform={`translate(${Math.min(1380, 1900 - w / 2)} 880) scale(${0.85 + 0.15 * a})`} opacity={a}>
      <rect x={-w / 2} y={-105} width={w} height={210} rx={30} fill={fill} stroke={INK} strokeWidth={8} />
      <text y={-2} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={80} fill={ink}>
        {c.big}
      </text>
      {c.small ? (
        <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={36} fill={c.tone ? ink : GREY}>
          {c.small}
        </text>
      ) : null}
    </g>
  );
};

// the ten richest, called out one by one
const TEN: [string, string][] = [
  ["MUSK", "musk"],
  ["BEZOS", "bezos"],
  ["PAGE", "page"],
  ["DELL", "dell"],
  ["BRIN", "brin"],
  ["ZUCKERBERG", "zuckerberg"],
  ["HUANG", "huang"],
  ["ELLISON", "ellison"],
  ["BALLMER", "ballmer"],
  ["BUFFETT", "buffett"],
];
const TEN_AT = TEN.map(([, w]) => TW(w, 226.9));
const TopTen: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.musk3 - 0.3 || t > C.saudi3 - 0.3) return null;
  const o = ease((t - C.musk3 + 0.3) / 0.3) * clamp((C.saudi3 - 0.3 - t) / 0.3);
  return (
    <g opacity={o} transform="translate(1140 230)">
      <rect x={-20} y={-60} width={740} height={690} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
      <text x={350} y={0} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill={INK}>
        THE 10 RICHEST (FORBES)
      </text>
      {TEN.map(([nm], i) => {
        const a = ease((t - TEN_AT[i]) / 0.2);
        if (a <= 0) return null;
        return (
          <g key={nm} transform={`translate(${i < 5 ? 20 : 370} ${50 + (i % 5) * 104})`} opacity={a}>
            <rect width={330} height={88} rx={20} fill={PAPER} stroke={INK} strokeWidth={5} />
            <g transform="translate(46 44)">
              <Bag s={0.34} />
            </g>
            <text x={96} y={58} fontFamily="Poppins" fontWeight={800} fontSize={36} fill={INK}>
              {nm}
            </text>
          </g>
        );
      })}
      {t >= C.top10 ? (
        <g transform="translate(350 640)" opacity={ease((t - C.top10) / 0.25)}>
          <rect x={-250} y={-48} width={500} height={92} rx={46} fill={GOLD} stroke={INK} strokeWidth={7} />
          <text y={16} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={50} fill={INK}>
            = $2.8 TRILLION
          </text>
        </g>
      ) : null}
    </g>
  );
};

// final vote: USA vs CHINA, comment to decide
const Vote: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.comment - 0.3 || t > C.next + 0.4) return null;
  const o = ease((t - C.comment + 0.3) / 0.35) * clamp((C.next + 0.4 - t) / 0.3);
  const typed = "USA";
  const show = Math.floor(clamp((t - C.comment - 0.8) / 0.6) * typed.length);
  const which = Math.floor((t - C.comment) / 1.4) % 2 === 0 ? "USA" : "CHINA";
  const txt = which.slice(0, which === "USA" ? show : which.length);
  return (
    <g opacity={o}>
      <rect x={0} y={0} width={1920} height={1080} fill={INK} opacity={0.55} />
      <text x={960} y={150} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={86} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
        COMMENT ONE WORD
      </text>
      {(["USA", "CHINA"] as const).map((k, i) => (
        <g key={k} transform={`translate(${i === 0 ? 560 : 1360} 480) scale(${1 + 0.05 * Math.sin(t * 5 + i * 3)})`}>
          <clipPath id={`e3v${k}`}>
            <circle r={170} />
          </clipPath>
          <g clipPath={`url(#e3v${k})`} transform="scale(1.7)">
            {FLAGS[k]}
          </g>
          <circle r={170} fill="none" stroke={INK} strokeWidth={10} />
          <text y={250} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={72} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">
            {k}
          </text>
        </g>
      ))}
      <text x={960} y={500} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={110} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
        OR
      </text>
      <g transform="translate(960 900)">
        <rect x={-430} y={-80} width={860} height={160} rx={30} fill="#fff" stroke={INK} strokeWidth={7} />
        <circle cx={-340} cy={0} r={46} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
        <text x={-270} y={-14} fontFamily="Poppins" fontWeight={800} fontSize={34} fill={GREY}>
          @you · just now
        </text>
        <text x={-270} y={46} fontFamily="Poppins" fontWeight={800} fontSize={56} fill={INK}>
          {txt}
          {Math.floor(t * 4) % 2 ? "|" : ""}
        </text>
      </g>
    </g>
  );
};

// speech bubbles: stage characters, map countries, the host, and the money bags (top-left card)
type Bubble = { who: string; at: number; to: number; text: string; pin?: string; label?: string };
const b = (who: string, k: string, text: string, half?: 1 | 2, label?: string, pin?: string): Bubble => {
  const [t0, d] = M[k];
  const at = half === 2 ? t0 + d * 0.5 : t0;
  const to = half === 1 ? t0 + d * 0.5 + 0.1 : t0 + d + 0.6;
  return { who, at, to, text, label, pin };
};
const BUBBLES: Bubble[] = [
  b("BAG", "b_elon", "IS THAT ALL OF IT? LET ME CHECK MY OTHER POCKET.", undefined, "ELON"),
  b("MAP", "b_tuv", "WE POOLED OUR MONEY!", 1, "TUVALU", "Fiji"),
  b("BAG", "b_tuv", "CUTE.", 2, "ELON"),
  b("MAP", "b_qat", "WE BUILT STADIUMS!", undefined, "QATAR", "Qatar"),
  b("MAP", "b_por", "SIUUU... NO?", undefined, "PORTUGAL", "Portugal"),
  b("MAP", "b_nor", "BUT... THE OIL...", undefined, "NORWAY", "Norway"),
  b("MAP", "b_arg", "WE HAVE MESSI!", 1, "ARGENTINA", "Argentina"),
  b("HOST", "b_arg", "MESSI IS NOT WORTH 900 BILLION DOLLARS.", 2),
  b("MAP", "b_bel", "WE HAVE CHOCOLATE!", 1, "BELGIUM", "Belgium"),
  b("BAG", "b_bel", "I HAVE MARS. EVENTUALLY.", 2, "ELON"),
  b("BAG", "b_bez", "I ALSO OWN A ROCKET COMPANY.", 1, "BEZOS"),
  b("BAG", "b_bez", "A SMALLER ONE.", 2, "ELON"),
  b("MAP", "b_swi", "BUT WE HOLD THEIR MONEY!", 1, "SWITZERLAND", "Switzerland"),
  b("HOST", "b_swi", "NOT ANYMORE.", 2),
  b("HOST", "b_elev", "EVERYBODY BUCKLE UP."),
  b("MAP", "b_ind", "THAT'S NOT FAIR, WE HAVE MORE PEOPLE!", 1, "INDONESIA", "Indonesia"),
  b("HOST", "b_ind", "TEN PEOPLE. 280 MILLION. DO THE MATH.", 2),
  b("CANADA", "b_can", "SORRY. I MEAN, WAIT, WE'RE SORRY?"),
  b("ITALY", "b_ita", "MAMMA MIA."),
  b("RUSSIA", "b_rus", "SIXTY BILLION. COUNT IT."),
  b("HOST", "b_party", "TWENTY PEOPLE. THAT'S A SMALL BIRTHDAY PARTY."),
  b("FRANCE", "b_fra", "ZUT ALORS."),
  b("INDIA", "b_india", "FINALLY."),
  b("HOST", "b_yacht", "EVERY YACHT. EVERY PRIVATE JET. EVERY GOLD TOILET."),
  b("GERMANY", "b_ger", "NEIN!"),
  b("JAPAN", "b_jap", "NOT THE VENDING MACHINES!"),
  b("INDIA", "b_india2", "I WAS SO CLOSE."),
  b("USA", "b_usa", "IS THAT ALL YOU GOT?"),
  b("HOST", "b_word", "ONE WORD. THAT'S IT."),
  b("MAP", "b_bel2", "NINETY-SIX BILLION. NINETY-SIX.", undefined, "BELGIUM", "Belgium"),
];
const wrap = (s: string, max = 18) => {
  const out: string[] = [];
  let cur = "";
  for (const w of s.split(" ")) {
    if (cur && (cur + " " + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out;
};
const BAG_SCREEN: [number, number] = [210, 260]; // the docked money bag under the top-left round card
const Bubbles: React.FC<{ t: number; cam: Cam; mcam: Cam; mapOp: number }> = ({ t, cam, mcam, mapOp }) => (
  <g>
    {BUBBLES.filter((x) => t >= x.at && t < x.to).map((x, i) => {
      let hx: number;
      let hy: number;
      if (x.who === "MAP") {
        [hx, hy] = mapOp > 0.5 ? project(mcam, ...ctr(x.pin!)) : [960, 540];
      } else if (x.who === "BAG") {
        [hx, hy] = BAG_SCREEN;
      } else if (x.who === "HOST") {
        [hx, hy] = mapOp > 0.5 ? [260, 900] : project(cam, HOST.x + 60, HOST.y - 120);
      } else {
        const p = slotAt(x.who, t);
        [hx, hy] = project(cam, p.x, p.y - 100 * p.s);
      }
      const lines = wrap(x.text);
      const head = x.label ? 1 : 0;
      const w = Math.max(...lines.map((l) => l.length), x.label ? x.label.length * 0.7 : 0) * 31 + 70;
      const h = lines.length * 58 + 40 + head * 44;
      const right = hx < 1300;
      const bx = clamp(right ? hx + 60 : hx - 60 - w, 20, 1900 - w);
      const by = x.who === "BAG" ? 330 : clamp(hy - h - 50, 170, 1060 - h);
      const a = ease((t - x.at) / 0.18) * clamp((x.to - t) / 0.2);
      const tx = right ? bx + 50 : bx + w - 50;
      const tipY = x.who === "BAG" ? hy + 30 : Math.min(hy - 10, by + h + 60);
      const tailUp = x.who === "BAG";
      return (
        <g key={i} opacity={a} transform={`translate(${tx} ${by + h}) scale(${0.8 + 0.2 * a}) translate(${-tx} ${-(by + h)})`}>
          {tailUp ? (
            <path d={`M ${tx - 22} ${by + 4} L ${clamp(hx, tx - 80, tx + 80)} ${tipY} L ${tx + 22} ${by + 4} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          ) : (
            <path d={`M ${tx - 22} ${by + h - 4} L ${clamp(hx, tx - 80, tx + 80)} ${tipY} L ${tx + 22} ${by + h - 4} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          )}
          <rect x={bx} y={by} width={w} height={h} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
          {tailUp ? <rect x={tx - 20} y={by - 2} width={40} height={12} fill="#fff" /> : <rect x={tx - 20} y={by + h - 10} width={40} height={12} fill="#fff" />}
          {x.label ? (
            <text x={bx + w / 2} y={by + 50} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill={GREY}>
              {x.label}
            </text>
          ) : null}
          {lines.map((l, j) => (
            <text key={j} x={bx + w / 2} y={by + 66 + head * 44 + j * 58} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill={INK}>
              {l}
            </text>
          ))}
        </g>
      );
    })}
  </g>
);
// the speaking money bag(s), docked under the round card
const BagSpeaker: React.FC<{ t: number }> = ({ t }) => {
  const cur = BUBBLES.find((x) => x.who === "BAG" && t >= x.at - 0.2 && t < x.to);
  if (!cur) return null;
  const a = ease((t - cur.at + 0.2) / 0.2) * clamp((cur.to - t) / 0.2);
  return (
    <g transform={`translate(${BAG_SCREEN[0]} ${BAG_SCREEN[1] - 10}) scale(${0.8 * a})`} opacity={a}>
      <Bag mood={cur.text.includes("?") ? "shocked" : "smug"} label={cur.label} />
    </g>
  );
};

const Stamps: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => (
  <g>
    {Object.entries(OUT).map(([k, t0]) => {
      const u = t - t0 - 0.1;
      if (u < 0 || u > 1.4) return null;
      const p = slots(aliveAt(t0 - 0.01))[k];
      const [sx, sy] = project(cam, p.x, p.y);
      const s = 1.5 - 0.5 * ease(u / 0.18);
      return (
        <g key={k} transform={`translate(${clamp(sx, 300, 1620)} ${clamp(sy, 120, 960)}) rotate(-12) scale(${s})`} opacity={ease(u / 0.12) * clamp((1.4 - u) / 0.3)}>
          <rect x={-230} y={-62} width={460} height={124} rx={18} fill="rgba(255,255,255,0.9)" stroke={RED} strokeWidth={12} />
          <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={86} fill={RED}>
            DELETED
          </text>
        </g>
      );
    })}
  </g>
);

const Pill: React.FC<{ t: number; a: number; b: number; text: string; y?: number; color?: string; ink?: string }> = ({ t, a, b: bb, text, y = 960, color = GOLD, ink = INK }) => {
  if (t < a || t > bb) return null;
  const o = ease((t - a) / 0.25) * clamp((bb - t) / 0.25);
  return (
    <g transform={`translate(960 ${y}) scale(${0.85 + 0.15 * o})`} opacity={o}>
      <rect x={-text.length * 22 - 50} y={-58} width={text.length * 44 + 100} height={110} rx={55} fill={color} stroke={INK} strokeWidth={8} />
      <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={64} fill={ink}>
        {text}
      </text>
    </g>
  );
};

// hook: Elon's bag vs the whole planet, then the preview of round 1
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (t > C.host) return null;
  const steps: [number, string, boolean][] = [
    [0, "1 MAN vs EVERY COUNTRY", false],
    [C.richer - 0.1, "RICHER THAN YOUR COUNTRY?", false],
    [TW("deleted", 5) - 0.1, "= DELETED", true],
    [C.small - 0.2, "NOT A SMALL RULE", false],
    [C.almost - 0.2, "ROUND 1: ALMOST EVERYONE", true],
    [C.find - 0.1, "FIND YOUR COUNTRY", false],
  ];
  const [at, txt, red] = [...steps].reverse().find((s) => t >= s[0])!;
  const k = 0.8 + 0.2 * ease((t - at) / 0.2);
  return (
    <g transform={`translate(960 960) scale(${k})`} opacity={clamp((C.host - t) / 0.2)}>
      <rect x={-txt.length * 26 - 50} y={-80} width={txt.length * 52 + 100} height={130} rx={26} fill={red ? RED : GOLD} stroke={INK} strokeWidth={8} />
      <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={84} fill={red ? "#fff" : INK}>
        {txt}
      </text>
    </g>
  );
};
// frame 0: Elon's money bag drops onto the map with his number already counting
const HookBag: React.FC<{ t: number }> = ({ t }) => {
  if (t > C.almost) return null;
  const drop = ease(t / 0.35);
  const v = Math.round(869 * ease(clamp((t + 0.3) / 2.2)));
  const o = clamp((C.almost - t) / 0.3);
  return (
    <g transform={`translate(960 ${430 - 90 * (1 - drop)})`} opacity={o}>
      <g transform={`scale(${1.6 + 0.04 * Math.sin(t * 6)})`}>
        <Bag mood="smug" label="ELON MUSK" />
      </g>
      <g transform="translate(0 -205)">
        <rect x={-230} y={-56} width={460} height={104} rx={52} fill={INK} stroke={GOLD} strokeWidth={7} />
        <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={62} fill={GOLD}>
          {`$${v} BILLION`}
        </text>
      </g>
    </g>
  );
};

const Confetti: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const u = t - at;
  if (u < 0 || u > 3.5) return null;
  const rnd = (i: number) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <g opacity={clamp((3.5 - u) / 0.6)}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = rnd(i) * 1920;
        const y = -40 + ((u * (260 + rnd(i + 50) * 260)) % 1200);
        return <rect key={i} x={x + Math.sin(u * 3 + i) * 30} y={y} width={16} height={26} fill={[GOLD, "#fff", RED, "#7cc56b"][i % 4]} stroke={INK} strokeWidth={2} transform={`rotate(${u * 200 + i * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ sound
type Sfx = "pop" | "tick" | "swoosh" | "tap" | "zap" | "ding" | "thud" | "riser" | "boom" | "whoosh";
const VOL: Record<Sfx, number> = { pop: 0.16, tick: 0.1, swoosh: 0.13, tap: 0.12, zap: 0.15, ding: 0.16, thud: 0.22, riser: 0.16, boom: 0.3, whoosh: 0.12 };
const SFX: [number, Sfx][] = (() => {
  const ev: [number, Sfx][] = [];
  ev.push([0, "thud"], [0.1, "boom"]);
  for (let i = 0; i < 8; i++) ev.push([0.3 + i * 0.22, "tick"]);
  ev.push([TW("deleted", 5), "zap"], [C.almost - 1.2, "riser"], [C.gone0, "boom"]);
  RULES.forEach(([a]) => ev.push([a - 0.05, "swoosh"], [a + 0.15, "thud"]));
  ROUND_DEL.forEach((a) => ev.push([a, "zap"], [a + 0.05, "boom"]));
  Object.values(NAMED).forEach((a) => ev.push([a, "zap"]));
  Object.values(OUT).forEach((a) => ev.push([a, "zap"], [a + 0.1, "thud"], [a + 0.05, "boom"]));
  BUBBLES.forEach((x) => ev.push([x.at, "pop"]));
  INFO.forEach((x) => ev.push([x.a, "pop"]));
  CHIPS.forEach(([, , , cs]) => cs.forEach((c) => ev.push([c.at, "tap"])));
  TEN_AT.forEach((a) => ev.push([a, "tap"]));
  TAG_AT.forEach(([, a]) => ev.push([a, "tick"]));
  ev.push([C.closest - 1.2, "riser"], [C.russia - 1.2, "riser"], [C.two - 1.2, "riser"], [C.two + 0.4, "ding"], [C.usa + 1.5, "ding"], [C.over190, "ding"], [C.comment, "ding"]);
  SHOTS.slice(1).forEach(([a]) => ev.push([a, "whoosh"]));
  return ev.sort((x, y) => x[0] - y[0]);
})();

// music bed: ducks under the voice, fades at the ends
const bedVol = (fr: number) => {
  const t = fr / GEO3_FPS;
  let a = 0;
  for (let k = -4; k <= 4; k++) a = Math.max(a, (AMP as number[])[fr + k] ?? 0);
  let v = 0.13 * (1 - 0.45 * Math.min(1, a * 1.4));
  v *= clamp(t / 1.0) * clamp((TOT - t) / 2.5);
  return v;
};

// ------------------------------------------------------------------ main
export const GeoEp3: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  const t = f / GEO3_FPS;
  if (!ready) return <AbsoluteFill style={{ background: PAPER }} />;
  const { stage: cam, map: mcam, mapOp } = cameras(t);
  const talk = (AMP as number[])[f] ?? 0;
  const live = aliveAt(t);
  const zapping = Object.keys(OUT).filter((k) => t >= OUT[k] && t < OUT[k] + ZAP);
  const cast = ORDER.filter((k) => live.includes(k) || zapping.includes(k));
  const back = cast.filter((k) => slotAt(k, t).y < 700);
  const front = cast.filter((k) => !back.includes(k));
  return (
    <AbsoluteFill style={{ background: "#1f2a55", fontFamily: "Poppins" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
          <Stage t={t} />
          {back.map((k) => (
            <Char key={k} k={k} t={t} p={slotAt(k, t)} />
          ))}
          {front.map((k) => (
            <Char key={k} k={k} t={t} p={slotAt(k, t)} />
          ))}
          <Host x={HOST.x} y={HOST.y + Math.sin(t * 1.8) * 3} s={HOST.s} talk={talk} label={false} />
          <Particles t={t} />
          <GdpTags t={t} />
          {t >= C.usa + 1.5 && t < C.over190
            ? (() => {
                const p = slotAt("USA", t);
                const u = ease((t - C.usa - 1.5) / 0.4);
                return (
                  <g transform={`translate(${p.x} ${p.y - 150 * p.s - 80 * (1 - u)}) scale(${p.s * 0.9})`} opacity={u}>
                    {Crown}
                  </g>
                );
              })()
            : null}
        </g>
        {mapOp > 0 ? (
          <g opacity={mapOp}>
            <MapView t={t} cam={mcam} />
          </g>
        ) : null}
        <HookBag t={t} />
        <Hook t={t} />
        <LeftPill t={t} />
        <Chips t={t} />
        <InfoCards t={t} />
        <TopTen t={t} />
        <Pill t={t} a={C.two - 0.1} b={C.china - 0.2} text="AND THEN THERE WERE TWO" />
        <Pill t={t} a={C.over190} b={C.final - 0.5} text="190+ STARTED. 2 LEFT." />
        <Vote t={t} />
        <BagSpeaker t={t} />
        <Bubbles t={t} cam={cam} mcam={mcam} mapOp={mapOp} />
        <Stamps t={t} cam={cam} />
        <Confetti t={t} at={C.two} />
        <RuleCard t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/geo-ep3-vo.wav")} volume={1} /> : null}
      {audio ? <Audio src={staticFile("geo/bed.wav")} volume={bedVol} /> : null}
      {audio
        ? SFX.map(([at, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(at * GEO3_FPS))} durationInFrames={30}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
