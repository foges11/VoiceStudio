// Look test (creator request Dec 1 2026): "high quality" satellite style. NASA Blue Marble (public domain, via the
// three-globe npm package) warped into our Robinson map space by plan/tools/make_sat.py (public/geo/sat-robinson.jpg), a tilted
// 3D camera, a glowing country highlight, an extruded glowing title and a pop-up stat card. 5 s, no audio.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORLD from "./world.json";
import { flagCode, useFlags } from "./MapFlags";

export const SAT_FPS = 30;
export const SAT_FRAMES = 150;
const WC = WORLD.c as { n: string; g: string; d: string; lo: string; b: number[] }[];
const ctr = (nm: string): [number, number] => {
  const c = WC.find((x) => x.n === nm)!;
  return [(c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2];
};
const HI = "Brazil";
const GREEN = "#3dff7a";

type Cam = { cx: number; cy: number; z: number; tilt: number; rot: number };
const A: Cam = { cx: 900, cy: 520, z: 1.25, tilt: 8, rot: -4 };
const B: Cam = { cx: ctr(HI)[0], cy: ctr(HI)[1] + 25, z: 3.1, tilt: 24, rot: 3 };
const camAt = (t: number): Cam => {
  const u = inOut(clamp((t - 0.4) / 1.6));
  const L = (a: number, b: number) => a + (b - a) * u;
  const z = Math.exp(Math.log(A.z) + (Math.log(B.z) - Math.log(A.z)) * u);
  return { cx: L(A.cx, B.cx), cy: L(A.cy, B.cy), z: z * (1 + 0.02 * t), tilt: L(A.tilt, B.tilt), rot: L(A.rot, B.rot) };
};

export const SatLook: React.FC = () => {
  const ready = useFonts();
  useFlags([HI]);
  const t = useCurrentFrame() / SAT_FPS;
  const cam = camAt(t);
  const hiOn = ease(clamp((t - 1.6) / 0.4));
  const glow = 0.7 + 0.3 * Math.sin(t * 5);
  const title = ease(clamp(t / 0.35));
  const card = ease(clamp((t - 2.3) / 0.3));
  const num = Math.round(53 * ease(clamp((t - 2.5) / 0.9)));
  if (!ready) return <AbsoluteFill style={{ background: "#03122b" }} />;
  const c = WC.filter((x) => x.g === HI);
  return (
    <AbsoluteFill style={{ background: "#020a1c", overflow: "hidden" }}>
      {/* the tilted map plane */}
      <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 40%" }}>
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1010,
            width: 0,
            height: 0,
            transform: `rotateX(${cam.tilt}deg) rotateZ(${cam.rot}deg) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)`,
            transformStyle: "preserve-3d",
          }}
        >
          <Img src={staticFile("geo/sat-robinson.jpg")} style={{ position: "absolute", left: -480, top: -240, width: 2880, height: 1440, filter: "saturate(1.25) contrast(1.08) brightness(1.05)" }} />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <defs>
              <filter id="glw" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={6 / cam.z} result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id="hiclip">
                {c.map((x, i) => (
                  <path key={i} d={x.d} />
                ))}
              </clipPath>
            </defs>
            {WC.map((x, i) => (
              <path key={i} d={cam.z > 2 ? x.d : x.lo} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={0.9 / cam.z} />
            ))}
            {hiOn > 0 ? (
              <g opacity={hiOn}>
                <g clipPath="url(#hiclip)">
                  <image href={staticFile(`flags/${flagCode(HI)}.svg`)} x={c[0].b[0] - 10} y={c[0].b[1] - 30} width={c[0].b[2] - c[0].b[0] + 20} height={c[0].b[3] - c[0].b[1] + 40} preserveAspectRatio="none" opacity={0.0} />
                  <rect x={0} y={0} width={1920} height={1080} fill={GREEN} opacity={0.5 * glow} />
                </g>
                {c.map((x, i) => (
                  <path key={i} d={x.d} fill="none" stroke={GREEN} strokeWidth={3.2 / cam.z} filter="url(#glw)" />
                ))}
              </g>
            ) : null}
          </svg>
        </div>
      </AbsoluteFill>
      {/* depth: sky haze at the top, vignette, slow light sweep */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,10,28,0.85) 0%, rgba(2,10,28,0) 28%, rgba(2,10,28,0) 75%, rgba(2,10,28,0.7) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,255,255,0) ${-40 + t * 40}%, rgba(255,255,255,0.10) ${-30 + t * 40}%, rgba(255,255,255,0) ${-20 + t * 40}%)` }} />
      {/* extruded glowing title */}
      <div
        style={{
          position: "absolute",
          top: 230,
          width: "100%",
          textAlign: "center",
          fontFamily: "Poppins",
          fontWeight: 800,
          fontSize: 108,
          lineHeight: 1.0,
          color: "#fff6d0",
          transform: `scale(${0.8 + 0.2 * title}) perspective(800px) rotateX(${12 * (1 - title)}deg)`,
          opacity: title,
          textShadow:
            "0 2px 0 #e0a800, 0 4px 0 #c78f00, 0 6px 0 #a87800, 0 8px 0 #8a6200, 0 10px 0 #6e4e00, 0 14px 18px rgba(0,0,0,0.6), 0 0 40px rgba(255,200,40,0.65)",
        }}
      >
        HOURS TO BUY
        <br />
        <span style={{ color: "#fff", textShadow: "0 2px 0 #c22, 0 4px 0 #a11, 0 6px 0 #811, 0 8px 0 #611, 0 14px 18px rgba(0,0,0,0.6), 0 0 44px rgba(255,70,60,0.75)" }}>GTA 6</span>
      </div>
      {/* stat card with flag + counting number */}
      {card > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 1340,
            width: 600,
            height: 200,
            borderRadius: 36,
            background: "linear-gradient(160deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))",
            border: "3px solid rgba(255,255,255,0.55)",
            backdropFilter: "blur(8px)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5), inset 0 0 30px rgba(255,255,255,0.15)",
            display: "flex",
            alignItems: "center",
            gap: 28,
            padding: "0 36px",
            transform: `translateY(${40 * (1 - card)}px) scale(${0.85 + 0.15 * card})`,
            opacity: card,
          }}
        >
          <Img src={staticFile(`flags/${flagCode(HI)}.svg`)} style={{ width: 130, height: 130, borderRadius: 65, objectFit: "cover", border: "5px solid #fff", boxShadow: `0 0 30px ${GREEN}` }} />
          <div style={{ fontFamily: "Poppins", fontWeight: 800, color: "#fff" }}>
            <div style={{ fontSize: 44, letterSpacing: 2, opacity: 0.9 }}>BRAZIL</div>
            <div style={{ fontSize: 92, lineHeight: 0.95, color: GREEN, textShadow: `0 0 26px ${GREEN}` }}>{num} HRS</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
