// Episode 2 thumbnail: "CUBA > INDIA?!" (86 vs 10 all-time golds), the comparison format that tops the niche,
// on a world map where the never-won-gold half is already dark.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import GOLD_MAP from "./ep2-gold-map.json";
import WORLD from "./world.json";
import { Face, FLAGS, INK } from "./GeoCast";

const GOLD = "#f5c518";
const RED = "#e8423a";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const colorOf = (g: string) => COLORS[[...g].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7) % COLORS.length];
const WC = WORLD.c as { g: string; lo: string }[];
const G = GOLD_MAP as Record<string, number | null>;

const Medal: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -18 -70 L -6 -20 L 6 -20 L 18 -70 Z" fill="#3f7fe0" stroke={INK} strokeWidth={5} />
    <circle r={30} fill={GOLD} stroke={INK} strokeWidth={6} />
    <circle r={18} fill="none" stroke="#c98a12" strokeWidth={4} />
  </g>
);

const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, size, fill, children, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Poppins" fontWeight={800} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>
);

export const GeoThumb2: React.FC = () => {
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform="translate(960 600) scale(1.2) translate(-960 -520)">
          {WC.map((c, i) => (
            <path key={i} d={c.lo} fill={G[c.g] === 0 ? "#3b4263" : colorOf(c.g)} stroke={INK} strokeWidth={1.4} />
          ))}
        </g>
        <rect width={1920} height={1080} fill="url(#v2)" />
        <defs>
          <radialGradient id="v2" cx="0.5" cy="0.6" r="0.8">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
          <radialGradient id="glow2" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff3b0" stopOpacity={0.95} />
            <stop offset="1" stopColor="#fff3b0" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* headline: proven "[surprise] > [giant]?!" formula */}
        <Outline x={470} y={200} size={190} fill={GOLD}>
          CUBA
        </Outline>
        <Outline x={880} y={200} size={190} fill="#fff">
          {">"}
        </Outline>
        <Outline x={1350} y={200} size={190} fill="#fff">
          INDIA?!
        </Outline>
        <g transform="translate(960 300)">
          <rect x={-470} y={-50} width={940} height={96} rx={20} fill={INK} />
          <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={62} fill="#fff">
            FEWER GOLDS = DELETED
          </text>
        </g>

        {/* Cuba: smug, 86 golds */}
        <g transform="translate(560 720) scale(2.3)">
          <clipPath id="cub2">
            <circle r={100} />
          </clipPath>
          <g clipPath="url(#cub2)">{FLAGS.CUBA}</g>
          <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
          <Face mood="smug" />
        </g>
        <Medal x={330} y={900} s={1.5} r={-14} />
        <Medal x={790} y={905} s={1.5} r={12} />
        <g transform="translate(560 1010)">
          <rect x={-200} y={-50} width={400} height={96} rx={48} fill={GOLD} stroke={INK} strokeWidth={7} />
          <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={INK}>
            86 GOLDS
          </text>
        </g>

        {/* big yellow arrow */}
        <path d="M 900 650 L 1040 720 L 900 790 L 930 720 Z" fill={GOLD} stroke={INK} strokeWidth={9} strokeLinejoin="round" />

        {/* India: crying, deleted, 10 golds */}
        <g transform="translate(1380 720) scale(2.3)">
          <clipPath id="ind2">
            <circle r={100} />
          </clipPath>
          <g clipPath="url(#ind2)">{FLAGS.INDIA}</g>
          <circle r={100} fill="none" stroke={INK} strokeWidth={7} />
          <Face mood="crying" />
        </g>
        <g transform="translate(1380 1010)">
          <rect x={-200} y={-50} width={400} height={96} rx={48} fill="#fff" stroke={INK} strokeWidth={7} />
          <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={INK}>
            10 GOLDS
          </text>
        </g>
        <g transform="translate(1395 838) rotate(-10) scale(0.92)">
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
