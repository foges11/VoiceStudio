// Geo Short 7 (vertical): "How many hours you work to buy GTA 6 in your country". Hours = Standard Edition store price /
// hourly minimum wage (data + sources: plan/gta-short-data.md, checked Dec 1 2026). No game art, logo or footage.
// The comment is the game: viewers comment their country and the channel replies with the math. Loops to frame 0.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short7-words.json";
import WORLD from "./world.json";
import { Host, INK } from "./GeoCast";
import { FlagFill, flagCode, useFlags } from "./MapFlags";

export const GS7_FPS = 30;
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TW = (alts: string | string[], after = 0) => {
  const list = (Array.isArray(alts) ? alts : [alts]).map(n);
  const x = WORDS.find((y) => y[1] >= after - 0.05 && list.some((w) => n(y[0]).startsWith(w)));
  if (!x) throw new Error(`no word ${list.join("/")}`);
  return x[1];
};
const END = WORDS[WORDS.length - 1][2];
export const GS7_FRAMES = Math.ceil((END + 0.7) * GS7_FPS);

const RED = "#e8423a";
const GOLD = "#f5c518";
const LAND = "#8c97b8";
const SEA = "#2a6fb0";
const WC = WORLD.c as { n: string; g: string; d: string; lo: string; b: number[] }[];
const ctr = (nm: string): [number, number] => {
  const c = WC.find((x) => x.n === nm);
  if (!c) throw new Error(`no country ${nm}`);
  return [(c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2];
};

const T = {
  work: TW("work"),
  uk: TW(["uk", "u.k"]),
  usa: TW("america"),
  mexico: TW("mexico"),
  brazil: TW("brazil"),
  india: TW("india"),
  week: TW("week"),
  land: TW("land"),
  comment: TW("comment"),
  math: TW("math"),
};
const RESET = T.math + 0.45;

// [map name, label, hours, voiced at]
const DATA: [string, string, number, number | null][] = [
  ["United Kingdom", "UK", 5.5, T.uk],
  ["Germany", "GERMANY", 5.8, null],
  ["Japan", "JAPAN", 9, null],
  ["United States of America", "USA", 11, T.usa],
  ["Turkey", "TURKEY", 27, null],
  ["Mexico", "MEXICO", 38, T.mexico],
  ["Brazil", "BRAZIL", 53, T.brazil],
  ["India", "INDIA", 57, T.india],
];
const VOICED = DATA.filter((d) => d[3] !== null) as [string, string, number, number][];
const heat = (h: number) => (h < 8 ? "#2fb36b" : h < 15 ? "#f5c518" : h < 40 ? "#ff8a3d" : RED);
const ALL_AT = T.land - 0.2; // every data country lights up for "where does your country land?"

const fillOf = (c: (typeof WC)[number], t: number) => {
  const d = DATA.find(([k]) => k === c.g);
  if (!d || t >= RESET) return LAND;
  const at = d[3] ?? ALL_AT;
  if (t >= at + 0.6) return heat(d[2]);
  return LAND;
};
const flagOf = (c: (typeof WC)[number], t: number) => {
  const d = VOICED.find(([k]) => k === c.g);
  if (!d || t >= RESET) return 0;
  return clamp((t - (d[3] - 0.35)) / 0.2) * clamp((d[3] + 0.6 - t) / 0.2);
};

type Cam = { cx: number; cy: number; z: number };
const lerpCam = (a: Cam, b: Cam, u: number): Cam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  return { cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, z };
};
const at = (nm: string, z: number): Cam => {
  const [cx, cy] = ctr(nm);
  return { cx, cy, z };
};
const WIDE: Cam = { cx: 1000, cy: 470, z: 1.45 };
const SHOTS: [number, Cam][] = [
  [0, WIDE],
  [T.uk - 0.3, at("United Kingdom", 5)],
  [T.usa - 0.3, { cx: 450, cy: 345, z: 2.6 }],
  [T.mexico - 0.3, at("Mexico", 3.6)],
  [T.brazil - 0.3, at("Brazil", 2.5)],
  [T.india - 0.3, at("India", 3)],
  [ALL_AT - 0.2, { cx: 1040, cy: 520, z: 0.72 }], // every data country (USA to Japan) in one frame
  [RESET - 0.3, WIDE],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  if (i === 0) return { ...WIDE, z: WIDE.z * (1 + 0.03 * t) };
  const A = SHOTS[i - 1][1];
  const B = SHOTS[i][1];
  const u = inOut((t - SHOTS[i][0]) / 0.45);
  const c = lerpCam(A, B, u);
  const far = Math.hypot(B.cx - A.cx, B.cy - A.cy) > 120 && Math.min(A.z, B.z) > 2;
  return far ? { ...c, z: c.z * (1 - 0.6 * Math.sin(Math.PI * u)) } : c;
};

const MapLayer: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const hi = cam.z >= 2.5;
  const pulse = t < T.uk - 0.3 || t >= RESET ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
  return (
    <g transform={`translate(540 1000) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      <rect x={-400} y={-400} width={2800} height={1900} fill={SEA} />
      {WC.map((c, i) => {
        const d = DATA.some(([k]) => k === c.g);
        return <path key={i} d={hi ? c.d : c.lo} fill={d && pulse > 0 ? `rgba(245,197,24,${0.35 + 0.5 * pulse})` : fillOf(c, t)} stroke={INK} strokeWidth={1.6 / cam.z} strokeLinejoin="round" />;
      })}
      {WC.map((c, i) => {
        const o = flagOf(c, t);
        return o > 0 ? <FlagFill key={`f${i}`} c={c} i={i} hi={hi} opacity={o} stroke={INK} strokeWidth={1.6 / cam.z} prefix="s7" /> : null;
      })}
      {/* hour labels on the map once everything is lit */}
      {t >= ALL_AT + 0.6 && t < RESET
        ? DATA.map(([k, , h]) => {
            const [x0, y0] = k === "United States of America" ? [450, 345] : ctr(k);
            const [dx, dy] = k === "United Kingdom" ? [-110, -30] : k === "Germany" ? [75, -50] : [0, 0]; // keep the two European tags apart
            const [x, y] = [x0 + dx, y0 + dy];
            const o = ease((t - ALL_AT - 0.6) / 0.25);
            return (
              <g key={k} transform={`translate(${x} ${y}) scale(${(1.25 / cam.z) * (0.7 + 0.3 * o)})`} opacity={o}>
                <rect x={-62} y={-30} width={124} height={56} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
                <text y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={38} fill={INK}>
                  {`${h}h`}
                </text>
              </g>
            );
          })
        : null}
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
  const w = Math.max(text.length * 56, (sub ?? "").length * 26) + 90;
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
const FlagDot: React.FC<{ id: string; country: string; r: number }> = ({ id, country, r }) => (
  <g>
    <clipPath id={id}>
      <circle r={r} />
    </clipPath>
    <image href={staticFile(`flags/${flagCode(country)}.svg`)} x={-r * 1.34} y={-r} width={r * 2.68} height={r * 2} preserveAspectRatio="none" clipPath={`url(#${id})`} />
    <circle r={r} fill="none" stroke={INK} strokeWidth={r / 10} />
  </g>
);

// spinning clock for "how long do you have to work"
const Clock: React.FC<{ t: number }> = ({ t }) => {
  const a = T.work - 0.6;
  const b = T.uk - 0.3;
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.2) * clamp((b - t) / 0.2);
  const spin = (t - a) * 900;
  return (
    <g transform={`translate(540 700) scale(${0.8 + 0.2 * o})`} opacity={o}>
      <circle r={150} fill="#fff" stroke={INK} strokeWidth={14} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-5} y={-138} width={10} height={24} rx={4} fill={INK} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-7} y={-110} width={14} height={110} rx={7} fill={RED} transform={`rotate(${spin})`} />
      <rect x={-9} y={-70} width={18} height={70} rx={9} fill={INK} transform={`rotate(${spin / 12})`} />
      <circle r={14} fill={INK} />
    </g>
  );
};

// leaderboard: one row lands per voiced country, bars scale to the 57 h max
const Board: React.FC<{ t: number }> = ({ t }) => {
  const shown = VOICED.filter(([, , , a]) => t >= a - 0.1);
  return (
    <Pop t={t} a={T.uk - 0.2} b={ALL_AT - 0.1} y={330}>
      <rect x={-470} y={-130} width={940} height={110 + shown.length * 74} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
      <text y={-78} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={38} fill="#6b7280">
        HOURS OF MIN. WAGE WORK
      </text>
      {shown.map(([nm, label, h, a], i) => {
        const k = ease((t - a + 0.1) / 0.35);
        const y = -18 + i * 74;
        const w = (400 * k * h) / 57;
        return (
          <g key={nm} transform={`translate(0 ${y})`} opacity={clamp(k * 2)}>
            <g transform="translate(-410 0)">
              <FlagDot id={`b7${i}`} country={nm} r={28} />
            </g>
            <text x={-368} y={14} fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>
              {label}
            </text>
            <rect x={-150} y={-22} width={Math.max(w, 6)} height={44} rx={12} fill={heat(h)} stroke={INK} strokeWidth={4} />
            <text x={-140 + Math.max(w, 6)} y={14} fontFamily="Poppins" fontWeight={800} fontSize={38} fill={INK}>
              {`${(h * k).toFixed(h % 1 ? 1 : 0)}h`}
            </text>
          </g>
        );
      })}
    </Pop>
  );
};

// India: "more than a full week of work"
const WeekStamp: React.FC<{ t: number }> = ({ t }) => {
  const a = T.week - 0.5;
  const b = ALL_AT - 0.1;
  if (t < a || t >= b) return null;
  const u = ease((t - a) / 0.15);
  return (
    <g transform={`translate(540 1180) rotate(-7) scale(${1.4 - 0.4 * u})`} opacity={u}>
      <rect x={-330} y={-70} width={660} height={140} rx={20} fill="#fff" stroke={RED} strokeWidth={12} />
      <text y={26} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={78} fill={RED}>
        1+ WEEK
      </text>
    </g>
  );
};

// comment card + reply: the example of the game (labelled as an example)
const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const reply = t >= T.math - 0.3;
  return (
    <Pop t={t} a={T.comment - 0.2} b={RESET - 0.15} y={430}>
      <text y={-170} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={34} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
        EXAMPLE
      </text>
      <rect x={-450} y={-140} width={900} height={reply ? 330 : 190} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <circle cx={-370} cy={-70} r={40} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
      <text x={-310} y={-82} fontFamily="Poppins" fontWeight={800} fontSize={34} fill="#6b7280">
        @you
      </text>
      <g transform="translate(-282 -22)">
        <FlagDot id="cc7" country="Japan" r={28} />
      </g>
      <text x={-240} y={-8} fontFamily="Poppins" fontWeight={800} fontSize={56} fill={INK}>
        Japan
      </text>
      {reply ? (
        <g opacity={ease((t - T.math + 0.3) / 0.2)}>
          <circle cx={-300} cy={95} r={34} fill={GOLD} stroke={INK} strokeWidth={6} />
          <text x={-250} y={86} fontFamily="Poppins" fontWeight={800} fontSize={30} fill="#6b7280">
            @coinflipmind
          </text>
          <text x={-250} y={142} fontFamily="Poppins" fontWeight={800} fontSize={50} fill={INK}>
            9 hours
          </text>
        </g>
      ) : null}
    </Pop>
  );
};

const HostAsk: React.FC<{ t: number }> = ({ t }) => {
  const a = T.land - 0.3;
  const b = T.comment - 0.25;
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.25) * clamp((b - t) / 0.2);
  return (
    <g opacity={o}>
      <g transform={`translate(830 ${1330 + 60 * (1 - o)}) scale(1.1)`}>
        <Host x={0} y={0} label={false} talk={Math.abs(Math.sin(t * 14))} />
      </g>
      <g transform="translate(540 380) rotate(-4)">
        <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={104} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">
          <tspan fill={GOLD}>YOUR</tspan> COUNTRY?
        </text>
      </g>
    </g>
  );
};

const CAPS: [number, string, boolean?][] = [
  [0, "GTA 6 = $80", true],
  [T.work - 0.5, "HOW LONG TO EARN IT?"],
  [T.uk, "UK: 5.5 HOURS"],
  [T.usa, "USA: 11 HOURS"],
  [T.mexico, "MEXICO: 38", true],
  [T.brazil, "BRAZIL: 53", true],
  [T.india, "INDIA: 57 HOURS", true],
  [T.week - 0.3, "MORE THAN A WEEK", true],
  [T.land - 0.3, "WHERE DO YOU LAND?"],
  [T.comment, "COMMENT YOUR COUNTRY", true],
  [T.math - 0.3, "I'LL DO THE MATH", true],
  [RESET, "GTA 6 = $80", true],
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAPS.forEach(([x], j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0) return null;
  const [x, txt, hot] = CAPS[i];
  const k = i === 0 || i === CAPS.length - 1 ? 1 : 0.85 + 0.15 * ease((t - x + 0.05) / 0.12);
  return (
    <g transform={`translate(540 1600) scale(${k})`}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={txt.length > 16 ? 74 : txt.length > 12 ? 92 : 112} fill={hot ? GOLD : "#fff"} stroke={INK} strokeWidth={16} paintOrder="stroke">
        {txt}
      </text>
    </g>
  );
};

type Sfx = "pop" | "zap" | "tick" | "thud" | "swoosh" | "ding" | "whoosh" | "boom" | "riser";
const VOL: Record<Sfx, number> = { pop: 0.25, zap: 0.25, tick: 0.17, thud: 0.33, swoosh: 0.2, ding: 0.23, whoosh: 0.2, boom: 0.45, riser: 0.23 };
const SFX: [number, Sfx][] = [
  [0, "riser"],
  ...[0, 0.25, 0.5, 0.75, 1.0].map((d): [number, Sfx] => [T.work - 0.5 + d, "tick"]),
  ...VOICED.flatMap(([, , , a]): [number, Sfx][] => [[a - 0.3, "whoosh"], [a, "pop"]]),
  [T.week - 0.5, "thud"],
  [ALL_AT, "boom"],
  [T.comment - 0.2, "pop"],
  [T.math - 0.3, "ding"],
  [RESET - 0.2, "whoosh"],
];

export const GeoShort7: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  useFlags(DATA.map(([k]) => k));
  const f = useCurrentFrame();
  const t = f / GS7_FPS;
  if (!ready) return <AbsoluteFill style={{ background: SEA }} />;
  return (
    <AbsoluteFill style={{ background: SEA }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#tf7)" />
        <defs>
          <linearGradient id="tf7" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* frame 0 and the end share this card, so the loop seam is invisible */}
        <Pop t={t} a={-1} b={T.work - 0.6} y={360}>
          <Badge text="GTA 6 = $80" sub="HOW MANY HOURS OF WORK?" />
        </Pop>
        <Pop t={t} a={RESET - 0.2} b={99} y={360}>
          <Badge text="GTA 6 = $80" sub="HOW MANY HOURS OF WORK?" />
        </Pop>
        <Clock t={t} />
        <Board t={t} />
        <WeekStamp t={t} />
        <HostAsk t={t} />
        <CommentCard t={t} />
        <Caption t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short7-vo.wav")} /> : null}
      {audio
        ? SFX.map(([a, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(a * GS7_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
