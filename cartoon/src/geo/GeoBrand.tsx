// Channel branding for the geography switch: profile picture (800x800) and YouTube banner (2560x1440, safe area 1546x423).
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import WORLD from "./world.json";
import { Cowboy, Face, FLAGS, Headband, Host, INK, Mood, PartyHat } from "./GeoCast";

const GOLD = "#f5c518";
const COLORS = ["#f6c344", "#7cc56b", "#ff9b71", "#b590e0", "#4fc1a6", "#f7a1c4", "#e8d36a", "#8fd0ff"];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const WC = WORLD.c as { lo: string }[];

const Head: React.FC<{ x: number; y: number; s: number; flag: string; mood: Mood; prop?: React.ReactNode; rot?: number }> = ({ x, y, s, flag, mood, prop, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <clipPath id={`bh${flag}`}>
      <circle r={100} />
    </clipPath>
    <g clipPath={`url(#bh${flag})`}>{FLAGS[flag]}</g>
    <circle r={100} fill="none" stroke={INK} strokeWidth={8} />
    <Face mood={mood} />
    {prop}
  </g>
);

export const GeoPfp: React.FC = () => {
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{ background: GOLD }} />;
  return (
    <AbsoluteFill style={{ background: GOLD }}>
      <svg width={800} height={800} viewBox="0 0 800 800">
        <circle cx={400} cy={400} r={400} fill="#2a6fb0" />
        <circle cx={400} cy={400} r={330} fill="#3f8ae0" opacity={0.5} />
        {/* host head only, big, centered in the circle crop */}
        <g transform="translate(400 430) scale(2.05)">
          <Host x={0} y={0} label={false} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const GeoBanner: React.FC = () => {
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{ background: "#2fb7f5" }} />;
  return (
    <AbsoluteFill style={{ background: "#2fb7f5" }}>
      <svg width={2560} height={1440} viewBox="0 0 2560 1440">
        {/* bright cyan ocean + a bright map, a few countries already deleted */}
        <g transform="translate(1280 720) scale(1.55) translate(-960 -500)">
          {WC.map((c, i) => (
            <path key={i} d={c.lo} fill={rnd(i) < 0.18 ? "#3b4263" : COLORS[Math.floor(rnd(i + 3) * COLORS.length)]} stroke={INK} strokeWidth={1.2} />
          ))}
        </g>
        {/* soft band behind the safe area so the words and faces pop */}
        <rect x={0} y={480} width={2560} height={480} fill="#0f2f55" opacity={0.42} />
        {/* safe area (visible on every device): x 507..2053, y 508..931 */}
        <text x={1280} y={590} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={92} stroke={INK} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">
          <tspan fill="#fff">YOU DECIDE </tspan>
          <tspan fill={GOLD}>WHO GETS DELETED</tspan>
        </text>
        <Head x={830} y={838} s={0.9} flag="USA" mood="cool" prop={Cowboy} rot={-6} />
        <Head x={1130} y={838} s={0.9} flag="INDIA" mood="angry" rot={4} />
        <Head x={1430} y={838} s={0.9} flag="BRAZIL" mood="happy" prop={PartyHat} rot={-4} />
        <Head x={1730} y={838} s={0.9} flag="JAPAN" mood="shocked" prop={Headband} rot={6} />
      </svg>
    </AbsoluteFill>
  );
};
