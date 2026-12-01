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

export const GeoThumb3: React.FC = () => {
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
          <radialGradient id="v3" cx="0.5" cy="0.6" r="0.8">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#v3)" />

        <text x={960} y={190} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={150} stroke={INK} strokeWidth={24} paintOrder="stroke" strokeLinejoin="round">
          <tspan fill={GOLD}>ELON</tspan>
          <tspan fill="#fff"> {">"} 170+ COUNTRIES?!</tspan>
        </text>

        {/* Elon's money bag, smug */}
        <g transform="translate(540 680) scale(2.6)">
          <Bag mood="smug" />
        </g>
        <g transform="translate(540 1000)">
          <rect x={-210} y={-52} width={420} height={100} rx={50} fill={GOLD} stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={64} fill={INK}>
            $869B
          </text>
        </g>

        <path d="M 900 650 L 1040 720 L 900 790 L 930 720 Z" fill={GOLD} stroke={INK} strokeWidth={9} strokeLinejoin="round" />

        {/* Norway: crying, deleted */}
        <g transform="translate(1390 680) scale(2.2)">
          <clipPath id="nor3">
            <circle r={100} />
          </clipPath>
          <g clipPath="url(#nor3)">{FLAGS.NORWAY}</g>
          <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
          <Face mood="crying" />
        </g>
        <g transform="translate(1390 1000)">
          <rect x={-290} y={-52} width={580} height={100} rx={50} fill="#fff" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={INK}>
            NORWAY $652B
          </text>
        </g>
        <g transform="translate(1405 790) rotate(-10) scale(0.92)">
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
