// Geo Short 3 (vertical): "Delete the Equator, and thirteen countries go with it." The red line draws across the map,
// the camera rides along it while the named countries vanish, then the 800M counter, 1-in-10 people, and the comment game
// (save one country). Ends on the full map so it loops into frame 0.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short3-words.json";
import WORLD from "./world.json";
import { FLAGS, Host, INK } from "./GeoCast";

export const GS3_FPS = 30;
export const GS3_FRAMES = Math.ceil(25.5 * GS3_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TW = (w: string, after = 0) => {
  const x = WORDS.find((y) => y[1] >= after - 0.05 && n(y[0]).startsWith(n(w)));
  if (!x) throw new Error(`no word ${w}`);
  return x[1];
};
const RED = "#e8423a";
const GOLD = "#f5c518";
const DEAD = "#3b4263";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const WC = WORLD.c as { n: string; g: string; d: string; lo: string; b: number[] }[];
const EQ_Y = WORLD.eq as number;

const T = {
  countries: TW("countries"),
  brazil: TW("brazil"),
  indonesia: TW("indonesia"),
  kenya: TW("kenya"),
  colombia: TW("colombia"),
  ecuador: TW("ecuador"),
  restGone: TW("gone", TW("literally")),
  million: TW("800"),
  humans: TW("about", 11),
  erased: TW("erased"),
  save: TW("but", 14.5),
  comment: TW("comment"),
  most: TW("most", 18),
  choose: TW("choose"),
  wins: TW("wins"),
  end: 25.5,
};
const NAMED: [string, number, [number, number]][] = [
  ["Brazil", T.brazil, [690, 640]],
  ["Indonesia", T.indonesia, [1560, 620]],
  ["Kenya", T.kenya, [1158, 604]],
  ["Colombia", T.colombia, [585, 585]],
  ["Ecuador", T.ecuador, [552, 612]],
];
const EQ13 = ["Ecuador", "Colombia", "Brazil", "São Tomé and Principe", "Gabon", "Congo", "Dem. Rep. Congo", "Uganda", "Kenya", "Somalia", "Maldives", "Indonesia", "Kiribati"];
const goneAt = (g: string) => {
  const m = NAMED.find(([k]) => k === g);
  return m ? m[1] + 0.45 : T.restGone + 0.3;
};
const RESET = T.wins + 0.6; // map comes back so the end matches frame 0

const fillOf = (c: { g: string }, t: number) => {
  const base = colorOf(c.g);
  if (t >= RESET || !EQ13.includes(c.g)) return base;
  const g = goneAt(c.g);
  if (t >= g) return t < g + 0.15 ? "#fff" : DEAD;
  if (t >= T.countries - 0.2) return Math.sin(t * 10) > 0 ? RED : base;
  return base;
};

type Cam = { cx: number; cy: number; z: number };
const lerp = (a: Cam, b: Cam, u: number): Cam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  return { cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, z };
};
const WIDE: Cam = { cx: 1000, cy: 600, z: 1.45 };
const SHOTS: [number, Cam][] = [
  [0, WIDE],
  ...NAMED.map(([, at, [x, y]]): [number, Cam] => [at - 0.25, { cx: x, cy: y, z: 2.6 }]),
  [T.restGone - 0.1, { cx: 1050, cy: 615, z: 1.6 }],
  [T.save - 0.2, WIDE],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  if (i === 0) return { ...WIDE, z: WIDE.z * (1 + 0.03 * t) };
  const A = SHOTS[i - 1][1];
  const B = SHOTS[i][1];
  const u = inOut((t - SHOTS[i][0]) / 0.5);
  // far jumps pull back mid-move so the pan stays readable
  const far = Math.hypot(B.cx - A.cx, B.cy - A.cy) > 350;
  const c = lerp(A, B, u);
  return far ? { ...c, z: c.z * (1 - 0.45 * Math.sin(Math.PI * u)) } : c;
};

const MapLayer: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const hi = cam.z >= 2.5;
  // the line draws from frame 0 (already a third across, so the first frame moves), retracts at the loop point
  const draw = t >= RESET ? 1 - clamp((t - RESET) / 0.5) : clamp(0.42 + t / 2.2); // reaches mid-screen on frame 0
  const glow = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <g transform={`translate(540 1000) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2a6fb0" />
      {WC.map((c, i) => (
        <path key={i} d={hi ? c.d : c.lo} fill={fillOf(c, t)} stroke={INK} strokeWidth={1.6 / cam.z} strokeLinejoin="round" />
      ))}
      {draw > 0 ? (
        <g>
          <line x1={20} x2={20 + 1880 * draw} y1={EQ_Y} y2={EQ_Y} stroke={RED} strokeWidth={(14 + 6 * glow) / cam.z} opacity={0.35} strokeLinecap="round" />
          <line x1={20} x2={20 + 1880 * draw} y1={EQ_Y} y2={EQ_Y} stroke={RED} strokeWidth={5 / cam.z} strokeLinecap="round" />
        </g>
      ) : null}
      {NAMED.map(([k, at, [x, y]]) => {
        const u = t - at - 0.45;
        if (u < 0 || u > 1.1 || t >= RESET) return null;
        const a = ease(u / 0.15) * clamp((1.1 - u) / 0.3);
        return (
          <g key={k} transform={`translate(${x} ${y - 40 / cam.z}) rotate(-8) scale(${(1 / cam.z) * (1.3 - 0.3 * ease(u / 0.15))})`} opacity={a}>
            <rect x={-120} y={-44} width={240} height={88} rx={14} fill="#fff" stroke={RED} strokeWidth={9} />
            <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill={RED}>
              GONE
            </text>
          </g>
        );
      })}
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
const Badge: React.FC<{ text: string; sub?: string; fill?: string; ink?: string }> = ({ text, sub, fill = INK, ink = GOLD }) => (
  <g>
    <rect x={-(text.length * 56 + 90) / 2} y={-80} width={text.length * 56 + 90} height={sub ? 190 : 140} rx={34} fill={fill} stroke={INK} strokeWidth={8} />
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

// 800 million counter
const Counter: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.million - 0.2 || t >= T.humans) return null;
  const v = Math.round(800 * ease((t - T.million + 0.2) / 1.1));
  return (
    <Pop t={t} a={T.million - 0.2} b={T.humans} y={470}>
      <Badge text={`${v}M+`} sub="PEOPLE ON THE LINE" />
    </Pop>
  );
};

// 1 in 10 humans
const Person: React.FC<{ x: number; red: boolean; gone: number }> = ({ x, red, gone }) => (
  <g transform={`translate(${x} 0)`} opacity={red ? 1 - 0.85 * gone : 1}>
    <circle cy={-48} r={22} fill={red ? RED : "#fff"} stroke={INK} strokeWidth={6} />
    <path d="M -30 40 Q -30 -16 0 -16 Q 30 -16 30 40 Z" fill={red ? RED : "#fff"} stroke={INK} strokeWidth={6} />
  </g>
);
const OneInTen: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.humans - 0.2 || t >= T.save - 0.2) return null;
  const gone = ease((t - T.erased) / 0.4);
  return (
    <Pop t={t} a={T.humans - 0.2} b={T.save - 0.2} y={470}>
      <rect x={-480} y={-150} width={960} height={290} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <text y={-88} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={54} fill={INK}>
        1 IN 10 HUMANS
      </text>
      <g transform="translate(-396 60)">
        {Array.from({ length: 10 }, (_, i) => (
          <Person key={i} x={i * 88} red={i === 6} gone={gone} />
        ))}
      </g>
    </Pop>
  );
};

// comment card cycling countries
const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.comment - 0.2 || t >= T.choose - 0.1) return null;
  const opts: [string, string][] = [
    ["BRAZIL", "Brazil"],
    ["INDONESIA", "Indonesia"],
    ["KENYA", "Kenya"],
  ];
  const [k, nm] = opts[Math.max(0, Math.min(2, Math.floor((t - T.comment) / 0.7)))];
  const flag = FLAGS[k];
  return (
    <Pop t={t} a={T.comment - 0.2} b={T.choose - 0.1} y={520}>
      <rect x={-450} y={-130} width={900} height={260} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <circle cx={-350} cy={-40} r={44} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
      <text x={-290} y={-52} fontFamily="Poppins" fontWeight={800} fontSize={40} fill="#6b7280">
        @you
      </text>
      <text x={-290} y={-6} fontFamily="Poppins" fontWeight={800} fontSize={34} fill="#6b7280">
        just now
      </text>
      <g transform="translate(-330 70) scale(0.48)">
        <clipPath id="s3f">
          <circle r={100} />
        </clipPath>
        {flag ? <g clipPath="url(#s3f)">{flag}</g> : <circle r={100} fill={GOLD} />}
        <circle r={100} fill="none" stroke={INK} strokeWidth={10} />
      </g>
      <text x={-260} y={88} fontFamily="Poppins" fontWeight={800} fontSize={64} fill={INK}>
        {`Save ${nm}`}
      </text>
      <rect x={-250 + (nm.length + 5) * 40} y={44} width={6} height={56} fill={INK} opacity={Math.floor(t * 4) % 2} />
    </Pop>
  );
};

const HostEnd: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.choose - 0.2 || t >= RESET) return null;
  const a = ease((t - T.choose + 0.2) / 0.3) * clamp((RESET - t) / 0.3);
  return (
    <g opacity={a}>
      <rect width={1080} height={1920} fill="rgba(27,31,46,0.5)" />
      <g transform={`translate(540 ${1180 + 80 * (1 - a)}) scale(1.8)`}>
        <Host x={0} y={0} label={false} talk={Math.abs(Math.sin(t * 14))} eq={1} />
      </g>
    </g>
  );
};

const CAPS: [string, number, string, boolean?][] = [
  ["delete", 0, "DELETE THE EQUATOR", true],
  ["13", 1, "13 COUNTRIES"],
  ["brazil", 3, "BRAZIL: GONE", true],
  ["indonesia", 4, "INDONESIA: GONE", true],
  ["kenya", 5, "KENYA"],
  ["colombia", 6, "COLOMBIA"],
  ["ecuador", 6.5, "ECUADOR"],
  ["literally", 7, "NAMED AFTER IT"],
  ["gone", 8.5, "ALL GONE", true],
  ["erased", 13, "ERASED BY ONE LINE", true],
  ["save", 15, "SAVE ONE", true],
  ["just", 16, "JUST ONE"],
  ["comment", 16.8, "COMMENT A COUNTRY", true],
  ["most", 18, "MOST COMMENTS = SAVED"],
  ["pin", 20, "WINNER PINNED TOMORROW"],
  ["choose", 21, "CHOOSE FAST", true],
  ["equator", 23.5, "THE EQUATOR WINS", true],
];
const CAP_T = CAPS.map(([w, after]) => TW(w, after));
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAP_T.forEach((x, j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0 || t >= RESET) return null;
  const [, , txt, hot] = CAPS[i];
  const k = 0.85 + 0.15 * ease((t - CAP_T[i] + 0.05) / 0.12);
  return (
    <g transform={`translate(540 1600) scale(${k})`}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={txt.length > 16 ? 74 : txt.length > 12 ? 92 : 112} fill={hot ? GOLD : "#fff"} stroke={INK} strokeWidth={16} paintOrder="stroke">
        {txt}
      </text>
    </g>
  );
};

type Sfx = "pop" | "zap" | "tick" | "thud" | "swoosh" | "ding" | "whoosh" | "boom" | "riser";
const VOL: Record<Sfx, number> = { pop: 0.15, zap: 0.15, tick: 0.1, thud: 0.2, swoosh: 0.12, ding: 0.14, whoosh: 0.12, boom: 0.28, riser: 0.14 };
const SFX: [number, Sfx][] = [
  [0, "riser"],
  [T.countries - 0.2, "thud"],
  ...NAMED.flatMap(([, at]): [number, Sfx][] => [[at - 0.25, "whoosh"], [at + 0.45, "zap"]]),
  [T.restGone + 0.3, "boom"],
  [T.million, "tick"],
  [T.erased, "zap"],
  [T.save - 0.2, "swoosh"],
  [T.comment - 0.2, "pop"],
  [T.choose - 0.2, "thud"],
  [RESET, "whoosh"],
];

export const GeoShort3: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  const t = f / GS3_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#tf3)" />
        <defs>
          <linearGradient id="tf3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Pop t={t} a={T.countries - 0.2} b={T.brazil - 0.1} y={330}>
          <Badge text="13 COUNTRIES" />
        </Pop>
        <Counter t={t} />
        <OneInTen t={t} />
        <CommentCard t={t} />
        <HostEnd t={t} />
        <Caption t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short3-vo.wav")} /> : null}
      {audio
        ? SFX.map(([at, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(at * GS3_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
