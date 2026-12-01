// Geo episode 2: "If Your Country Has Never Won an Olympic Gold, It's Deleted. Only 1 Survives".
// Map-first: every round raises the gold bar and the real under-the-bar countries go red, then dark. The stage holds the
// cast (deleted with zaps), the final four, and the per-person twist (Liechtenstein). All timing comes from the voice's word
// timestamps (ep2-words.json) and the bubble pauses spliced into it (ep2-marks.json). Gold counts: ep2-gold-map.json
// (official all-time table, Summer + Winter, 1896-2026).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import AMP from "./ep2-amp.json";
import GOLD_MAP from "./ep2-gold-map.json";
import MAPX from "./ep2-map.json";
import MARKS from "./ep2-marks.json";
import WORDS_JSON from "./ep2-words.json";
import WORLD from "./world.json";
import { Beret, ChefHat, Clipboard, CorkHat, Cowboy, Face, FLAGS, Halo, Headband, Host, INK, Mood, PartyHat, Toque, TopHat, Ushanka } from "./GeoCast";

export const GEO2_FPS = 30;
const TOT = MARKS.tot;
export const GEO2_FRAMES = Math.ceil(TOT * GEO2_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const NUMW: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", fourteen: "14", seventeen: "17" };
const n = (s: string) => {
  const x = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return NUMW[x] ?? x; // the transcript writes some numbers as words, some as digits
};
const TW = (w: string, after: number) => {
  const x = WORDS.find((y) => y[1] >= after - 0.05 && (/^[0-9]+$/.test(n(w)) ? n(y[0]) === n(w) : n(y[0]).startsWith(n(w)))); // numbers match exactly ("14" must not hit "146")
  if (!x) throw new Error(`no word "${w}" after ${after}`);
  return x[1];
};
const M: Record<string, [number, number]> = Object.fromEntries((MARKS.marks as unknown as [string, number, number][]).map(([l, t, d]) => [l, [t, d]]));
const mEnd = (k: string) => M[k][0] + M[k][1];

const RED = "#e8423a";
const GOLD = "#f5c518";
const DEAD = "#3b4263";
const GREY = "#6b7280";
const PAPER = "#eef4ff";

// ------------------------------------------------------------------ cues
const C = (() => {
  const c: Record<string, number> = {};
  c.half = TW("half", 2);
  c.nobody = TW("nobody", 7);
  c.host = TW("im", 9);
  c.raise = TW("raise", 11);
  c.find = TW("find", 19);
  c.r1 = M.r1[0] + M.r1[1];
  c.since = TW("since", c.r1);
  c.ban = TW("bangladesh", c.since);
  c.mas = TW("malaysia", c.ban);
  c.vat = TW("vatican", c.mas);
  c.lucia = TW("lucia", mEnd("b_vat"));
  c.dominica = TW("dominica", c.lucia);
  c.r1gone = TW("gone", c.dominica);
  c.left100 = TW("100", c.r1gone);
  c.r2 = M.r2[0] + M.r2[1];
  c.nigeria = TW("nigeria", c.r2);
  c.r2gone = TW("gone", c.nigeria);
  c.sgp = TW("singapore", c.r2gone);
  c.phelps = TW("phelps", c.sgp);
  c.phil = TW("philippines", mEnd("b_sgp") - 0.5);
  c.india = TW("india", c.phil);
  c.nk = TW("north", mEnd("b_ind") - 0.3);
  c.left51 = TW("51", c.nk);
  c.r3 = M.r3[0] + M.r3[1];
  c.mexico = TW("mexico", c.r3);
  c.kenya = TW("kenya", c.mexico);
  c.r3gone = c.kenya - 0.45; // "...this time for real. Gone." (the transcript garbles "gone" here)
  c.jamaica = TW("jamaica", c.kenya);
  c.brazil = TW("brazil", mEnd("b_jam") - 0.3);
  c.third = TW("third", c.brazil);
  c.denmark = TW("denmark", c.third);
  c.left25 = TW("25", c.denmark);
  c.reminder = TW("reminder", c.left25);
  c.r4 = M.r4[0] + M.r4[1];
  c.nz = TW("new", c.r4);
  c.r4gone = TW("gone", c.nz);
  c.cuba = TW("cuba", c.r4gone - 0.3);
  c.cubaIndia = TW("india", c.cuba);
  c.honor = TW("honor", c.cubaIndia);
  c.austria = TW("austria", c.honor);
  c.left17 = TW("17", c.austria);
  c.r5 = M.r5[0] + M.r5[1];
  c.swiss = TW("switzerland", c.r5);
  c.korea = TW("south", c.swiss);
  c.koreaGone = TW("gone", c.korea);
  c.finland = TW("finland", c.koreaGone);
  c.left14 = TW("14", c.finland);
  c.brutal = TW("brutal", c.left14);
  c.r6 = M.r6[0] + M.r6[1];
  c.canada = TW("canada", c.r6);
  c.neth = TW("netherlands", mEnd("b_can") - 0.3);
  c.hungary = TW("hungary", c.neth);
  c.same = TW("same", c.hungary);
  c.australia = TW("australia", c.same);
  c.russia = TW("russia", mEnd("b_aus") - 0.3);
  c.soviet = TW("soviet", c.russia);
  c.left9 = TW("9", mEnd("b_rus") - 0.3);
  c.r7 = M.r7[0] + M.r7[1];
  c.japan = TW("japan", c.r7);
  c.japanGone = TW("gone", c.japan);
  c.sweden = TW("sweden", c.japanGone);
  c.norway = TW("norway", c.sweden);
  c.norwayGone = TW("gone", c.norway);
  c.winter = TW("winter", c.norwayGone);
  c.italy = TW("italy", c.winter);
  c.france = TW("france", mEnd("b_ita") - 0.3);
  c.four = TW("four", mEnd("b_fra") - 0.3);
  c.fin = M.final[0] + M.final[1];
  c.uk = TW("united", c.fin);
  c.ger = TW("germany", c.uk);
  c.east = TW("east", c.ger);
  c.china = TW("china", c.east);
  c.usaNum = TW("1", TW("america", c.china)); // transcript splits "1,232" into "1" + ",232"
  c.combined = TW("combined", c.usaNum);
  c.wins = TW("wins", c.combined);
  c.easy = TW("easy", mEnd("b_usa") - 0.3);
  c.fair = TW("fair", c.easy);
  c.back = TW("comes", c.fair);
  c.person = TW("person", c.back);
  c.usaPc = TW("america", mEnd("b_back") - 0.3);
  c.chinaPc = TW("china", mEnd("b_usa2") - 0.3);
  c.norwayPc = TW("norway", c.chinaPc);
  c.firstPlace = TW("first", c.norwayPc);
  c.lie = TW("liechtenstein", c.firstPlace);
  c.skier = TW("skier", c.lie);
  c.so = TW("so", mEnd("b_lie") - 0.3);
  c.which = TW("which", c.so);
  c.comment = TW("comment", c.which);
  c.next = TW("next", c.comment);
  return c;
})();

// ------------------------------------------------------------------ map data
type WCountry = { n: string; g: string; d: string; lo: string; b: number[] };
const WC = WORLD.c as WCountry[];
const GOLDS = GOLD_MAP as Record<string, number | null>;
const BOX: Record<string, number[]> = { ...(MAPX.boxes as Record<string, number[]>), world: [30, 40, 1890, 1050] };
const PIN = MAPX.pins as Record<string, number[]>;
const LIEP = PIN.LIECHTENSTEIN;
BOX.alps = [LIEP[0] - 34, LIEP[1] - 18, LIEP[0] + 34, LIEP[1] + 18];
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const mix = (a: string, b: string, u: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * clamp(u))).join(",")})`;
};

const BARS = [1, 10, 50, 100, 150, 200, 300];
const ROUND_AT = [C.r1, C.r2, C.r3, C.r4, C.r5, C.r6, C.r7];
// when the rest of each round's countries go dark (the "N left" line)
const ROUND_DEL = [C.r1gone, C.left51, C.left25, C.left17, C.left14, C.left9, C.four];
// named countries go dark exactly when the voice says so
const NAMED: Record<string, number> = {
  Bangladesh: mEnd("b_ban") - 0.2,
  Malaysia: mEnd("b_mas") - 0.2,
  Nigeria: C.r2gone,
  Pakistan: C.r2gone,
  Egypt: C.r2gone,
  Singapore: mEnd("b_sgp") - 0.2,
  Philippines: C.india - 0.6,
  Mexico: C.r3gone,
  Ireland: C.r3gone,
  Argentina: C.r3gone,
  "North Korea": C.r3gone,
  Kenya: mEnd("b_jam") - 0.2,
  Jamaica: mEnd("b_jam") - 0.2,
  "New Zealand": C.r4gone,
  Poland: C.r4gone,
  Romania: C.r4gone,
  Cuba: C.honor,
  Austria: mEnd("b_aut") - 0.2,
  Switzerland: TW("gone", C.swiss),
  "South Korea": C.koreaGone,
  Finland: C.left14 - 0.6,
  Netherlands: TW("gone", C.neth),
  Hungary: TW("gone", C.hungary),
  Sweden: TW("gone", C.sweden),
  Norway: C.norwayGone,
};
const roundOf = (g: string) => {
  const v = GOLDS[g];
  if (v === null || v === undefined) return -1;
  return BARS.findIndex((b) => v < b);
};
const CAST_ATLAS: Record<string, string> = { "United States of America": "USA", Canada: "CANADA", Russia: "RUSSIA", Brazil: "BRAZIL", "United Kingdom": "UK", France: "FRANCE", Japan: "JAPAN", Australia: "AUSTRALIA", Italy: "ITALY", Germany: "GERMANY", Vatican: "VATICAN", China: "CHINA" };
const delAt = (g: string): number | undefined => {
  const r = roundOf(g);
  if (r < 0) return g === "Taiwan" || g === "Kosovo" || g === "W. Sahara" ? C.r1gone : undefined;
  const cast = CAST_ATLAS[g];
  if (cast && OUT[cast] !== undefined) return OUT[cast];
  return NAMED[g] ?? ROUND_DEL[r];
};
const hiAt = (g: string): number | undefined => {
  const r = roundOf(g);
  return r < 0 ? undefined : ROUND_AT[r] + 2.4;
};
const FINAL4 = ["United States of America", "China", "Germany", "United Kingdom"];

const fillOf = (c: WCountry, t: number) => {
  const g = c.g;
  const base = colorOf(g);
  // hook preview: the never-won-gold half flashes red and dies, then everything comes back for the game
  if (t < C.host + 0.4) {
    const appear = clamp((t - ((c.b[0] / 1920) * 0.7 - 0.45)) / 0.25); // most of the map is already lit on frame 0
    const pre = roundOf(g) === 0 && t >= C.half && t < C.host;
    if (pre) return t < C.half + 0.9 ? mix(base, RED, 0.5 + 0.5 * Math.sin((t - C.half) * 12)) : DEAD;
    return mix(DEAD, base, appear);
  }
  // twist: everyone comes back
  if (t >= C.back) {
    if (g === "Liechtenstein" && t >= C.lie) return GOLD;
    if (g === "Norway" && t >= C.norwayPc) return mix(base, GOLD, 0.7);
    return base;
  }
  if (t >= C.four && FINAL4.includes(g)) return mix(base, GOLD, clamp((t - C.four) / 0.5) * 0.6);
  const d = delAt(g);
  if (d !== undefined && t >= d) return t < d + 0.18 ? "#ffffff" : DEAD;
  const h = hiAt(g);
  if (h !== undefined && t >= h) return mix(base, RED, 0.7 + 0.3 * Math.sin((t - h) * 9));
  return base;
};

// countries still standing (for the counter pill)
const LEFT: [number, number][] = [
  [C.r1gone, 100],
  [C.left51, 51],
  [C.left25, 25],
  [C.left17, 17],
  [C.left14, 14],
  [C.left9, 9],
  [C.four, 4],
];

// ------------------------------------------------------------------ cast (stage)
const ORDER = ["USA", "CANADA", "RUSSIA", "BRAZIL", "UK", "FRANCE", "JAPAN", "AUSTRALIA", "ITALY", "GERMANY", "VATICAN", "CHINA"];
const NAME: Record<string, string> = { USA: "USA", CANADA: "CANADA", RUSSIA: "RUSSIA", BRAZIL: "BRAZIL", UK: "UK", FRANCE: "FRANCE", JAPAN: "JAPAN", AUSTRALIA: "AUSTRALIA", ITALY: "ITALY", GERMANY: "GERMANY", VATICAN: "VATICAN", CHINA: "CHINA", LIECHTENSTEIN: "LIECHTENSTEIN" };
const Panda = (
  <g>
    <circle cx={-62} cy={-80} r={24} fill={INK} />
    <circle cx={62} cy={-80} r={24} fill={INK} />
  </g>
);
const Crown = <path d="M -80 30 L -90 -50 L -45 -10 L 0 -70 L 45 -10 L 90 -50 L 80 30 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
const PROP: Record<string, React.ReactNode> = { USA: Cowboy, CANADA: Toque, RUSSIA: Ushanka, BRAZIL: PartyHat, UK: TopHat, FRANCE: Beret, JAPAN: Headband, AUSTRALIA: CorkHat, ITALY: ChefHat, GERMANY: Clipboard, VATICAN: Halo, CHINA: Panda, LIECHTENSTEIN: null };
const BASE: Record<string, Mood> = { USA: "cool", CANADA: "smug", RUSSIA: "angry", BRAZIL: "happy", UK: "smug", FRANCE: "smug", JAPAN: "shocked", AUSTRALIA: "happy", ITALY: "happy", GERMANY: "cool", VATICAN: "scared", CHINA: "smug", LIECHTENSTEIN: "shocked" };
const ZAP = 0.7;
const OUT: Record<string, number> = {
  VATICAN: mEnd("b_vat") - 0.25,
  BRAZIL: mEnd("b_bra") - 0.25,
  CANADA: mEnd("b_can") - 0.25,
  AUSTRALIA: mEnd("b_aus") - 0.25,
  RUSSIA: mEnd("b_rus") - 0.25,
  JAPAN: C.japanGone,
  ITALY: mEnd("b_ita") - 0.25,
  FRANCE: mEnd("b_fra") - 0.25,
};
const aliveAt = (t: number) => {
  if (t >= C.back) return [...ORDER];
  return ORDER.filter((k) => !(OUT[k] !== undefined && t >= OUT[k] + ZAP));
};
const MOODS: [string, number, number, Mood][] = [
  ["VATICAN", C.vat, mEnd("b_vat"), "crying"],
  ["BRAZIL", C.brazil, mEnd("b_bra"), "crying"],
  ["CANADA", C.canada, mEnd("b_can"), "crying"],
  ["AUSTRALIA", C.australia, mEnd("b_aus"), "angry"],
  ["RUSSIA", C.russia, mEnd("b_rus"), "angry"],
  ["JAPAN", C.japan, C.japanGone, "scared"],
  ["ITALY", C.italy, mEnd("b_ita"), "crying"],
  ["FRANCE", C.france, mEnd("b_fra"), "angry"],
  ["USA", C.usaNum, C.usaPc, "happy"],
  ["CHINA", C.wins, C.back, "angry"],
  ["UK", C.wins, C.back, "crying"],
  ["GERMANY", C.wins, C.back, "shocked"],
  ["USA", C.usaPc, TOT, "shocked"],
  ["CHINA", C.chinaPc, TOT, "crying"],
  ["VATICAN", C.back, C.lie, "happy"],
  ["BRAZIL", C.back, C.lie, "happy"],
];
const moodOf = (k: string, t: number): Mood => {
  let m = BASE[k];
  for (const [w, a, b, x] of MOODS) if (w === k && t >= a && t < b) m = x;
  if (t < C.back && OUT[k] !== undefined && t >= OUT[k] - 0.05) m = "shocked";
  return m;
};

type Slot = { x: number; y: number; s: number };
const slots = (list: string[]): Record<string, Slot> => {
  const r: Record<string, Slot> = {};
  const row = (ks: string[], floor: number, s: number, x0: number, x1: number) =>
    ks.forEach((k, i) => (r[k] = { x: x0 + ((i + 0.5) * (x1 - x0)) / ks.length, y: floor - 196 * s, s }));
  if (list.length <= 5) row(list, 985, Math.min(1.2, 1300 / list.length / 270), 560, 1860);
  else {
    const f = list.filter((_, i) => i % 2 === 0);
    const b = list.filter((_, i) => i % 2 === 1);
    const s = Math.min(0.95, 1300 / f.length / 250);
    row(b, 725, s * 0.85, 560 + 1300 / f.length / 2, 1860 - 1300 / f.length / 2);
    row(f, 990, s, 560, 1860);
  }
  return r;
};
const CHANGES = [...Object.values(OUT).map((x) => x + ZAP), C.back].sort((a, b) => a - b);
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
const LIE_SLOT: Slot = { x: 1210, y: 560, s: 1.2 };

// ------------------------------------------------------------------ camera
type Target = string; // "host" | "wide" | "stage" | cast key | "LIE" | "map:<box>"
const SHOTS: [number, Target][] = [
  [0, "map:world"],
  [C.host - 0.2, "host"],
  [C.raise - 0.1, "wide"],
  [C.find - 0.2, "map:world"],
  [C.ban - 0.2, "map:southasia"],
  [C.mas - 0.2, "map:seasia"],
  [C.vat - 0.2, "VATICAN"],
  [C.lucia - 0.2, "map:caribbean"],
  [C.r1gone - 0.4, "map:world"],
  [C.sgp - 0.2, "map:seasia"],
  [C.india - 0.2, "map:southasia"],
  [C.nk - 0.2, "map:korea"],
  [C.left51 - 0.3, "map:world"],
  [C.jamaica - 0.2, "map:caribbean"],
  [C.brazil - 0.2, "BRAZIL"],
  [C.third + 0.3, "host"],
  [C.denmark - 0.2, "map:europe"],
  [C.left25 - 0.2, "map:world"],
  [C.reminder - 0.2, "host"],
  [C.r4 + 1.2, "map:world"],
  [C.cuba - 0.2, "map:caribbean"],
  [C.austria - 0.2, "map:europe"],
  [C.left17 - 0.2, "map:world"],
  [C.swiss - 0.2, "map:europe"],
  [C.korea - 0.2, "map:korea"],
  [C.finland - 0.2, "map:nordic"],
  [C.brutal - 0.6, "stage"],
  [C.canada - 0.2, "CANADA"],
  [C.neth - 0.2, "map:europe"],
  [C.australia - 0.3, "AUSTRALIA"],
  [C.russia - 0.2, "RUSSIA"],
  [C.left9 - 0.3, "stage"],
  [C.japan - 0.2, "JAPAN"],
  [C.sweden - 0.2, "map:nordic"],
  [C.italy - 0.2, "ITALY"],
  [C.france - 0.2, "FRANCE"],
  [C.four - 0.2, "stage"],
  [C.wins - 0.2, "USA"],
  [C.easy - 0.2, "host"],
  [C.back - 0.2, "map:world"],
  [C.person + 0.4, "stage"],
  [C.lie - 0.3, "map:alps"],
  [C.skier - 1.2, "LIE"],
  [C.so - 0.2, "host"],
  [C.which - 0.2, "wide"],
  [C.next - 0.2, "host"],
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
  if (tg === "stage") return aliveAt(t).length <= 5 ? { cx: 1210, cy: 760, z: 1.3 } : { cx: 1210, cy: 700, z: 1.32 };
  if (tg === "LIE") return { cx: LIE_SLOT.x, cy: LIE_SLOT.y + 40, z: 1.6 };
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
      const kp = inOut(clamp((v - 0.1) / 0.55)); // travel while zoomed out, arrive before pushing in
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
  ["SAINTLUCIA", C.lucia, C.dominica],
  ["DOMINICA", C.dominica, C.r1gone],
  ["SINGAPORE", C.sgp, C.phil],
  ["PHILIPPINES", C.phil, C.india],
  ["INDIA", C.india, C.nk],
  ["NORTHKOREA", C.nk, C.left51],
  ["JAMAICA", C.jamaica, C.brazil],
  ["DENMARK", C.denmark, C.left25],
  ["CUBA", C.cuba, C.austria],
  ["AUSTRIA", C.austria, C.left17],
  ["FINLAND", C.finland, C.left14],
  ["NORWAY", C.norway, C.italy],
  ["LIECHTENSTEIN", C.lie, C.skier],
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
          const [x, y] = PIN[k];
          const o = ease((t - a + 0.2) / 0.3) * clamp((b - t) / 0.3);
          return <circle key={k} cx={x} cy={y} r={(30 + 6 * Math.sin(t * 8)) * inv} fill="none" stroke={GOLD} strokeWidth={7 * inv} opacity={o} />;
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
    {/* olympic rings on the back wall */}
    <g transform="translate(1210 230) scale(1.1)" opacity={0.85}>
      {[
        [-110, 0, "#0081c8"],
        [0, 0, "#ffffff"],
        [110, 0, "#ee334e"],
        [-55, 45, "#fcb131"],
        [55, 45, "#00a651"],
      ].map(([x, y, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r={48} fill="none" stroke={c as string} strokeWidth={12} />
      ))}
    </g>
    <rect x={520} y={725} width={1400} height={420} rx={12} fill="#2d3a72" stroke={INK} strokeWidth={6} />
    <rect x={-800} y={985} width={3520} height={700} fill="#3a2a5e" />
    <rect x={-800} y={985} width={3520} height={14} fill={GOLD} />
  </g>
);

const Char: React.FC<{ k: string; t: number; p: Slot }> = ({ k, t, p }) => {
  const ph = ORDER.indexOf(k) * 1.7;
  const bob = Math.sin(t * 2.2 + ph) * 4;
  const out = OUT[k];
  let sc = 1;
  let rot = 0;
  let flash = 0;
  if (t < C.back && out !== undefined && t >= out) {
    const u = (t - out) / ZAP;
    sc = u < 0.25 ? 1 + 0.25 * (u / 0.25) : 1.25 * Math.max(0, 1 - (u - 0.25) / 0.75);
    rot = 120 * ease(u);
    flash = clamp(1 - u * 1.6);
  }
  const bub = BUBBLES.find((b) => b.who === k && t >= b.at && t < b.at + 0.3);
  const hop = bub ? -16 * Math.sin(((t - bub.at) / 0.3) * Math.PI) : 0;
  const id = `e2h-${k}`;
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

// Liechtenstein walks on for the twist
const LieChar: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.lie - 0.3) return null;
  const a = ease((t - C.lie + 0.3) / 0.6);
  const p = LIE_SLOT;
  const bob = Math.sin(t * 2.4) * 5;
  return (
    <g transform={`translate(${p.x} ${p.y + bob + 260 * (1 - a)}) scale(${p.s})`} opacity={a}>
      <circle r={190} fill={GOLD} opacity={0.25 + 0.1 * Math.sin(t * 4)} />
      <path d="M -28 110 L -34 196 M 28 110 L 34 196" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M -80 40 Q -118 70 -110 112 M 80 40 Q 118 70 110 112" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <clipPath id="e2lie">
        <circle r={100} />
      </clipPath>
      <g clipPath="url(#e2lie)">{FLAGS.LIECHTENSTEIN}</g>
      <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
      <Face mood={t > C.skier ? "happy" : "shocked"} />
      <g transform={`translate(0 ${-150 - 60 * (1 - ease((t - C.lie - 0.6) / 0.4))})`} opacity={ease((t - C.lie - 0.6) / 0.4)}>
        {Crown}
      </g>
      <g transform="translate(0 236)">
        <rect x={-210} y={-26} width={420} height={46} rx={23} fill={INK} />
        <text y={9} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill="#fff">
          LIECHTENSTEIN
        </text>
      </g>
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
            const col = ["#ff4fa3", GOLD, "#3f7fe0", RED][i % 4];
            const px = p.x + Math.cos(a) * r;
            const py = p.y + Math.sin(a) * r;
            return <rect key={i} x={px - 9} y={py - 9} width={18} height={18} fill={col} stroke={INK} strokeWidth={3} transform={`rotate(${u * 300 + i * 30} ${px} ${py})`} />;
          })}
        </g>
      );
    })}
  </g>
);

// crowns + gold counters in the final (world space)
const FINAL_COUNT: [string, number, number][] = [
  ["UK", C.uk, 318],
  ["GERMANY", C.ger, 327],
  ["CHINA", C.china, 330],
  ["USA", C.usaNum, 1232],
];
const FinalCounters: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.uk - 0.2 || t >= C.back) return null;
  return (
    <g>
      {FINAL_COUNT.map(([k, at, v]) => {
        if (t < at) return null;
        const p = slotAt(k, t);
        const roll = Math.round(v * ease((t - at) / (k === "USA" ? 1.1 : 0.6)));
        const win = k === "USA" && t >= C.wins;
        return (
          <g key={k} transform={`translate(${p.x} ${p.y - 265 * p.s}) scale(${p.s})`}>
            <rect x={-110} y={-58} width={220} height={110} rx={30} fill={win ? GOLD : "#fff"} stroke={INK} strokeWidth={7} />
            <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={66} fill={INK}>
              {roll.toLocaleString("en-US")}
            </text>
          </g>
        );
      })}
      {t >= C.wins
        ? (() => {
            const p = slotAt("USA", t);
            const u = ease((t - C.wins) / 0.4);
            return (
              <g transform={`translate(${p.x} ${p.y - 150 * p.s - 80 * (1 - u)}) scale(${p.s * 0.9})`} opacity={u}>
                {Crown}
              </g>
            );
          })()
        : null}
    </g>
  );
};

// ------------------------------------------------------------------ overlays
const RULES: [number, string, string][] = [
  [C.r1 - 0.5, "RULE 1", "NEVER WON GOLD? DELETED."],
  [C.r2 - 0.5, "RULE 2", "FEWER THAN 10 GOLDS? DELETED."],
  [C.r3 - 0.5, "RULE 3", "FEWER THAN 50 GOLDS? DELETED."],
  [C.r4 - 0.5, "RULE 4", "FEWER THAN 100 GOLDS? DELETED."],
  [C.r5 - 0.5, "RULE 5", "FEWER THAN 150 GOLDS? DELETED."],
  [C.r6 - 0.5, "RULE 6", "FEWER THAN 200 GOLDS? DELETED."],
  [C.r7 - 0.5, "RULE 7", "FEWER THAN 300 GOLDS? DELETED."],
  [C.fin - 0.5, "FINAL", "MOST GOLD MEDALS WINS."],
  [C.person - 0.6, "REAL FINAL", "MOST GOLDS PER PERSON."],
];
const RuleCard: React.FC<{ t: number }> = ({ t }) => {
  const i = [...RULES].reverse().findIndex((r) => t >= r[0]);
  if (i < 0 || t >= C.so) return null;
  const [t0, head, line] = RULES[RULES.length - 1 - i];
  const u = inOut((t - t0 - 2.4) / 0.5);
  const slam = ease((t - t0) / 0.22);
  const w = Math.max(head.length * 70, line.length * 44) + 120;
  const dock = { x: 40 + w * 0.25, y: 100, k: 0.5 };
  const x = 960 + (dock.x - 960) * u;
  const y = 470 + (dock.y - 470) * u;
  const k = (1 + (dock.k - 1) * u) * (1.25 - 0.25 * slam);
  return (
    <g>
      {u < 1 ? <rect x={0} y={0} width={1920} height={1080} fill={INK} opacity={0.45 * (1 - u) * slam} /> : null}
      <g transform={`translate(${x} ${y}) scale(${k})`} opacity={slam}>
        <rect x={-w / 2} y={-150} width={w} height={270} rx={34} fill="#fff" stroke={INK} strokeWidth={10} />
        <rect x={-190} y={-200} width={380} height={100} rx={22} fill={head.includes("FINAL") ? GOLD : RED} stroke={INK} strokeWidth={8} />
        <text y={-128} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={head.includes("FINAL") ? INK : "#fff"}>
          {head}
        </text>
        <text y={50} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={74} fill={INK}>
          {line}
        </text>
      </g>
    </g>
  );
};

const LeftPill: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.r1 + 2.4 || t >= C.back) return null;
  let v = 195;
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

// chips: countries named in passing, with their gold count
type Chip = { label: string; at: number; gold: number };
const chip = (label: string, word: string, after: number, gold: number): Chip => ({ label, at: TW(word, after), gold });
const CHIPS: [number, number, number, Chip[]][] = [
  [C.nigeria - 0.3, C.sgp - 0.3, C.r2gone, [chip("NIGERIA", "nigeria", C.r2, 3), chip("PAKISTAN", "pakistan", C.r2, 4), chip("EGYPT", "egypt", C.r2, 9)]],
  [C.mexico - 0.3, C.kenya - 0.3, C.r3gone, [chip("MEXICO", "mexico", C.r3, 13), chip("IRELAND", "ireland", C.r3, 15), chip("ARGENTINA", "argentina", C.r3, 22), chip("NORTH KOREA", "north", C.mexico, 16)]],
  [C.kenya - 0.3, C.brazil - 0.3, mEnd("b_jam") - 0.2, [chip("KENYA", "kenya", C.r3, 39), chip("JAMAICA", "jamaica", C.r3, 27)]],
  [C.nz - 0.3, C.cuba - 0.3, C.r4gone, [chip("NEW ZEALAND", "new", C.r4, 65), chip("POLAND", "poland", C.r4, 80), chip("ROMANIA", "romania", C.r4, 93)]],
  [C.swiss - 0.3, C.finland - 0.3, C.koreaGone, [chip("SWITZERLAND", "switzerland", C.r5, 122), chip("SOUTH KOREA", "south", C.r5, 145)]],
  [C.neth - 0.3, C.australia - 0.4, TW("gone", C.hungary), [chip("NETHERLANDS", "netherlands", C.r6, 174), chip("HUNGARY", "hungary", C.r6, 189)]],
  [C.sweden - 0.3, C.italy - 0.3, C.norwayGone, [chip("SWEDEN", "sweden", C.r7, 224), chip("NORWAY", "norway", C.r7, 229)]],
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
        const w = c.label.length * 24 + 150;
        const cx = x;
        x += w + 14;
        const a = ease((t - c.at) / 0.22);
        if (a <= 0) return null;
        const s = ease((t - strike - i * 0.06) / 0.2);
        return (
          <g key={i} transform={`translate(${cx} 190) scale(${0.85 + 0.15 * a})`} opacity={a}>
            <rect width={w} height={72} rx={36} fill={s > 0 ? "#ffd9d6" : "#fff"} stroke={INK} strokeWidth={5} />
            <circle cx={40} cy={36} r={24} fill={GOLD} stroke={INK} strokeWidth={4} />
            <text x={40} y={47} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={c.gold > 99 ? 22 : 28} fill={INK}>
              {c.gold}
            </text>
            <text x={76} y={48} fontFamily="Poppins" fontWeight={800} fontSize={34} fill={INK}>
              {c.label}
            </text>
            {s > 0 ? <rect x={70} y={32} width={(w - 90) * s} height={9} rx={4} fill={RED} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// info cards (big facts)
type Info = { a: number; b: number; big: string; small?: string; tone?: "gold" | "red" };
const INFO: Info[] = [
  { a: C.since + 1.5, b: C.ban - 0.2, big: "95 COUNTRIES", small: "HAVE NEVER WON OLYMPIC GOLD" },
  { a: C.ban + 1.2, b: M.b_ban[0], big: "170 MILLION PEOPLE", small: "ZERO OLYMPIC MEDALS. ANY COLOR." },
  { a: C.mas + 0.8, b: M.b_mas[0], big: "15 MEDALS", small: "0 GOLD", tone: "red" },
  { a: C.lucia + 1.6, b: C.dominica - 0.2, big: "JULIEN ALFRED", small: "100 M GOLD - PARIS 2024", tone: "gold" },
  { a: C.dominica + 0.9, b: C.r1gone - 0.3, big: "THEA LAFOND", small: "TRIPLE JUMP GOLD - PARIS 2024", tone: "gold" },
  { a: C.phelps - 0.4, b: M.b_sgp[0], big: "BEAT MICHAEL PHELPS", small: "JOSEPH SCHOOLING - RIO 2016", tone: "gold" },
  { a: C.phil + 0.5, b: C.india - 0.2, big: "97 YEARS", small: "WAITING FOR A FIRST GOLD" },
  { a: C.india + 1.2, b: M.b_ind[0], big: "EXACTLY 10", small: "THE BAR IS 10", tone: "gold" },
  { a: C.nk + 2.2, b: C.left51 - 0.2, big: "16 GOLDS", small: "NORTH KOREA SURVIVES THIS ROUND" },
  { a: C.jamaica + 0.8, b: M.b_jam[0], big: "27 GOLDS", small: "USAIN BOLT WON 8 OF THEM" },
  { a: C.denmark + 0.6, b: M.b_den[0], big: "EXACTLY 50", small: "DENMARK SQUEAKS THROUGH", tone: "gold" },
  { a: C.reminder - 0.1, b: C.r4 - 0.6, big: "THE WINNER?", small: "NOT WHO YOU THINK", tone: "gold" },
  { a: C.cuba + 1.6, b: C.honor, big: "CUBA 86 vs INDIA 10", small: "9 MILLION PEOPLE vs 1.4 BILLION" },
  { a: C.austria + 0.6, b: M.b_aut[0], big: "97 GOLDS", small: "3 SHORT", tone: "red" },
  { a: C.finland + 0.4, b: C.left14 - 0.6, big: "146 GOLDS", small: "OUT BY 4", tone: "red" },
  { a: C.soviet - 0.2, b: M.b_rus[0], big: "SOVIET UNION: 473", small: "DOESN'T COUNT FOR RUSSIA", tone: "red" },
  { a: C.winter - 0.4, b: C.italy - 0.2, big: "166 WINTER GOLDS", small: "MORE THAN ANY COUNTRY, EVER", tone: "gold" },
  { a: C.combined - 0.5, b: C.wins - 0.1, big: "1,232 vs 975", small: "USA vs CHINA + GERMANY + UK" },
  { a: C.skier - 0.2, b: mEnd("b_lie") - 0.3, big: "HANNI WENZEL, 1980", small: "BOTH GOLDS. ONE SKIER.", tone: "gold" },
];
const InfoCards: React.FC<{ t: number }> = ({ t }) => {
  const c = INFO.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const a = ease((t - c.a) / 0.25) * clamp((c.b - t) / 0.2);
  const w = Math.max(c.big.length * 52, (c.small ?? "").length * 24) + 110;
  const fill = c.tone === "gold" ? GOLD : c.tone === "red" ? RED : "#fff";
  const ink = c.tone === "red" ? "#fff" : INK;
  return (
    <g transform={`translate(1380 880) scale(${0.85 + 0.15 * a})`} opacity={a}>
      <rect x={-w / 2} y={-105} width={w} height={210} rx={30} fill={fill} stroke={INK} strokeWidth={8} />
      <text y={-2} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={84} fill={ink}>
        {c.big}
      </text>
      {c.small ? (
        <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={38} fill={c.tone ? ink : GREY}>
          {c.small}
        </text>
      ) : null}
    </g>
  );
};

// per-person leaderboard for the twist
const PC_ROWS: [string, string, string, number][] = [
  ["#1", "???", "48.5", C.firstPlace],
  ["#2", "NORWAY", "40.6", C.norwayPc],
  ["#29", "USA", "3.6", C.usaPc],
  ["#69", "CHINA", "0.2", C.chinaPc],
];
const PerPerson: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.usaPc - 0.3 || t >= C.skier - 1.3) return null;
  const a = ease((t - C.usaPc + 0.3) / 0.3) * clamp((C.skier - 1.3 - t) / 0.3);
  const order = [0, 1, 2, 3];
  return (
    <g opacity={a} transform="translate(1250 180)">
      <rect x={-20} y={-40} width={640} height={520} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
      <text x={300} y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>
        GOLDS PER MILLION PEOPLE
      </text>
      {order.map((i) => {
        const [rank, name, val, at] = PC_ROWS[i];
        const ra = ease((t - at) / 0.25);
        if (ra <= 0) return null;
        const reveal = i === 0 && t >= C.lie;
        return (
          <g key={i} transform={`translate(0 ${80 + i * 100})`} opacity={ra}>
            <rect x={10} y={-10} width={580} height={84} rx={20} fill={i === 0 ? GOLD : i === 2 ? "#ffd9d6" : PAPER} stroke={INK} strokeWidth={5} />
            <text x={40} y={47} fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>
              {rank}
            </text>
            <text x={150} y={47} fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>
              {reveal ? "LIECHTENSTEIN" : name}
            </text>
            <text x={570} y={47} textAnchor="end" fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>
              {val}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// speech bubbles (stage characters and countries on the map)
type Bubble = { who: string; at: number; to: number; text: string; map?: string; label?: string };
const bub = (who: string, k: string, text: string, extra = 0.7): Bubble => ({ who, at: M[k][0], to: mEnd(k) + extra, text });
const mbub = (label: string, pin: string, k: string, text: string): Bubble => ({ who: "MAP", map: pin, label, at: M[k][0], to: mEnd(k) + 0.6, text });
const BUBBLES: Bubble[] = [
  mbub("BANGLADESH", "BANGLADESH", "b_ban", "WE'RE... WARMING UP."),
  mbub("MALAYSIA", "MALAYSIA", "b_mas", "FIFTEEN?!"),
  bub("VATICAN", "b_vat", "WE WERE BUSY PRAYING."),
  mbub("SINGAPORE", "SINGAPORE", "b_sgp", "WE BEAT PHELPS!"),
  mbub("INDIA", "INDIA", "b_ind", "EXACTLY TEN. COUNT IT."),
  mbub("JAMAICA", "JAMAICA", "b_jam", "BOLT, RUN!"),
  bub("BRAZIL", "b_bra", "NOT AGAIN..."),
  mbub("DENMARK", "DENMARK", "b_den", "PHEW."),
  mbub("AUSTRIA", "AUSTRIA", "b_aut", "THREE. THREE."),
  bub("CANADA", "b_can", "SORRY."),
  bub("AUSTRALIA", "b_aus", "YOU'RE KIDDING, MATE."),
  bub("RUSSIA", "b_rus", "THOSE WERE MINE."),
  bub("ITALY", "b_ita", "MAMMA MIA."),
  bub("FRANCE", "b_fra", "THIS IS A SCANDAL."),
  bub("USA", "b_usa", "U! S! A!"),
  bub("BRAZIL", "b_back", "WE'RE BACK!"),
  bub("USA", "b_usa2", "TWENTY-WHAT?"),
  bub("LIE", "b_lie", "HELLO? IS IT OUR TURN?"),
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
const Bubbles: React.FC<{ t: number; cam: Cam; mcam: Cam; mapOp: number }> = ({ t, cam, mcam, mapOp }) => (
  <g>
    {BUBBLES.filter((b) => t >= b.at && t < b.to).map((b, i) => {
      let hx: number;
      let hy: number;
      if (b.map) {
        if (mapOp < 0.5) return null;
        [hx, hy] = project(mcam, PIN[b.map][0], PIN[b.map][1]);
      } else {
        const p = b.who === "LIE" ? LIE_SLOT : slotAt(b.who, t);
        if (mapOp > 0.5) return null;
        [hx, hy] = project(cam, p.x, p.y - 100 * p.s);
      }
      const lines = wrap(b.text);
      const head = b.label ? 1 : 0;
      const w = Math.max(...lines.map((l) => l.length), b.label ? b.label.length * 0.7 : 0) * 31 + 70;
      const h = lines.length * 58 + 40 + head * 44;
      const right = hx < 1300;
      const bx = clamp(right ? hx + 60 : hx - 60 - w, 20, 1900 - w);
      const by = clamp(hy - h - 50, 170, 1060 - h); // stay below the docked rule card
      const a = ease((t - b.at) / 0.18) * clamp((b.to - t) / 0.2);
      const tx = right ? bx + 50 : bx + w - 50;
      return (
        <g key={i} opacity={a} transform={`translate(${tx} ${by + h}) scale(${0.8 + 0.2 * a}) translate(${-tx} ${-(by + h)})`}>
          <path d={`M ${tx - 22} ${by + h - 4} L ${clamp(hx, tx - 80, tx + 80)} ${Math.min(hy - 10, by + h + 60)} L ${tx + 22} ${by + h - 4} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={bx} y={by} width={w} height={h} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
          <rect x={tx - 20} y={by + h - 10} width={40} height={12} fill="#fff" />
          {b.label ? (
            <text x={bx + w / 2} y={by + 50} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill={GREY}>
              {b.label}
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

const Pill: React.FC<{ t: number; a: number; b: number; text: string; y?: number; color?: string }> = ({ t, a, b, text, y = 960, color = GOLD }) => {
  if (t < a || t > b) return null;
  const o = ease((t - a) / 0.25) * clamp((b - t) / 0.25);
  return (
    <g transform={`translate(960 ${y}) scale(${0.85 + 0.15 * o})`} opacity={o}>
      <rect x={-text.length * 22 - 50} y={-58} width={text.length * 44 + 100} height={110} rx={55} fill={color} stroke={INK} strokeWidth={8} />
      <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={64} fill={INK}>
        {text}
      </text>
    </g>
  );
};

// hook text
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (t > C.host) return null;
  const txt = t < C.half ? "NO OLYMPIC GOLD?" : t < C.half + 1.2 ? "= DELETED" : t < C.nobody - 0.4 ? "HALF THE PLANET" : "WHO WINS?";
  const at = t < C.half ? 0.3 : t < C.half + 1.2 ? C.half : t < C.nobody - 0.4 ? C.half + 1.2 : C.nobody - 0.4;
  const k = 0.8 + 0.2 * ease((t - at) / 0.2);
  const red = txt.includes("DELETED");
  return (
    <g transform={`translate(960 950) scale(${k})`} opacity={clamp((t - 0.3) / 0.15) * clamp((C.host - t) / 0.2)}>
      <rect x={-txt.length * 30 - 50} y={-80} width={txt.length * 60 + 100} height={130} rx={26} fill={red ? RED : GOLD} stroke={INK} strokeWidth={8} />
      <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={92} fill={red ? "#fff" : INK}>
        {txt}
      </text>
    </g>
  );
};
const Mystery: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.nobody - 0.4 || t > C.host) return null;
  const a = ease((t - C.nobody + 0.4) / 0.3) * clamp((C.host - t) / 0.2);
  return (
    <g transform={`translate(960 ${470 - 30 * a})`} opacity={a}>
      <circle r={150} fill="#11162e" stroke={INK} strokeWidth={10} />
      <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={190} fill="#fff">
        ?
      </text>
      <path d="M -96 -128 L -108 -232 L -48 -172 L 0 -256 L 48 -172 L 108 -232 L 96 -128 Z" fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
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
        return <rect key={i} x={x + Math.sin(u * 3 + i) * 30} y={y} width={16} height={26} fill={[GOLD, "#fff", RED, "#3f7fe0"][i % 4]} stroke={INK} strokeWidth={2} transform={`rotate(${u * 200 + i * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

// outro: which round did your country die in
const Outro: React.FC<{ t: number }> = ({ t }) => {
  if (t < C.which - 0.1 || t > C.next - 0.2) return null;
  const o = ease((t - C.which + 0.1) / 0.3) * clamp((C.next - 0.2 - t) / 0.25);
  return (
    <g opacity={o}>
      <rect x={0} y={0} width={1920} height={1080} fill={INK} opacity={0.6} />
      <text x={960} y={120} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={76} fill="#fff">
        WHICH ROUND DID YOUR COUNTRY DIE IN?
      </text>
      {RULES.slice(0, 7).map(([, h, l], i) => {
        const a = ease((t - C.which - i * 0.15) / 0.25);
        return (
          <g key={i} transform={`translate(${i < 4 ? 120 : 990} ${200 + (i % 4) * 190})`} opacity={a}>
            <rect width={820} height={160} rx={26} fill="#fff" stroke={INK} strokeWidth={6} />
            <rect x={20} y={20} width={210} height={120} rx={18} fill={RED} />
            <text x={125} y={100} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill="#fff">
              {h}
            </text>
            <text x={255} y={96} fontFamily="Poppins" fontWeight={800} fontSize={30} fill={INK}>
              {l.replace(" DELETED.", "")}
            </text>
          </g>
        );
      })}
      <g transform="translate(1400 830)">
        <rect width={410} height={160} rx={26} fill={GOLD} stroke={INK} strokeWidth={6} />
        <text x={205} y={98} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill={INK}>
          COMMENT IT
        </text>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ sound
type Sfx = "pop" | "tick" | "swoosh" | "tap" | "zap" | "ding" | "thud" | "riser" | "boom" | "whoosh";
const VOL: Record<Sfx, number> = { pop: 0.16, tick: 0.1, swoosh: 0.13, tap: 0.12, zap: 0.15, ding: 0.16, thud: 0.22, riser: 0.16, boom: 0.3, whoosh: 0.12 };
const SFX: [number, Sfx][] = (() => {
  const ev: [number, Sfx][] = [];
  for (let i = 0; i < 8; i++) ev.push([i * 0.18, "tap"]);
  ev.push([C.half, "zap"], [C.nobody - 0.4, "thud"]);
  RULES.forEach(([a]) => ev.push([a - 0.05, "swoosh"], [a + 0.15, "thud"]));
  ROUND_DEL.forEach((a) => ev.push([a, "zap"]));
  Object.values(OUT).forEach((a) => ev.push([a, "zap"], [a + 0.1, "thud"]));
  BUBBLES.forEach((b) => ev.push([b.at, "pop"]));
  INFO.forEach((x) => ev.push([x.a, "pop"]));
  CHIPS.forEach(([, , , cs]) => cs.forEach((c) => ev.push([c.at, "tap"])));
  FINAL_COUNT.forEach(([, a]) => ev.push([a, "tick"]));
  PC_ROWS.forEach(([, , , a]) => ev.push([a, "tick"]));
  ev.push([C.wins, "ding"], [C.wins + 0.25, "ding"], [C.back, "swoosh"], [C.lie, "ding"], [C.lie + 0.25, "ding"]);
  // camera moves
  SHOTS.slice(1).forEach(([a]) => ev.push([a, "whoosh"]));
  // build-ups into the big reveals, impacts on cast deletions
  ev.push([C.nobody - 1.5, "riser"], [C.usaNum - 1.4, "riser"], [C.lie - 1.5, "riser"], [C.person - 1.3, "riser"]);
  Object.values(OUT).forEach((a) => ev.push([a + 0.05, "boom"]));
  ev.push([C.lie, "boom"]);
  return ev.sort((a, b) => a[0] - b[0]);
})();

// music bed: ducks under the voice, cuts out for the Liechtenstein reveal, fades at the ends
const bedVol = (fr: number) => {
  const t = fr / GEO2_FPS;
  let a = 0;
  for (let k = -4; k <= 4; k++) a = Math.max(a, (AMP as number[])[fr + k] ?? 0);
  let v = 0.13 * (1 - 0.45 * Math.min(1, a * 1.4));
  v *= clamp(t / 1.0) * clamp((TOT - t) / 2.5);
  v *= 1 - clamp((t - (C.firstPlace - 0.6)) / 0.5) * clamp((C.lie + 0.8 - t) / 0.5);
  return v;
};

// ------------------------------------------------------------------ main
export const GeoEp2: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  const t = f / GEO2_FPS;
  if (!ready) return <AbsoluteFill style={{ background: PAPER }} />;
  const { stage: cam, map: mcam, mapOp } = cameras(t);
  const talk = (AMP as number[])[f] ?? 0;
  const live = aliveAt(t);
  const zapping = Object.keys(OUT).filter((k) => t < C.back && t >= OUT[k] && t < OUT[k] + ZAP);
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
          <LieChar t={t} />
          <Host x={HOST.x} y={HOST.y + Math.sin(t * 1.8) * 3} s={HOST.s} talk={talk} label={false} />
          <Particles t={t} />
          <FinalCounters t={t} />
        </g>
        {mapOp > 0 ? (
          <g opacity={mapOp}>
            <MapView t={t} cam={mcam} />
          </g>
        ) : null}
        <Hook t={t} />
        <Mystery t={t} />
        <LeftPill t={t} />
        <Chips t={t} />
        <InfoCards t={t} />
        <PerPerson t={t} />
        <Pill t={t} a={C.find} b={C.r1 - 0.7} text="FIND YOUR COUNTRY" />
        <Pill t={t} a={C.back} b={C.person - 0.6} text="EVERYONE IS BACK" />
        <Outro t={t} />
        <Bubbles t={t} cam={cam} mcam={mcam} mapOp={mapOp} />
        <Stamps t={t} cam={cam} />
        <Confetti t={t} at={C.wins} />
        <Confetti t={t} at={C.lie + 0.3} />
        <RuleCard t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/geo-ep2-vo.wav")} volume={1} /> : null}
      {audio ? <Audio src={staticFile("geo/bed.wav")} volume={bedVol} /> : null}
      {audio
        ? SFX.map(([at, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(at * GEO2_FPS))} durationInFrames={30}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
