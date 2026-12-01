// Geo Short 5 (vertical): "What if every country that touches the ocean got deleted?" Standalone (not a series).
// Every coastal country goes dark at "deleted"; the 44 landlocked countries survive (Wikipedia, "Landlocked country":
// 44 countries + Kosovo, which the map also shows). Beats: the giants gone, Kazakhstan, Bolivia + Paraguay,
// Liechtenstein (doubly landlocked), then the comment game. The map resets at the end so it loops into frame 0.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short5-words.json";
import WORLD from "./world.json";
import { INK } from "./GeoCast";
import { FlagFill, useFlags } from "./MapFlags";

export const GS5_FPS = 30;
export const GS5_FRAMES = Math.ceil(24.4 * GS5_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TW = (w: string, after = 0) => {
  const x = WORDS.find((y) => y[1] >= after - 0.05 && (/^[0-9]+$/.test(n(w)) ? n(y[0]) === n(w) : n(y[0]).startsWith(n(w))));
  if (!x) throw new Error(`no word ${w}`);
  return x[1];
};
const RED = "#e8423a";
const GOLD = "#f5c518";
const DEAD = "#3b4263";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type WCountry = { n: string; g: string; d: string; lo: string; b: number[] };
const WC = (WORLD.c as WCountry[]).map((c, i) => ({ ...c, r: rnd(i + 11) }));

// landlocked (map names): the 44 countries plus Kosovo
const LAND = new Set([
  "Afghanistan", "Andorra", "Armenia", "Austria", "Azerbaijan", "Belarus", "Bhutan", "Bolivia", "Botswana", "Burkina Faso", "Burundi",
  "Central African Rep.", "Chad", "Czechia", "eSwatini", "Ethiopia", "Hungary", "Kazakhstan", "Kosovo", "Kyrgyzstan", "Laos", "Lesotho",
  "Liechtenstein", "Luxembourg", "Malawi", "Mali", "Moldova", "Mongolia", "Nepal", "Niger", "Macedonia", "Paraguay", "Rwanda", "San Marino",
  "Serbia", "Slovakia", "S. Sudan", "Switzerland", "Tajikistan", "Turkmenistan", "Uganda", "Uzbekistan", "Vatican", "Zambia", "Zimbabwe",
]);

const T = {
  ocean: TW("ocean"),
  deleted: TW("deleted"),
  all: TW("all"),
  usa: TW("usa"),
  china: TW("china"),
  russia: TW("russia"),
  brazil: TW("brazil"),
  only: TW("only"),
  kaz: TW("kazakhstan"),
  ninth: TW("9th", 11),
  bolivia: TW("bolivia"),
  left: TW("left", 15),
  lie: TW("liechtenstein"),
  even: TW("even", 18.5),
  did: TW("did"),
  comment: TW("comment"),
  end: 24.4,
};
const RESET = T.comment + 0.75; // the map comes back so the last frame matches frame 0
const goneAt = (c: { r: number }) => T.deleted + 0.05 + c.r * 0.9; // the coast goes dark in a quick wave

// centers (map space); Russia and the USA need overrides (their bounding boxes wrap / include Alaska)
const BB: Record<string, number[]> = {};
WC.forEach((c) => {
  const b = BB[c.n];
  BB[c.n] = b ? [Math.min(b[0], c.b[0]), Math.min(b[1], c.b[1]), Math.max(b[2], c.b[2]), Math.max(b[3], c.b[3])] : [...c.b];
});
const CTR: Record<string, [number, number]> = { "United States of America": [450, 345], Russia: [1300, 225] };
const ctr = (k: string): [number, number] => CTR[k] ?? [(BB[k][0] + BB[k][2]) / 2, (BB[k][1] + BB[k][3]) / 2];

const fillOf = (c: (typeof WC)[number], t: number) => {
  const base = colorOf(c.g);
  if (t >= RESET || t < T.deleted) {
    // frame 0 and the loop point: the coast is flashing red, the landlocked countries sit still
    if (LAND.has(c.n)) return base;
    return Math.sin(t * 9 + 1.2) > 0 ? RED : base;
  }
  if (LAND.has(c.n)) {
    // survivors: bright, a gold pulse while "only 44 survive"
    if (t >= T.only - 0.1 && t < T.kaz) return Math.sin((t - T.only) * 7) > 0 ? GOLD : base;
    return base;
  }
  const g = goneAt(c);
  if (t >= g) return t < g + 0.12 ? "#fff" : DEAD;
  return Math.sin(t * 18) > 0 ? RED : base;
};

type Cam = { cx: number; cy: number; z: number };
const lerpCam = (a: Cam, b: Cam, u: number): Cam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  return { cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, z };
};
const WIDE: Cam = { cx: 990, cy: 500, z: 0.66 }; // nearly the whole world across the phone (Alaska and NZ just off the edges)
const at = (k: string, z: number): Cam => {
  const [cx, cy] = ctr(k);
  return { cx, cy, z };
};
const SHOTS: [number, Cam][] = [
  [0, WIDE],
  [T.usa - 0.25, at("United States of America", 2.0)],
  [T.china - 0.3, { cx: 1100, cy: 330, z: 0.85 }], // China, Russia (and Brazil below) in one wider frame
  [T.brazil - 0.3, { cx: 900, cy: 520, z: 0.62 }],
  [T.only - 0.3, WIDE],
  [T.kaz - 0.25, at("Kazakhstan", 3.6)],
  [T.bolivia - 0.25, { cx: 642, cy: 720, z: 6.0 }],
  [T.lie - 0.3, { cx: 1003, cy: 323, z: 32 }], // the Alps: Switzerland, Austria and the tiny one between them
  [T.did - 0.3, WIDE],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  if (i === 0) return { ...WIDE, z: WIDE.z * (1 + 0.02 * t) };
  const A = SHOTS[i - 1][1];
  const B = SHOTS[i][1];
  const u = inOut((t - SHOTS[i][0]) / 0.6);
  const c = lerpCam(A, B, u);
  // big zoom changes pull through a mid zoom so the move reads instead of smearing
  const far = Math.hypot(B.cx - A.cx, B.cy - A.cy) * Math.min(A.z, B.z) > 500;
  return far ? { ...c, z: c.z * (1 - 0.5 * Math.sin(Math.PI * u)) } : c;
};

const GONE: [string, number][] = [
  ["United States of America", T.usa + 0.55],
  ["China", T.china],
  ["Russia", T.russia],
  ["Brazil", T.brazil],
];
const Stamp: React.FC<{ x: number; y: number; z: number; u: number; text: string; color: string; s?: number }> = ({ x, y, z, u, text, color, s = 1 }) => {
  const a = ease(u / 0.12) * clamp((1.6 - u) / 0.3);
  if (a <= 0) return null;
  const w = text.length * 46 + 70;
  return (
    <g transform={`translate(${x} ${y}) rotate(-8) scale(${(s / z) * (1.3 - 0.3 * ease(u / 0.15))})`} opacity={a}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={14} fill="#fff" stroke={color} strokeWidth={9} />
      <text y={23} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={62} fill={color}>
        {text}
      </text>
    </g>
  );
};

const MapLayer: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const hi = cam.z >= 2.5;
  const shake = t > T.deleted && t < T.deleted + 0.35 ? Math.sin(t * 90) * 10 : 0;
  const [lx, ly] = ctr("Liechtenstein");
  const lieA = ease((t - T.lie) / 0.3) * clamp((T.did - 0.3 - t) / 0.3);
  return (
    <g transform={`translate(${540 + shake} 1000) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      <rect x={-600} y={-600} width={3200} height={2400} fill="#2a6fb0" />
      {WC.map((c, i) => (
        <path key={i} d={hi ? c.d : c.lo} fill={fillOf(c, t)} stroke={INK} strokeWidth={1.4 / cam.z} strokeLinejoin="round" />
      ))}
      {/* the survivors wear their flags from "only 44 survive" until the loop reset */}
      {t >= T.only - 0.1 && t < RESET
        ? WC.map((c, i) => (LAND.has(c.n) ? <FlagFill key={`f${i}`} c={c} i={i} hi={hi} prefix="s5" opacity={ease((t - T.only + 0.1) / 0.4) * clamp((RESET - t) / 0.3)} stroke={INK} strokeWidth={1.4 / cam.z} /> : null))
        : null}
      {/* Switzerland and Austria outlined gold: Liechtenstein's only neighbours, both landlocked too */}
      {lieA > 0
        ? WC.filter((c) => c.n === "Switzerland" || c.n === "Austria").map((c, i) => (
            <path key={`n${i}`} d={c.d} fill="none" stroke={GOLD} strokeWidth={5 / cam.z} opacity={lieA * (0.6 + 0.4 * Math.sin(t * 8))} />
          ))
        : null}
      {lieA > 0 ? (
        <g opacity={lieA}>
          <circle cx={lx} cy={ly} r={(26 + 5 * Math.sin(t * 8)) / cam.z} fill="none" stroke={GOLD} strokeWidth={8 / cam.z} />
          <circle cx={lx} cy={ly} r={9 / cam.z} fill={GOLD} stroke={INK} strokeWidth={3 / cam.z} />
          <g transform={`translate(${lx} ${ly - 60 / cam.z}) scale(${1 / cam.z})`}>
            <rect x={-250} y={-58} width={500} height={84} rx={42} fill={INK} stroke={GOLD} strokeWidth={6} />
            <text y={0} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={50} fill={GOLD}>
              LIECHTENSTEIN
            </text>
            <path d="M -16 26 L 0 50 L 16 26 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
          </g>
        </g>
      ) : null}
      {t < RESET
        ? GONE.map(([k, a]) => {
            const [x, y] = ctr(k);
            return <Stamp key={k} x={x} y={y} z={cam.z} u={t - a} text="GONE" color={RED} s={k === "United States of America" ? 1 : 0.8} />;
          })
        : null}
      {t < RESET ? <Stamp x={ctr("Kazakhstan")[0]} y={ctr("Kazakhstan")[1]} z={cam.z} u={(t - T.kaz - 0.5) / 1.6} text="SURVIVES" color="#2fb36b" /> : null}
      {t < RESET ? <Stamp x={ctr("Bolivia")[0]} y={ctr("Bolivia")[1] - 6} z={cam.z} u={(t - T.bolivia - 0.2) / 1.6} text="BOLIVIA" color="#2fb36b" s={0.85} /> : null}
      {t < RESET ? <Stamp x={ctr("Paraguay")[0] + 4} y={ctr("Paraguay")[1] + 6} z={cam.z} u={(t - T.bolivia - 0.5) / 1.6} text="PARAGUAY" color="#2fb36b" s={0.85} /> : null}
    </g>
  );
};

const Pop: React.FC<{ t: number; a: number; b: number; y: number; children: React.ReactNode }> = ({ t, a, b, y, children }) => {
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.2) * clamp((b - t) / 0.2);
  return (
    <g transform={`translate(540 ${y + 40 * (1 - o)}) scale(${0.85 + 0.15 * o})`} opacity={o}>
      {children}
    </g>
  );
};
const Badge: React.FC<{ text: string; sub?: string; fill?: string; ink?: string }> = ({ text, sub, fill = INK, ink = GOLD }) => {
  const w = Math.max(text.length * 56, (sub ?? "").length * 25) + 90;
  return (
    <g>
      <rect x={-w / 2} y={-80} width={w} height={sub ? 190 : 140} rx={34} fill={fill} stroke={INK} strokeWidth={8} />
      <text y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={86} fill={ink}>
        {text}
      </text>
      {sub ? (
        <text y={78} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={40} fill="#fff">
          {sub}
        </text>
      ) : null}
    </g>
  );
};

// countries-left counter racing from 196 to 44 while the coast goes dark
const Counter: React.FC<{ t: number }> = ({ t }) => {
  const v = Math.round(196 - 152 * clamp((t - T.deleted) / 1.0));
  return (
    <Pop t={t} a={T.deleted - 0.1} b={T.usa - 0.3} y={420}>
      <Badge text={`${v} LEFT`} sub="COUNTRIES STILL STANDING" />
    </Pop>
  );
};

// the comment game
const COMMENTS = ["Mongolia survived", "Canada... gone", "Switzerland survived", "India... gone", "Bolivia survived"];
const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const i = Math.max(0, Math.floor((t - T.did) / 0.55)) % COMMENTS.length;
  const txt = COMMENTS[i];
  const typed = txt.slice(0, Math.ceil(clamp(((t - T.did) % 0.55) / 0.3) * txt.length));
  return (
    <Pop t={t} a={T.did - 0.2} b={RESET} y={460}>
      <rect x={-450} y={-130} width={900} height={260} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <circle cx={-350} cy={-40} r={44} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
      <text x={-290} y={-52} fontFamily="Poppins" fontWeight={800} fontSize={40} fill="#6b7280">
        @you
      </text>
      <text x={-290} y={-6} fontFamily="Poppins" fontWeight={800} fontSize={34} fill="#6b7280">
        just now
      </text>
      <text x={-390} y={88} fontFamily="Poppins" fontWeight={800} fontSize={60} fill={INK}>
        {typed}
        {Math.floor(t * 4) % 2 ? "|" : ""}
      </text>
    </Pop>
  );
};

const CAPS: [string, number, string, boolean?][] = [
  ["every", 0, "TOUCHES THE OCEAN?", true],
  ["deleted", 1.5, "= DELETED", true],
  ["all", 2.8, "ALL OF THEM"],
  ["usa", 3.8, "USA: GONE", true],
  ["china", 5, "CHINA"],
  ["russia", 5.6, "RUSSIA"],
  ["brazil", 6, "BRAZIL: GONE", true],
  ["only", 7, "ONLY 44 SURVIVE", true],
  ["kazakhstan", 9.5, "KAZAKHSTAN SURVIVES", true],
  ["9th", 11, "9TH BIGGEST ON EARTH"],
  ["bolivia", 13, "BOLIVIA + PARAGUAY"],
  ["all", 14.8, "ALL THAT'S LEFT", true],
  ["liechtenstein", 16.9, "LIECHTENSTEIN"],
  ["even", 18.5, "NEIGHBORS: LANDLOCKED TOO", true],
  ["did", 20.8, "DID YOURS SURVIVE?", true],
  ["comment", 22.2, "COMMENT YOUR COUNTRY", true],
];
const CAP_T = CAPS.map(([w, after]) => TW(w, after));
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAP_T.forEach((x, j) => {
    if (t >= x - 0.05) i = j;
  });
  if (t < 0.05 || t >= RESET) i = 0; // frame 0's caption, and the same caption at the loop point so the seam is invisible
  if (i < 0) return null;
  const [, , txt, hot] = CAPS[i];
  const k = 0.85 + 0.15 * ease((t - Math.max(0, CAP_T[i]) + 0.05) / 0.12);
  return (
    <g transform={`translate(540 1600) scale(${k})`}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={txt.length > 20 ? 68 : txt.length > 14 ? 86 : 108} fill={hot ? GOLD : "#fff"} stroke={INK} strokeWidth={16} paintOrder="stroke">
        {txt}
      </text>
    </g>
  );
};

type Sfx = "pop" | "zap" | "tick" | "thud" | "swoosh" | "ding" | "whoosh" | "boom" | "riser";
const VOL: Record<Sfx, number> = { pop: 0.25, zap: 0.25, tick: 0.17, thud: 0.33, swoosh: 0.2, ding: 0.23, whoosh: 0.2, boom: 0.45, riser: 0.23 };
const SFX: [number, Sfx][] = [
  [0, "riser"],
  [T.deleted - 0.05, "boom"],
  ...Array.from({ length: 6 }, (_, i): [number, Sfx] => [T.deleted + 0.1 + i * 0.15, "zap"]),
  ...GONE.map(([, a]): [number, Sfx] => [a, "thud"]),
  ...SHOTS.slice(1).map(([a]): [number, Sfx] => [a, "whoosh"]),
  [T.only, "ding"],
  [T.kaz + 0.5, "ding"],
  [T.bolivia + 0.2, "pop"],
  [T.bolivia + 0.5, "pop"],
  [T.lie, "ding"],
  [T.did - 0.2, "pop"],
  [RESET, "whoosh"],
];

export const GeoShort5: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  useFlags([...LAND]);
  const f = useCurrentFrame();
  const t = f / GS5_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#tf5)" />
        <defs>
          <linearGradient id="tf5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Counter t={t} />
        <Pop t={t} a={T.only - 0.1} b={T.kaz - 0.2} y={420}>
          <Badge text="44 SURVIVE" sub="ONLY THE LANDLOCKED" />
        </Pop>
        <Pop t={t} a={T.ninth - 0.1} b={T.bolivia - 0.2} y={420}>
          <Badge text="9TH BIGGEST" sub="COUNTRY ON EARTH" fill="#2fb36b" ink="#fff" />
        </Pop>
        <Pop t={t} a={T.left - 0.2} b={T.lie - 0.3} y={420}>
          <Badge text="2 OF 35" sub="COUNTRIES IN THE AMERICAS SURVIVE" />
        </Pop>
        <Pop t={t} a={T.even - 0.1} b={T.did - 0.3} y={420}>
          <Badge text="DOUBLY LANDLOCKED" sub="ONLY 2 ON EARTH (+ UZBEKISTAN)" fill={GOLD} ink={INK} />
        </Pop>
        <CommentCard t={t} />
        <Caption t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short5-vo.wav")} /> : null}
      {audio
        ? SFX.map(([a, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(a * GS5_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
