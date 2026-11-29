// Channel branding for the geography switch: profile picture (800x800) and YouTube banner (2560x1440, safe area 1546x423).
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import WORLD from "./world.json";
import { Beret, Cowboy, Face, FLAGS, Headband, Host, INK, Mood, PartyHat, Ushanka } from "./GeoCast";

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
  if (!ready) return <AbsoluteFill style={{ background: "#2a6fb0" }} />;
  return (
    <AbsoluteFill style={{ background: "#2a6fb0" }}>
      <svg width={2560} height={1440} viewBox="0 0 2560 1440">
        <g transform="translate(1280 720) scale(1.55) translate(-960 -500)">
          {WC.map((c, i) => (
            <path key={i} d={c.lo} fill={rnd(i) < 0.3 ? "#3b4263" : COLORS[Math.floor(rnd(i + 3) * COLORS.length)]} stroke={INK} strokeWidth={1.2} />
          ))}
        </g>
        <rect width={2560} height={1440} fill="#1b1f2e" opacity={0.35} />
        {/* safe area: x 507..2053, y 508..931 */}
        <g transform="translate(640 745) scale(0.85)">
          <Host x={0} y={0} label={false} />
        </g>
        <text x={1320} y={690} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={120} fill="#fff" stroke={INK} strokeWidth={18} paintOrder="stroke">
          COINFLIP MIND
        </text>
        <g transform="translate(1320 790)">
          <rect x={-470} y={-52} width={940} height={96} rx={48} fill={GOLD} stroke={INK} strokeWidth={8} />
          <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill={INK}>
            YOU DECIDE WHICH COUNTRY SURVIVES
          </text>
        </g>
        <Head x={1950} y={620} s={0.6} flag="FRANCE" mood="smug" prop={Beret} rot={8} />
        <Head x={2000} y={840} s={0.5} flag="BRAZIL" mood="happy" prop={PartyHat} rot={-10} />
        <Head x={1880} y={860} s={0.44} flag="USA" mood="cool" prop={Cowboy} rot={6} />
        {/* outside the safe area: only visible on wide screens */}
        <Head x={2250} y={560} s={0.55} flag="JAPAN" mood="shocked" prop={Headband} rot={-8} />
        <Head x={330} y={600} s={0.55} flag="RUSSIA" mood="angry" prop={Ushanka} rot={10} />
      </svg>
    </AbsoluteFill>
  );
};
