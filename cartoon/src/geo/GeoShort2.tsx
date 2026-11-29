// Geo Short 2 (vertical): Day 2 of "You choose which country gets deleted". North Korea (the Day 1 vote) is deleted,
// then the twist: from now on comments SAVE countries and half the map goes tomorrow.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short2-words.json";
import WORLD from "./world.json";
import { Host, INK } from "./GeoCast";

export const GS2_FPS = 30;
export const GS2_FRAMES = Math.ceil(19.0 * GS2_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TW = (w: string, after = 0) => {
  const x = WORDS.find((y) => y[1] >= after - 0.05 && n(y[0]) === n(w));
  if (!x) throw new Error(`no word ${w}`);
  return x[1];
};
const RED = "#e8423a";
const GOLD = "#f5c518";
const GREEN = "#2fb36b";
const DEAD = "#3b4263";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const WC = (WORLD.c as { n: string; d: string; lo: string; b: number[] }[]).map((c, i) => ({ ...c, col: COLORS[Math.floor(rnd(i + 3) * COLORS.length)], r: rnd(i + 17) }));
const NK = WC.findIndex((c) => c.n === "North Korea");
const NKC = { x: (WC[NK].b[0] + WC[NK].b[2]) / 2, y: (WC[NK].b[1] + WC[NK].b[3]) / 2 };

const T = {
  so: TW("so"),
  gone: TW("gone"),
  but: TW("but"),
  flips: TW("flips."),
  your: TW("your"),
  save: TW("save"),
  tomorrow: TW("tomorrow,"),
  fewest: TW("fewest"),
  gone2: TW("gone.", 12),
  comment: TW("comment", 12.5),
  because: TW("because"),
  next: TW("next."),
  day: TW("day", 16),
};
const DEL = T.so + 0.45; // North Korea deleted ("...so I did.")
// a random half, shown as "at risk" (not a real result: tomorrow's votes decide)
const RISK = (i: number) => WC[i].r < 0.5 && i !== NK;
const SHIELDS = ["Canada", "Brazil", "India", "Mexico", "Philippines", "Poland", "Egypt", "Australia"];

type Cam = { cx: number; cy: number; z: number };
const KOREA: Cam = { cx: NKC.x + 6, cy: NKC.y + 8, z: 7 };
const WORLDV: Cam = { cx: 1000, cy: 470, z: 1.45 };
const lerp = (a: Cam, b: Cam, u: number): Cam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  const k = Math.abs(b.z - a.z) < 1e-6 ? u : (z - a.z) / (b.z - a.z);
  return { cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, z };
};
const camAt = (t: number): Cam => {
  if (t < T.gone) return { ...KOREA, z: KOREA.z * (1 + 0.04 * t) };
  if (t < T.day) return lerp(KOREA, WORLDV, inOut((t - T.gone) / 0.9));
  return lerp(WORLDV, KOREA, inOut((t - T.day - 0.3) / 1.2)); // ends where it started, so the loop is seamless
};

const fillOf = (i: number, t: number) => {
  const c = WC[i];
  if (i === NK) {
    if (t < DEL) return Math.sin(t * 10) > 0 ? RED : "#ff8a80";
    return t < DEL + 0.15 ? "#fff" : DEAD;
  }
  if (t >= T.tomorrow && t < T.comment && RISK(i)) return mixRed(c.col, t);
  return c.col;
};
const mixRed = (col: string, t: number) => (Math.sin(t * 8) > 0 ? RED : col);

const MapLayer: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const flip = t >= T.but && t < T.flips + 0.6 ? Math.cos(Math.PI * 2 * ease((t - T.flips + 0.1) / 0.6)) : 1;
  const shake = t > DEL && t < DEL + 0.3 ? Math.sin(t * 90) * 12 : 0;
  const hi = cam.z >= 2.5;
  return (
    <g transform={`translate(${540 + shake} 1000) scale(${flip} 1) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2a6fb0" />
      {WC.map((c, i) => (
        <path key={i} d={hi ? c.d : c.lo} fill={fillOf(i, t)} stroke={INK} strokeWidth={1.6 / cam.z} strokeLinejoin="round" />
      ))}
      <Shields t={t} z={cam.z} />
    </g>
  );
};

// green shields pop onto a few countries: "they save them"
const Shields: React.FC<{ t: number; z: number }> = ({ t, z }) => {
  if (t < T.save - 0.2 || t >= T.tomorrow) return null;
  return (
    <g>
      {SHIELDS.map((nm, i) => {
        const c = WC.find((x) => x.n === nm);
        if (!c) return null;
        const a = ease((t - T.save + 0.2 - i * 0.08) / 0.2) * clamp((T.tomorrow - t) / 0.2);
        if (a <= 0) return null;
        const x = (c.b[0] + c.b[2]) / 2;
        const y = (c.b[1] + c.b[3]) / 2;
        return (
          <g key={nm} transform={`translate(${x} ${y}) scale(${(a * 1) / z})`}>
            <path d="M 0 -38 L 32 -26 L 28 10 Q 20 32 0 42 Q -20 32 -28 10 L -32 -26 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
            <path d="M -13 2 L -3 12 L 15 -10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

const NKFlag: React.FC<{ r: number }> = ({ r }) => (
  <g transform={`scale(${r / 100})`}>
    <clipPath id="nkf">
      <circle r={100} />
    </clipPath>
    <g clipPath="url(#nkf)">
      <rect x={-100} y={-100} width={200} height={200} fill="#024fa2" />
      <rect x={-100} y={-62} width={200} height={124} fill="#fff" />
      <rect x={-100} y={-52} width={200} height={104} fill="#ed1c27" />
      <circle cx={-36} r={36} fill="#fff" />
      <path d="M -36 -32 L -27 -10 L -3 -10 L -22 4 L -15 27 L -36 13 L -57 27 L -50 4 L -69 -10 L -45 -10 Z" fill="#ed1c27" />
    </g>
    <circle r={100} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);

// "you voted": the result card
const VoteCard: React.FC<{ t: number }> = ({ t }) => {
  if (t > DEL + 0.9) return null;
  const a = clamp((DEL + 0.9 - t) / 0.25);
  const stamp = ease((t - DEL) / 0.15);
  return (
    <g transform="translate(540 520)" opacity={a}>
      <rect x={-330} y={-120} width={660} height={240} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <text y={-62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={38} fill="#6b7280">
        MOST COMMENTED
      </text>
      <g transform="translate(-200 40)">
        <NKFlag r={58} />
      </g>
      <text x={-120} y={62} fontFamily="Poppins" fontWeight={800} fontSize={66} fill={INK}>
        N. KOREA
      </text>
      {stamp > 0 ? (
        <g transform={`translate(60 20) rotate(-10) scale(${1.4 - 0.4 * stamp})`} opacity={stamp}>
          <rect x={-230} y={-60} width={460} height={120} rx={16} fill="rgba(255,255,255,0.92)" stroke={RED} strokeWidth={12} />
          <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={84} fill={RED}>
            DELETED
          </text>
        </g>
      ) : null}
    </g>
  );
};

const DeleteButton: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.so - 0.35 || t > DEL + 0.35) return null;
  const a = ease((t - T.so + 0.35) / 0.2) * clamp((DEL + 0.35 - t) / 0.15);
  const press = t > DEL - 0.1 && t < DEL + 0.15 ? 0.88 : 1;
  return (
    <g transform={`translate(540 1330) scale(${a * press})`}>
      <ellipse cx={0} cy={30} rx={250} ry={80} fill="#7a1f2b" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={press < 1 ? 20 : 0} rx={250} ry={80} fill={RED} stroke={INK} strokeWidth={8} />
      <text y={(press < 1 ? 20 : 0) + 22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={72} fill="#fff">
        DELETE
      </text>
    </g>
  );
};

// "your comments don't delete countries anymore. they save them."
const RuleCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.your - 0.2 || t >= T.tomorrow - 0.1) return null;
  const a = ease((t - T.your + 0.2) / 0.25) * clamp((T.tomorrow - 0.1 - t) / 0.2);
  const swap = ease((t - T.save) / 0.2);
  return (
    <g transform={`translate(540 ${480 + 50 * (1 - a)})`} opacity={a}>
      <rect x={-420} y={-110} width={840} height={220} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <text y={-28} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={52} fill={INK}>
        1 COMMENT =
      </text>
      <g opacity={1 - swap}>
        <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={72} fill={RED}>
          DELETE
        </text>
        <rect x={-150} y={30} width={300} height={10} fill={RED} opacity={ease((t - T.your - 0.6) / 0.3)} />
      </g>
      <g opacity={swap} transform={`scale(${0.8 + 0.2 * swap})`}>
        <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={72} fill={GREEN}>
          SAVE
        </text>
      </g>
    </g>
  );
};

// tomorrow: half the map at risk
const HalfCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.tomorrow - 0.1 || t >= T.comment - 0.1) return null;
  const a = ease((t - T.tomorrow + 0.1) / 0.25) * clamp((T.comment - 0.1 - t) / 0.2);
  return (
    <g transform={`translate(540 ${500 + 40 * (1 - a)})`} opacity={a}>
      <rect x={-300} y={-80} width={600} height={160} rx={30} fill={INK} />
      <text y={-12} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={56} fill={GOLD}>
        194 LEFT
      </text>
      <text y={52} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill="#fff">
        ONLY 97 SURVIVE
      </text>
    </g>
  );
};

const HostScene: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.comment - 0.2 || t >= T.day - 0.2) return null;
  const a = ease((t - T.comment + 0.2) / 0.3);
  const talk = Math.abs(Math.sin(t * 14)) * (t < T.next + 0.3 ? 1 : 0);
  const next = ease((t - T.next) / 0.15);
  return (
    <g opacity={a}>
      <rect width={1080} height={1920} fill="rgba(27,31,46,0.55)" />
      <g transform={`translate(540 ${1150 + 80 * (1 - a)}) scale(1.9)`}>
        <Host x={0} y={0} label={false} talk={talk} />
      </g>
      <g transform="translate(540 520)">
        <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={88} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">
          {t < T.because ? "SAVE YOUR COUNTRY" : "NOBODY SAVES IT?"}
        </text>
      </g>
      {next > 0 ? (
        <g transform={`translate(540 700) rotate(-6) scale(${1.4 - 0.4 * next})`} opacity={next}>
          <rect x={-230} y={-80} width={460} height={150} rx={20} fill={RED} stroke={INK} strokeWidth={10} />
          <text y={36} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={110} fill="#fff">
            NEXT.
          </text>
        </g>
      ) : null}
    </g>
  );
};

const CAPS: [string, number, string, boolean?][] = [
  ["you", 0, "YOU VOTED"],
  ["so", 1, "SO I DID", true],
  ["gone", 2, "OFF THE MAP"],
  ["but", 3, "THE GAME FLIPS", true],
  ["your", 5, "COMMENTS"],
  ["save", 7, "SAVE COUNTRIES", true],
  ["tomorrow,", 8, "HALF THE MAP"],
  ["fewest", 11, "FEWEST COMMENTS"],
  ["gone.", 12, "= GONE", true],
];
const CAP_T = CAPS.map(([w, after]) => TW(w, after));
const Caption: React.FC<{ t: number }> = ({ t }) => {
  if (t >= T.comment - 0.1) return null;
  let i = -1;
  CAP_T.forEach((x, j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0) return null;
  const [, , txt, hot] = CAPS[i];
  const k = 0.85 + 0.15 * ease((t - CAP_T[i] + 0.05) / 0.12);
  return (
    <g transform={`translate(540 1580) scale(${k})`}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={txt.length > 14 ? 84 : 112} fill={hot ? GOLD : "#fff"} stroke={INK} strokeWidth={16} paintOrder="stroke">
        {txt}
      </text>
    </g>
  );
};

const DayBadge: React.FC<{ t: number }> = ({ t }) => {
  const end = t >= T.day - 0.2;
  if (!end && t >= T.comment - 0.2) return null;
  const k = end ? 1.6 - 0.6 * ease((t - T.day + 0.2) / 0.25) : 1;
  return (
    <g transform={`translate(540 ${end ? 820 : 300}) scale(${k})`}>
      <rect x={-200} y={-74} width={400} height={130} rx={30} fill={GOLD} stroke={INK} strokeWidth={8} />
      <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={96} fill={INK}>
        DAY 2
      </text>
      {end ? (
        <text y={150} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={70} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
          STARTS NOW
        </text>
      ) : null}
    </g>
  );
};

const EndPrompt: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.day + 0.4) return null;
  const a = ease((t - T.day - 0.4) / 0.25);
  return (
    <g transform={`translate(540 1580) scale(${0.85 + 0.15 * a})`} opacity={a}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={84} fill={GOLD} stroke={INK} strokeWidth={16} paintOrder="stroke">
        COMMENT TO SAVE
      </text>
    </g>
  );
};

type Sfx = "pop" | "zap" | "tick" | "thud" | "swoosh" | "ding";
const VOL: Record<Sfx, number> = { pop: 0.1, zap: 0.11, tick: 0.06, thud: 0.16, swoosh: 0.08, ding: 0.09 };
const SFX: [number, Sfx][] = [
  [0, "pop"],
  [DEL - 0.1, "thud"],
  [DEL, "zap"],
  [T.flips - 0.1, "swoosh"],
  ...SHIELDS.map((_, i): [number, Sfx] => [T.save + i * 0.08, "tick"]),
  [T.save, "ding"],
  [T.tomorrow, "swoosh"],
  [T.gone2, "thud"],
  [T.comment, "swoosh"],
  [T.next, "thud"],
  [T.day - 0.2, "pop"],
];

export const GeoShort2: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  const t = f / GS2_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#topfade2)" />
        <defs>
          <linearGradient id="topfade2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <DayBadge t={t} />
        <VoteCard t={t} />
        <DeleteButton t={t} />
        <RuleCard t={t} />
        <HalfCard t={t} />
        <HostScene t={t} />
        <Caption t={t} />
        <EndPrompt t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short2-vo.wav")} /> : null}
      {audio
        ? SFX.map(([at, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(at * GS2_FPS))} durationInFrames={30}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};

