// Geo Short 6 (vertical): Day 4 of "You choose which country gets deleted". Day 3's vote (YouTube 363 + Instagram 404
// top-level comments, counted Dec 1 2026; "save"/"don't delete" comments excluded): the 46 countries with 3+ votes go,
// the 11 tied at 2 votes for the last 4 spots all survive (same tie rule as Day 2), 54 left, then the new rule
// (the 30 most-voted go tomorrow). Featured countries wear their real flags. Ends on the frame-0 map so it loops.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short6-words.json";
import WORLD from "./world.json";
import { Host, INK } from "./GeoCast";
import { FlagFill, flagCode, useFlags } from "./MapFlags";

export const GS6_FPS = 30;
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
// first word at/after `after` matching any of the spellings (whisper writes numbers either way)
const TW = (alts: string | string[], after = 0) => {
  const list = (Array.isArray(alts) ? alts : [alts]).map(n);
  const x = WORDS.find((y) => y[1] >= after - 0.05 && list.some((w) => (/^[0-9]+$/.test(w) ? n(y[0]) === w : n(y[0]).startsWith(w))));
  if (!x) throw new Error(`no word ${list.join("/")}`);
  return x[1];
};
const END = WORDS[WORDS.length - 1][2];
export const GS6_FRAMES = Math.ceil((END + 0.7) * GS6_FPS);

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
  russia: TW("russia"),
  israel: TW("israel"),
  usa: TW(["usa", "us"], 3),
  usa2: 0,
  china: TW("china"),
  india: TW("india"),
  iran: TW("iran"),
  france: TW("france"),
  brazil: TW("brazil"),
  eleven: TW(["eleven", "11"]),
  survive: TW("survive"),
  left: TW(["fiftyfour", "fifty", "54"]),
  comment: TW("comment"),
  tomorrow: TW("tomorrow"),
  thirty: TW(["thirty", "30"]),
  day5: 0,
};
T.usa2 = TW(["usa", "us"], T.usa + 0.5);
T.day5 = TW("day", T.thirty);
const GONE_USA = TW("gone", T.usa2);
const GONE5 = TW("gone", T.brazil);
const RESET = T.day5 + 0.1;
const GOES = T.china - 0.15; // the mass wave starts on the named five
const WAVE_END = GONE5 + 0.5;

// Day 3 result: 46 countries with 3+ votes (map group names); the top 3 go first, on their words
const TOP3: [string, number][] = [
  ["Russia", T.russia],
  ["Israel", T.israel],
  ["United States of America", GONE_USA],
];
const NAMED: [string, number][] = [
  ["China", T.china],
  ["India", T.india],
  ["Iran", T.iran],
  ["France", T.france],
  ["Brazil", T.brazil],
];
const DELETED = new Set([
  "Russia", "Israel", "United States of America", "Iran", "India", "China", "Pakistan", "France", "United Kingdom", "Turkey", "Poland",
  "Argentina", "Ukraine", "Afghanistan", "Romania", "Serbia", "Egypt", "Canada", "Sweden", "Spain", "Saudi Arabia", "Morocco", "Greece",
  "Germany", "Brazil", "Kazakhstan", "Palestine", "Denmark", "Albania", "Portugal", "Hungary", "Belgium", "Australia", "Algeria", "Taiwan",
  "South Korea", "South Africa", "Slovakia", "Norway", "Mexico", "Iraq", "Cyprus", "Croatia", "Chad", "Bangladesh", "Angola",
]);
// gone before today: Day 1 (North Korea) + Day 2 (96, as listed in GeoShort4)
const GONE_BEFORE = new Set([
  "North Korea", "Andorra", "Antigua and Barb.", "Barbados", "Belarus", "Belize", "Benin", "Bhutan", "Bolivia", "Botswana", "Brunei", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Central African Rep.", "Comoros", "Congo", "Dem. Rep. Congo", "Costa Rica", "Cuba", "Côte d'Ivoire", "Djibouti",
  "Dominica", "Dominican Rep.", "El Salvador", "Eq. Guinea", "eSwatini", "Fiji", "Gabon", "Gambia", "Ghana", "Grenada", "Guinea", "Guinea-Bissau",
  "Guyana", "Vatican", "Jamaica", "Kiribati", "Kyrgyzstan", "Laos", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Maldives", "Mali",
  "Malta", "Marshall Is.", "Mauritania", "Mauritius", "Micronesia", "Monaco", "Montenegro", "Mozambique", "Myanmar", "Nauru", "Niger", "Palau",
  "Panama", "Papua New Guinea", "Paraguay", "Peru", "Rwanda", "St. Kitts and Nevis", "Saint Lucia", "St. Vin. and Gren.", "Samoa", "San Marino",
  "São Tomé and Principe", "Senegal", "Seychelles", "Sierra Leone", "Solomon Is.", "Somalia", "S. Sudan", "Suriname", "Tajikistan", "Tanzania",
  "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Turkmenistan", "Uganda", "Uruguay", "Vanuatu", "Venezuela", "Yemen", "Zambia",
  "Zimbabwe", "Macedonia", "Sudan",
]);
const TIED = ["Vietnam", "Tunisia", "Philippines", "Nigeria", "Netherlands", "Nepal", "Namibia", "Mongolia", "Kenya", "Italy", "Georgia"];
const FEATURED = [...TOP3.map(([k]) => k), ...NAMED.map(([k]) => k)];
const TIE_AT = T.eleven - 0.1;
const SAVE_AT = T.survive;

const goneAt = (c: { n: string; g: string; r: number }) => {
  const m = [...TOP3, ...NAMED].find(([k]) => k === c.g);
  return m ? m[1] + 0.3 : GOES + c.r * (WAVE_END - GOES);
};

const fillOf = (c: (typeof WC)[number], t: number) => {
  const base = colorOf(c.g);
  if (GONE_BEFORE.has(c.g)) return DEAD;
  const blink = Math.sin(t * 10 + 1.2) > 0; // phase so frame 0 already shows red
  if (t >= RESET || t < T.russia - 0.2) return DELETED.has(c.g) && blink ? RED : base; // frame 0 and the end: the 46 flashing
  if (DELETED.has(c.g)) {
    const g = goneAt(c);
    if (t >= g) return t < g + 0.12 ? "#fff" : DEAD;
    return blink ? RED : base;
  }
  if (TIED.includes(c.g) && t >= TIE_AT && t < SAVE_AT) return blink ? RED : base;
  if (TIED.includes(c.g) && t >= SAVE_AT && t < SAVE_AT + 0.5) return GREEN;
  if (t >= T.tomorrow) return Math.sin(t * 6) > 0.3 ? "#ff8a80" : base; // every survivor is at risk tomorrow
  return base;
};
// flag inside the shape: a featured country until it goes dark, the tied 11 while they are on the line
const flagOf = (c: (typeof WC)[number], t: number) => {
  if (t >= RESET) return 0;
  if (FEATURED.includes(c.g) && c.g !== "Russia") { // Russia spans the whole map: its flag crop shows only the blue band
    const m = [...TOP3, ...NAMED].find(([k]) => k === c.g)!;
    return clamp((t - (m[1] - 0.6)) / 0.2) * clamp((m[1] + 0.3 - t) / 0.05);
  }
  if (TIED.includes(c.g)) return clamp((t - TIE_AT) / 0.2) * clamp((SAVE_AT + 0.9 - t) / 0.2);
  return 0;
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
  [T.russia - 0.25, { cx: 1450, cy: 300, z: 1.9 }],
  [T.israel - 0.25, at("Israel", 7)],
  [T.usa - 0.25, { cx: 450, cy: 345, z: 2.6 }], // lower 48 (the full bbox includes Alaska)
  ...NAMED.map(([k, a]): [number, Cam] => [a - 0.25, at(k, k === "Israel" ? 7 : 3)]),
  [WAVE_END, { cx: 1000, cy: 520, z: 1.5 }],
  [TIE_AT - 0.1, { cx: 1050, cy: 470, z: 0.95 }], // all 11 tied countries in one frame
  [T.left - 0.3, WIDE],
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
      {WC.map((c, i) => {
        const o = flagOf(c, t);
        return o > 0 ? <FlagFill key={`f${i}`} c={c} i={i} hi={hi} opacity={o} stroke={INK} strokeWidth={1.6 / cam.z} prefix="s6" /> : null;
      })}
      {t < RESET
        ? [...TOP3, ...NAMED].map(([k, a]) => {
            const [x, y] = k === "United States of America" ? [450, 345] : ctr(k);
            return <Stamp key={k} x={x} y={y} z={cam.z} u={t - a - 0.3} text="GONE" color={RED} />;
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
// round flag from flag-icons (4:3 SVG cropped to a circle)
const FlagDot: React.FC<{ id: string; country: string; r: number }> = ({ id, country, r }) => (
  <g>
    <clipPath id={id}>
      <circle r={r} />
    </clipPath>
    <image href={staticFile(`flags/${flagCode(country)}.svg`)} x={-r * 1.34} y={-r} width={r * 2.68} height={r * 2} preserveAspectRatio="none" clipPath={`url(#${id})`} />
    <circle r={r} fill="none" stroke={INK} strokeWidth={r / 10} />
  </g>
);

const ROWS: [string, string, number, number][] = [
  ["RUSSIA", "Russia", 114, T.russia],
  ["ISRAEL", "Israel", 88, T.israel],
  ["USA", "United States of America", 52, T.usa],
];
const Board: React.FC<{ t: number }> = ({ t }) => (
  <Pop t={t} a={T.russia - 0.2} b={T.usa2 - 0.1} y={430}>
    <rect x={-460} y={-200} width={920} height={420} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
    <text y={-140} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#6b7280">
      DAY 3: MOST VOTES
    </text>
    {ROWS.map(([label, nm, v, a], i) => {
      const k = ease((t - a + 0.1) / 0.3);
      if (k <= 0) return null;
      const y = -60 + i * 110;
      return (
        <g key={label} transform={`translate(0 ${y})`} opacity={k}>
          <text x={-420} y={22} fontFamily="Poppins" fontWeight={800} fontSize={56} fill={INK}>
            {i + 1}
          </text>
          <g transform="translate(-330 0)">
            <FlagDot id={`b6${i}`} country={nm} r={40} />
          </g>
          <text x={-270} y={20} fontFamily="Poppins" fontWeight={800} fontSize={52} fill={INK}>
            {label}
          </text>
          <rect x={20} y={-28} width={(290 * k * v) / 114} height={56} rx={14} fill={RED} stroke={INK} strokeWidth={5} />
          <text x={30 + (290 * k * v) / 114} y={18} fontFamily="Poppins" fontWeight={800} fontSize={44} fill={INK}>
            {Math.round(v * k)}
          </text>
        </g>
      );
    })}
  </Pop>
);

// "The USA. Gone.": host close-up with the US flag and a big GONE
const HostUSA: React.FC<{ t: number }> = ({ t }) => {
  const a0 = T.usa2 - 0.15;
  const b = T.china - 0.35;
  if (t < a0 || t >= b) return null;
  const a = ease((t - a0) / 0.25) * clamp((b - t) / 0.2);
  const g = ease((t - GONE_USA) / 0.15);
  return (
    <g opacity={a}>
      <rect width={1080} height={1920} fill="rgba(27,31,46,0.5)" />
      <g transform={`translate(540 ${1150 + 80 * (1 - a)}) scale(1.8)`}>
        <Host x={0} y={0} label={false} talk={Math.abs(Math.sin(t * 14))} />
      </g>
      <g transform={`translate(540 560) rotate(-6) scale(${1.3 - 0.3 * a})`}>
        <g opacity={1 - 0.6 * g}>
          <FlagDot id="hu6" country="United States of America" r={130} />
        </g>
        {g > 0 ? (
          <text y={50} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={170 * (1.4 - 0.4 * g)} fill={RED} stroke={INK} strokeWidth={14} paintOrder="stroke" opacity={g}>
            GONE
          </text>
        ) : null}
      </g>
    </g>
  );
};

const Left: React.FC<{ t: number }> = ({ t }) => {
  const v = Math.round(100 - 46 * clamp((t - T.russia) / (WAVE_END - T.russia)));
  return (
    <Pop t={t} a={T.china - 0.35} b={TIE_AT - 0.2} y={330}>
      <Badge text={`${v} LEFT`} />
    </Pop>
  );
};

const YoursGone: React.FC<{ t: number }> = ({ t }) => {
  const a = T.china - 0.1;
  const b = TIE_AT - 0.2;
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
  const shown = Math.round(11 * clamp((t - TIE_AT) / 1.2));
  const names = TIED.slice(0, shown).map((k) => k.toUpperCase());
  return (
    <Pop t={t} a={TIE_AT - 0.05} b={T.left + 0.35} y={380}>
      <rect x={-480} y={-150} width={960} height={300} rx={34} fill={saved > 0.5 ? GREEN : INK} stroke={INK} strokeWidth={8} />
      <text y={-62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={62} fill={saved > 0.5 ? "#fff" : GOLD}>
        {saved > 0.5 ? "ALL 11 SURVIVE" : "11 TIED FOR 4 SPOTS"}
      </text>
      <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={32} fill="#fff">
        {names.slice(0, 6).join("  ")}
      </text>
      <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={32} fill="#fff">
        {names.slice(6).join("  ")}
      </text>
    </Pop>
  );
};

// comment card: the vote is a country you want deleted (cycles through survivors)
const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const opts = ["Japan", "Italy", "Indonesia"];
  const nm = opts[Math.max(0, Math.min(2, Math.floor((t - T.comment) / 0.5)))];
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
        <FlagDot id={`cc6${nm}`} country={nm} r={48} />
      </g>
      <text x={-260} y={88} fontFamily="Poppins" fontWeight={800} fontSize={64} fill={INK}>
        {`Delete ${nm}`}
      </text>
      <rect x={-250 + (nm.length + 7) * 38} y={44} width={6} height={56} fill={INK} opacity={Math.floor(t * 4) % 2} />
    </Pop>
  );
};

const DayBadge: React.FC = () => (
  <g transform="translate(180 130) scale(0.6)">
    <rect x={-200} y={-74} width={400} height={130} rx={30} fill={GOLD} stroke={INK} strokeWidth={8} />
    <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={96} fill={INK}>
      DAY 4
    </text>
  </g>
);

const CAPS: [number, string, boolean?][] = [
  [0, "46 COUNTRIES", true],
  [TW("disappear"), "DISAPPEAR"],
  [T.russia, "RUSSIA CAME FIRST"],
  [T.israel, "THEN ISRAEL"],
  [T.usa, "THEN THE USA", true],
  [T.usa2, "THE USA?!", true],
  [GONE_USA, "GONE", true],
  [T.china, "CHINA"],
  [T.india, "INDIA"],
  [T.iran, "IRAN"],
  [T.france, "FRANCE"],
  [T.brazil, "BRAZIL"],
  [GONE5, "GONE", true],
  [T.eleven, "11 TIED"],
  [TW("last", T.eleven), "FOR THE LAST 4 SPOTS", true],
  [T.survive - 0.4, "ALL 11 SURVIVE", true],
  [T.left, "54 LEFT", true],
  [T.comment, "COMMENT A COUNTRY", true],
  [T.tomorrow, "TOMORROW"],
  [T.thirty, "30 MOST VOTED", true],
  [TW("disappear", T.thirty), "= DELETED", true],
  [T.day5, "DAY 5 STARTS NOW", true],
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAPS.forEach(([x], j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0) return null;
  const [x, txt, hot] = CAPS[i];
  const k = 0.85 + 0.15 * ease((t - x + 0.05) / 0.12);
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
  ...ROWS.map(([, , , a]): [number, Sfx] => [a - 0.1, "pop"]),
  [T.usa2 - 0.15, "thud"],
  [GONE_USA, "zap"],
  [T.china - 0.35, "swoosh"],
  ...NAMED.flatMap(([, a]): [number, Sfx][] => [[a - 0.25, "whoosh"], [a + 0.3, "zap"]]),
  [WAVE_END - 0.4, "boom"],
  ...[0, 0.3, 0.6, 0.9].map((d): [number, Sfx] => [TIE_AT + d, "tick"]),
  [SAVE_AT, "ding"],
  [T.left + 0.35, "thud"],
  [T.comment - 0.2, "pop"],
  [T.tomorrow - 0.1, "swoosh"],
  [T.thirty, "thud"],
  [RESET - 0.2, "whoosh"],
];

export const GeoShort6: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  useFlags([...FEATURED, ...TIED, "Japan", "Italy", "Indonesia"]);
  const f = useCurrentFrame();
  const t = f / GS6_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MapLayer t={t} />
        <rect width={1080} height={420} fill="url(#tf6)" />
        <defs>
          <linearGradient id="tf6" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f2e" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f2e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Pop t={t} a={-1} b={T.russia - 0.2} y={360}>
          <Badge text="46 COUNTRIES" sub="ABOUT TO DISAPPEAR" />
        </Pop>
        <Board t={t} />
        <HostUSA t={t} />
        <Left t={t} />
        <TieCard t={t} />
        <Pop t={t} a={T.left + 0.35} b={T.comment - 0.15} y={420}>
          <Badge text="54 LEFT" />
        </Pop>
        <CommentCard t={t} />
        <YoursGone t={t} />
        <Pop t={t} a={RESET - 0.2} b={99} y={360}>
          <Badge text="DAY 5" sub="STARTS NOW" />
        </Pop>
        <Pop t={t} a={T.tomorrow - 0.1} b={RESET - 0.2} y={420}>
          <Badge text="TOMORROW" sub="30 MOST VOTED = DELETED" fill={RED} ink="#fff" />
        </Pop>
        <DayBadge />
        <Caption t={t} />
      </svg>
      {audio ? <Audio src={staticFile("geo/short6-vo.wav")} /> : null}
      {audio
        ? SFX.map(([a, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(a * GS6_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
