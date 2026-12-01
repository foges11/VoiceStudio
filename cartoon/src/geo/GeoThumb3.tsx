// Episode 3 thumbnail: "ELON > 170+ COUNTRIES?!" on a world map where round 1's victims are already dark.
// Proven niche formula: [surprise] > [giant]?! plus a DELETED stamp on a crying flag (Norway, $652B < $869B).
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import GDP_MAP from "./ep3-gdp-map.json";
import WORLD from "./world.json";
import { Face, FLAGS, INK } from "./GeoCast";
import { Bag } from "./GeoEp3";

const GOLD = "#f5c518";
const RED = "#e8423a";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const WC = WORLD.c as { g: string; lo: string }[];
const G = GDP_MAP as Record<string, number | null>;

const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string }> = ({ x, y, size, fill, children }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>
);

const Bill: React.FC<{ x: number; y: number; r: number; s?: number }> = ({ x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-28} width={120} height={56} rx={6} fill="#7cc56b" stroke={INK} strokeWidth={5} />
    <circle r={17} fill="#a8e39b" stroke={INK} strokeWidth={4} />
    <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={26} fill={INK}>$</text>
  </g>
);
const Rocket: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -22 40 Q -30 80 0 110 Q 30 80 22 40 Z" fill="#ff9b2e" stroke={INK} strokeWidth={6} />
    <path d="M 0 -110 Q 46 -60 40 40 L -40 40 Q -46 -60 0 -110 Z" fill="#fff" stroke={INK} strokeWidth={7} />
    <circle cy={-30} r={18} fill="#8fd0ff" stroke={INK} strokeWidth={6} />
    <path d="M -40 10 L -70 60 L -38 40 Z M 40 10 L 70 60 L 38 40 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const HEAD: Record<string, [string, string]> = { a: ["ELON", "> NORWAY?!"], b: ["ELON", "> 170+ COUNTRIES?!"], c: ["1 MAN", "vs THE WORLD"] };

export const GeoThumb3: React.FC<{ variant?: "a" | "b" | "c" }> = ({ variant = "a" }) => {
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform="translate(960 600) scale(1.2) translate(-960 -520)">
          {WC.map((c, i) => (
            <path key={i} d={c.lo} fill={(G[c.g] ?? 0) < 869 ? "#3b4263" : colorOf(c.g)} stroke={INK} strokeWidth={1.4} />
          ))}
        </g>
        <defs>
          <radialGradient id="glow3" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff3b0" stopOpacity={0.9} />
            <stop offset="1" stopColor="#fff3b0" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="v3" cx="0.5" cy="0.6" r="0.8">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#v3)" />

        <text x={960} y={190} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={variant === "a" ? 200 : 150} stroke={INK} strokeWidth={variant === "a" ? 30 : 24} paintOrder="stroke" strokeLinejoin="round">
          <tspan fill={GOLD}>{HEAD[variant][0]}</tspan>
          <tspan fill="#fff"> {HEAD[variant][1]}</tspan>
        </text>
        {/* gold glow + money raining behind the bag */}
        <circle cx={540} cy={680} r={360} fill="url(#glow3)" />
        {[[260, 420, -20], [800, 380, 25], [200, 820, 15], [860, 860, -30], [330, 300, 40], [720, 560, -10]].map(([x, y, r], i) => (
          <Bill key={i} x={x} y={y} r={r} s={1.2} />
        ))}
        <Rocket x={800} y={560} r={30} s={1.1} />

        {/* Elon's money bag, smug */}
        <g transform="translate(540 680) scale(2.8)">
          <Bag mood="smug" />
        </g>
        <g transform="translate(540 1000)">
          <rect x={-250} y={-66} width={500} height={128} rx={64} fill={GOLD} stroke={INK} strokeWidth={9} />
          <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={92} fill={INK}>
            $869B
          </text>
        </g>

        <path d="M 900 650 L 1040 720 L 900 790 L 930 720 Z" fill={GOLD} stroke={INK} strokeWidth={9} strokeLinejoin="round" />

        {/* Norway: crying, deleted */}
        <g transform="translate(1390 585) scale(2.15)">
          <clipPath id="nor3">
            <circle r={100} />
          </clipPath>
          <g clipPath="url(#nor3)">{FLAGS.NORWAY}</g>
          <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
          <Face mood="crying" />
        </g>
        <g transform="translate(1390 1000)">
          <rect x={-250} y={-66} width={500} height={128} rx={64} fill="#fff" stroke={INK} strokeWidth={9} />
          <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={92} fill={RED}>
            {variant === "a" ? "$652B" : "$652B"}
          </text>
        </g>
        <g transform="translate(1400 845) rotate(-8) scale(0.78)">
          <rect x={-330} y={-92} width={660} height={184} rx={24} fill={RED} stroke={INK} strokeWidth={12} />
          <rect x={-306} y={-68} width={612} height={136} rx={14} fill="none" stroke="#fff" strokeWidth={8} />
          <text y={44} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={134} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
            DELETED
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
