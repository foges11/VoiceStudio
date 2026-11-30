// Geo Short 4 (vertical): Day 3 of "You choose which country gets deleted". Day 2's vote result: the top three,
// the bottom 96 going dark (Jamaica, Cuba, Peru, Ghana named), the four-way tie that survives, 100 left, then the new
// rule (the 50 most-voted go tomorrow). Ends on the frame-0 map so it loops.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short4-words.json";
import WORLD from "./world.json";
import { FLAGS, Host, INK } from "./GeoCast";

export const GS4_FPS = 30;
export const GS4_FRAMES = Math.ceil(25.4 * GS4_FPS);
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
// "after" hints are in the v1 voice timeline; v2 cut "All four survived barely" (1.39 s at 20.5 s) and sped up 4%
const A = (x: number) => (x >= 20.5 ? x - 1.39 : x) / 1.04;
const TW = (w: string, after = 0) => {
  after = A(after);
  const x = WORDS.find((y) => y[1] >= after - 0.05 && (/^[0-9]+$/.test(n(w)) ? n(y[0]) === n(w) : n(y[0]).startsWith(n(w))));
  if (!x) throw new Error(`no word ${w}`);
  return x[1];
};
const RED = "#e8423a";
const GOLD = "#f5c518";
const GREEN = "#2fb36b";
const DEAD = "#3b4263";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const WC = (WORLD.c as { n: string; g: string; d: string; lo: string; b: number[] }[]).map((c, i) => ({ ...c, r: rnd(i + 5) }));
const ctr = (nm: string): [number, number] => {
  const c = WC.find((x) => x.n === nm);
  if (!c) throw new Error(`no country ${nm}`);
  return [(c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2];
};

const T = {
  day1: TW("day"),
  day2: TW("day", 4),
  seven: TW("7"),
  india: TW("india"),
  us: TW("us", 7.5),
  angola: TW("angola", 8.9),
  how: TW("angola", 9.8),
  now: TW("now"),
  goes: TW("goes"),
  jamaica: TW("jamaica"),
  cuba: TW("cuba"),
  peru: TW("peru"),
  ghana: TW("ghana"),
  guatemala: TW("guatemala"),
  luxembourg: TW("luxembourg"),
  taiwan: TW("taiwan"),
  vietnam: TW("vietnam"),
  tied: TW("tied"),
  last: TW("last", 18),
  hundred: TW("100"),
  comment: TW("comment"),
  tomorrow: TW("tomorrow"),
  fifty: TW("50"),
  day4: TW("day", 25.5),
};
const RESET = T.day4 + 0.1; // map returns to the frame-0 look so the loop is seamless

// Day 2 result (creator's Instagram count, 7,460 comments): the 96 lowest go; map-visible ones listed by map name
const DELETED = new Set([
  "Andorra", "Antigua and Barb.", "Barbados", "Belarus", "Belize", "Benin", "Bhutan", "Bolivia", "Botswana", "Brunei", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Central African Rep.", "Comoros", "Congo", "Dem. Rep. Congo", "Costa Rica", "Cuba", "Côte d'Ivoire", "Djibouti",
  "Dominica", "Dominican Rep.", "El Salvador", "Eq. Guinea", "eSwatini", "Fiji", "Gabon", "Gambia", "Ghana", "Grenada", "Guinea", "Guinea-Bissau",
  "Guyana", "Vatican", "Jamaica", "Kiribati", "Kyrgyzstan", "Laos", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Maldives", "Mali",
  "Malta", "Marshall Is.", "Mauritania", "Mauritius", "Micronesia", "Monaco", "Montenegro", "Mozambique", "Myanmar", "Nauru", "Niger", "Palau",
  "Panama", "Papua New Guinea", "Paraguay", "Peru", "Rwanda", "St. Kitts and Nevis", "Saint Lucia", "St. Vin. and Gren.", "Samoa", "San Marino",
  "São Tomé and Principe", "Senegal", "Seychelles", "Sierra Leone", "Solomon Is.", "Somalia", "S. Sudan", "Suriname", "Tajikistan", "Tanzania",
  "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Turkmenistan", "Uganda", "Uruguay", "Vanuatu", "Venezuela", "Yemen", "Zambia",
  "Zimbabwe", "Macedonia", "Sudan",
]);
const NAMED: [string, number][] = [
  ["Jamaica", T.jamaica],
  ["Cuba", T.cuba],
  ["Peru", T.peru],
  ["Ghana", T.ghana],
];
const TIE: [string, number][] = [
  ["Guatemala", T.guatemala],
  ["Luxembourg", T.luxembourg],
  ["Taiwan", T.taiwan],
  ["Vietnam", T.vietnam],
];
const SAVE_AT = T.last; // "...tied for last": the four survive
const WAVE_END = T.ghana + 0.5;
const goneAt = (c: { n: string; r: number }) => {
  const m = NAMED.find(([k]) => k === c.n);
  return m ? m[1] + 0.3 : T.goes + c.r * (WAVE_END - T.goes);
};

const fillOf = (c: (typeof WC)[number], t: number) => {
  const base = colorOf(c.g);
  if (c.n === "North Korea") return DEAD; // deleted on Day 1
  const blink = Math.sin(t * 10 + 1.2) > 0; // phase so frame 0 already shows red
  if (t >= RESET || t < T.goes) return DELETED.has(c.g) && blink ? RED : base; // frame 0 and the end: the 96 flashing
  if (DELETED.has(c.g)) {
    const g = goneAt(c);
    if (t >= g) return t < g + 0.12 ? "#fff" : DEAD;
    return blink ? RED : base;
  }
  const tie = TIE.find(([k]) => k === c.n);
  if (tie && t >= tie[1] - 0.1 && t < SAVE_AT) return blink ? RED : base;
  if (tie && t >= SAVE_AT && t < SAVE_AT + 0.5) return GREEN;
  if (t >= T.tomorrow) return Math.sin(t * 6) > 0.3 ? "#ff8a80" : base; // every survivor is at risk tomorrow
  return base;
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
  [T.day1 - 0.2, at("North Korea", 6)],
  [T.day2 - 0.2, WIDE],
  [T.india - 0.25, at("India", 3)],
  [T.us - 0.25, { cx: 450, cy: 345, z: 2.6 }], // lower 48 (the full bbox includes Alaska)
  [T.angola - 0.25, at("Angola", 4)],
  [T.now - 0.2, { cx: 1000, cy: 520, z: 1.5 }],
  ...NAMED.map(([k, a]): [number, Cam] => [a - 0.25, at(k, k === "Jamaica" ? 7 : 4)]),
  [WAVE_END, { cx: 1000, cy: 520, z: 1.5 }],
  [T.guatemala - 0.3, { cx: 1035, cy: 430, z: 0.9 }], // all four tied countries in one frame (no whip-pans between them)
  [T.hundred - 0.3, WIDE],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  if (i === 0) return { ...WIDE, z: WIDE.z * (1 + 0.03 * t) };
  const A = SHOTS[i - 1][1];
  const B = SHOTS[i][1];
  const u = inOut((t - SHOTS[i][0]) / 0.45);
  const c = lerpCam(A, B, u);
  // far zoomed jumps pull back mid-move so the pan stays readable
  const far = Math.hypot(B.cx - A.cx, B.cy - A.cy) > 120 && Math.min(A.z, B.z) > 2;
  return far ? { ...c, z: c.z * (1 - 0.6 * Math.sin(Math.PI * u)) } : c;
};

const Stamp: React.FC<{ x: number; y: number; z: number; u: number; text: string; color: string }> = ({ x, y, z, u, text, color }) => {
  const a = ease(u / 0.15) * clamp((1.0 - u) / 0.25);
  if (a <= 0) return null;
  const w = text.length * 44 + 70;
  return (
    <g transform={`translate(${x} ${y - 30 / z}) rotate(-8) scale(${(1 / z) * (1.3 - 0.3 * ease(u / 0.15))})`} opacity={a}>
      <rect x={-w / 2} y={-44} width={w} height={88} rx={14} fill="#fff" stroke={color} strokeWidth={9} />
      <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill={color}>
        {text}
      </text>
    </g>
  );
};

const MapLayer: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const hi = cam.z >= 2.5;
  const shake = t > WAVE_END - 0.4 && t < WAVE_END ? Math.sin(t * 90) * 8 : 0;
  return (
    <g transform={`translate(${540 + shake} 1000) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2a6fb0" />
      {WC.map((c, i) => (
        <path key={i} d={hi ? c.d : c.lo} fill={fillOf(c, t)} stroke={INK} strokeWidth={1.6 / cam.z} strokeLinejoin="round" />
      ))}
      {t < RESET
        ? NAMED.map(([k, a]) => {
            const [x, y] = ctr(k);
            return <Stamp key={k} x={x} y={y} z={cam.z} u={t - a - 0.3} text="GONE" color={RED} />;
          })
        : null}
      {t < RESET
        ? TIE.map(([k, a]) => {
            const [x, y] = ctr(k);
            return <Stamp key={k} x={x} y={y} z={cam.z * 1.7} u={(t - a) / 1.4} text="TIED" color={GOLD} />;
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

const ANGOLA_FLAG = (
  <g>
    <rect x={-100} y={-100} width={200} height={100} fill="#cc092f" />
    <rect x={-100} y={0} width={200} height={100} fill="#000" />
    <circle r={34} fill="none" stroke={GOLD} strokeWidth={12} strokeDasharray="150 64" />
    <path d="M -14 -8 L 22 -30 L 10 6 Z" fill={GOLD} />
  </g>
);
const FlagDot: React.FC<{ id: string; flag: React.ReactNode; r: number }> = ({ id, flag, r }) => (
  <g transform={`scale(${r / 100})`}>
    <clipPath id={id}>
      <circle r={100} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{flag}</g>
    <circle r={100} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);

// top three of Day 2 (creator's count), rows land on their words
const ROWS: [string, number, React.ReactNode, number][] = [
  ["INDIA", 402, FLAGS.INDIA, T.india],
  ["USA", 299, FLAGS.USA, T.us],
  ["ANGOLA", 286, ANGOLA_FLAG, T.angola],
];
const Board: React.FC<{ t: number }> = ({ t }) => (
  <Pop t={t} a={T.india - 0.2} b={T.how - 0.1} y={430}>
    <rect x={-460} y={-200} width={920} height={420} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
    <text y={-140} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#6b7280">
      MOST VOTES (DAY 2)
    </text>
    {ROWS.map(([nm, v, flag, a], i) => {
      const k = ease((t - a + 0.1) / 0.3);
      if (k <= 0) return null;
      const y = -60 + i * 110;
      return (
        <g key={nm} transform={`translate(0 ${y})`} opacity={k}>
          <text x={-420} y={22} fontFamily="Poppins" fontWeight={800} fontSize={56} fill={INK}>
            {i + 1}
          </text>
          <g transform="translate(-330 0)">
            <FlagDot id={`b4${i}`} flag={flag} r={40} />
          </g>
          <text x={-270} y={20} fontFamily="Poppins" fontWeight={800} fontSize={52} fill={INK}>
            {nm}
          </text>
          <rect x={20} y={-28} width={(290 * k * v) / 402} height={56} rx={14} fill={i === 2 ? GOLD : RED} stroke={INK} strokeWidth={5} />
          <text x={30 + (290 * k * v) / 402} y={18} fontFamily="Poppins" fontWeight={800} fontSize={44} fill={INK}>
            {Math.round(v * k)}
          </text>
        </g>
      );
    })}
  </Pop>
);

// "Angola, I don't know how you did that": host roast
const HostHow: React.FC<{ t: number }> = ({ t }) => {
  const b = T.now - 0.1;
  if (t < T.how - 0.15 || t >= b) return null;
  const a = ease((t - T.how + 0.15) / 0.25) * clamp((b - t) / 0.2);
  return (
    <g opacity={a}>
      <rect width={1080} height={1920} fill="rgba(27,31,46,0.5)" />
      <g transform={`translate(540 ${1150 + 80 * (1 - a)}) scale(1.8)`}>
        <Host x={0} y={0} label={false} talk={Math.abs(Math.sin(t * 14))} />
      </g>
      <g transform={`translate(540 560) rotate(-6) scale(${1.3 - 0.3 * a})`}>
        <FlagDot id="hh4" flag={ANGOLA_FLAG} r={120} />
        <text x={150} y={60} fontFamily="Poppins" fontWeight={800} fontSize={170} fill={GOLD} stroke={INK} strokeWidth={14} paintOrder="stroke">
          ?!
        </text>
      </g>
    </g>
  );
};

// countries-left counter racing down while the bottom half goes dark
const Left: React.FC<{ t: number }> = ({ t }) => {
  const b = T.guatemala - 0.2;
  const v = Math.round(196 - 96 * clamp((t - T.goes) / (WAVE_END - T.goes)));
  return (
    <Pop t={t} a={T.now - 0.1} b={b} y={330}>
      <Badge text={`${v} LEFT`} />
    </Pop>
  );
};

// personal stakes: every viewer checks the map for their own country
const YoursGone: React.FC<{ t: number }> = ({ t }) => {
  const a = T.jamaica - 0.1;
  const b = T.guatemala - 0.2;
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.2) * clamp((b - t) / 0.2);
  const pulse = 1 + 0.05 * Math.sin(t * 9);
  return (
    <g transform={`translate(540 560) rotate(-4) scale(${(0.8 + 0.2 * o) * pulse})`} opacity={o}>
      <text textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={104} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">
        IS <tspan fill={GOLD}>YOURS</tspan> GONE?
      </text>
    </g>
  );
};

const TieCard: React.FC<{ t: number }> = ({ t }) => {
  const saved = ease((t - SAVE_AT) / 0.2);
  return (
    <Pop t={t} a={T.guatemala - 0.15} b={T.hundred + 0.35} y={360}>
      <rect x={-460} y={-110} width={920} height={220} rx={34} fill={saved > 0.5 ? GREEN : INK} stroke={INK} strokeWidth={8} />
      <text y={-22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={64} fill={saved > 0.5 ? "#fff" : GOLD}>
        {saved > 0.5 ? "ALL 4 SURVIVE" : "TIED FOR LAST"}
      </text>
      <text y={56} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={36} fill="#fff">
        {TIE.filter(([, a]) => t >= a - 0.1)
          .map(([k]) => k.toUpperCase())
          .join("  ")}
      </text>
    </Pop>
  );
};

// comment card: the vote is a country you want deleted
const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const opts: [string, React.ReactNode][] = [
    ["USA", FLAGS.USA],
    ["India", FLAGS.INDIA],
    ["Angola", ANGOLA_FLAG],
  ];
  const [nm, flag] = opts[Math.max(0, Math.min(2, Math.floor((t - T.comment) / 0.5)))];
  return (
    <Pop t={t} a={T.comment - 0.2} b={T.tomorrow - 0.1} y={520}>
      <rect x={-450} y={-130} width={900} height={260} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
      <circle cx={-350} cy={-40} r={44} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
      <text x={-290} y={-52} fontFamily="Poppins" fontWeight={800} fontSize={40} fill="#6b7280">
        @you
      </text>
      <text x={-290} y={-6} fontFamily="Poppins" fontWeight={800} fontSize={34} fill="#6b7280">
        just now
      </text>
      <g transform="translate(-330 70)">
        <FlagDot id="cc4" flag={flag} r={48} />
      </g>
      <text x={-260} y={88} fontFamily="Poppins" fontWeight={800} fontSize={64} fill={INK}>
        {`Delete ${nm}`}
      </text>
      <rect x={-250 + (nm.length + 7) * 38} y={44} width={6} height={56} fill={INK} opacity={Math.floor(t * 4) % 2} />
    </Pop>
  );
};

// small chip, identical on every frame so it never breaks the loop
const DayBadge: React.FC = () => (
  <g transform="translate(180 130) scale(0.6)">
    <rect x={-200} y={-74} width={400} height={130} rx={30} fill={GOLD} stroke={INK} strokeWidth={8} />
    <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={96} fill={INK}>
      DAY 3
    </text>
  </g>
);

const CAPS: [string, number, string, boolean?][] = [
  ["96", 0, "96 COUNTRIES", true],
  ["disappear", 1, "DISAPPEAR"],
  ["day", 2, "DAY 1"],
  ["north", 3, "NORTH KOREA: DELETED", true],
  ["day", 4, "DAY 2"],
  ["7", 4.5, "7,000+ VOTES", true],
  ["india", 6, "INDIA CAME FIRST"],
  ["us", 7.5, "THEN THE US"],
  ["angola", 8.9, "THEN ANGOLA", true],
  ["angola", 9.8, "HOW, ANGOLA?!", true],
  ["now", 11.5, "BOTTOM HALF GOES", true],
  ["jamaica", 12.5, "JAMAICA"],
  ["cuba", 13.4, "CUBA"],
  ["peru", 14, "PERU"],
  ["ghana", 14.7, "GHANA"],
  ["guatemala", 15.5, "GUATEMALA"],
  ["luxembourg", 16.4, "LUXEMBOURG"],
  ["taiwan", 16.9, "TAIWAN"],
  ["vietnam", 17.5, "VIETNAM"],
  ["tied", 17.9, "TIED FOR LAST", true],
  ["last", 18.4, "ALL 4 SURVIVE", true],
  ["100", 20.5, "100 LEFT", true],
  ["comment", 21.9, "COMMENT A COUNTRY", true],
  ["tomorrow", 23.5, "TOMORROW"],
  ["50", 24, "50 MOST VOTED", true],
  ["disappear", 25, "= DELETED", true],
  ["day", 25.8, "DAY 4 STARTS NOW", true],
];
const CAP_T = CAPS.map(([w, after]) => TW(w, after));
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAP_T.forEach((x, j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0) return null;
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
const VOL: Record<Sfx, number> = { pop: 0.25, zap: 0.25, tick: 0.17, thud: 0.33, swoosh: 0.2, ding: 0.23, whoosh: 0.2, boom: 0.45, riser: 0.23 };
const SFX: [number, Sfx][] = [
  [0, "riser"],
  [T.day1 - 0.2, "whoosh"],
  [T.day1 + 0.9, "thud"],
  [T.day2 - 0.2, "whoosh"],
  [T.seven, "tick"],
  ...ROWS.map(([, , , a]): [number, Sfx] => [a - 0.1, "pop"]),
  [T.how - 0.15, "thud"],
  [T.now - 0.1, "swoosh"],
  ...NAMED.flatMap(([, a]): [number, Sfx][] => [[a - 0.25, "whoosh"], [a + 0.3, "zap"]]),
  [WAVE_END - 0.4, "boom"],
  ...TIE.map(([, a]): [number, Sfx] => [a - 0.1, "tick"]),
  [SAVE_AT, "ding"],
  [T.hundred + 0.35, "thud"],
  [T.comment - 0.2, "pop"],
  [T.tomorrow - 0.1, "swoosh"],
  [T.fifty, "thud"],
  [RESET - 0.2, "whoosh"],
];

export const GeoShort4: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  const t = f / GS4_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#tf4)" />
        <defs>
          <linearGradient id="tf4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Pop t={t} a={-1} b={T.day1 - 0.1} y={360}>
          <Badge text="96 COUNTRIES" sub="ABOUT TO DISAPPEAR" />
        </Pop>
        <Pop t={t} a={T.day1 - 0.1} b={T.day2 - 0.1} y={360}>
          <Badge text="DAY 1" sub="NORTH KOREA: DELETED" fill={RED} ink="#fff" />
        </Pop>
        <Pop t={t} a={T.day2 - 0.1} b={T.india - 0.2} y={360}>
          <Badge text={`${Math.round(7000 * ease((t - T.day2 + 0.1) / (T.seven + 0.6 - T.day2))).toLocaleString("en-US")}+`} sub="VOTES ON DAY 2" />
        </Pop>
        <Board t={t} />
        <HostHow t={t} />
        <Left t={t} />
        <TieCard t={t} />
        <Pop t={t} a={T.hundred + 0.35} b={T.comment - 0.15} y={420}>
          <Badge text="100 LEFT" />
        </Pop>
        <CommentCard t={t} />
        <YoursGone t={t} />
        {/* the end card sits where frame 0's card sits, so the loop seam is just a text swap */}
        <Pop t={t} a={RESET - 0.2} b={99} y={360}>
          <Badge text="DAY 4" sub="STARTS NOW" />
        </Pop>
        <Pop t={t} a={T.tomorrow - 0.1} b={RESET - 0.2} y={420}>
          <Badge text="TOMORROW" sub="50 MOST VOTED = DELETED" fill={RED} ink="#fff" />
        </Pop>
        <DayBadge />
        <Caption t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short4-vo.wav")} /> : null}
      {audio
        ? SFX.map(([a, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(a * GS4_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
