// Geo Short 8 (vertical): GTA 6 hours-of-work, satellite look (A/B test against GeoShort7's flat cartoon map).
// New script and order (opens on India's 57 h), new visuals: NASA Blue Marble warped to the map's Robinson projection
// (plan/tools/make_sat.py -> public/geo/sat-robinson.jpg), tilted camera, glowing countries, glass stat cards.
// Hook (creator pick): "How many hours would you have to work to buy GTA 6?" then India lights up.
// Data + sources: plan/gta-short-data.md. No game art, logo or footage. Ends on the frame-0 shot so it loops.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { clamp, ease, inOut } from "../coinflip/Ep1Test";
import WORDS_JSON from "./short8-words.json";
import WORLD from "./world.json";
import { flagCode, useFlags } from "./MapFlags";

export const GS8_FPS = 30;
const WORDS = WORDS_JSON as [string, number, number][];
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TW = (w: string, after = 0) => {
  const x = WORDS.find((y) => y[1] >= after - 0.05 && n(y[0]).startsWith(n(w)));
  if (!x) throw new Error(`no word ${w}`);
  return x[1];
};
const END = WORDS[WORDS.length - 1][2];
export const GS8_FRAMES = Math.ceil((END + 0.9) * GS8_FPS);

const WC = WORLD.c as { n: string; g: string; d: string; lo: string; b: number[] }[];
const ctr = (nm: string): [number, number] => {
  if (nm === "United States of America") return [450, 345]; // lower 48 (the box includes Alaska)
  const c = WC.find((x) => x.n === nm)!;
  return [(c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2];
};
const heat = (h: number) => (h < 8 ? "#3dff7a" : h < 15 ? "#ffd84a" : h < 40 ? "#ff9a3d" : "#ff4b4b");

const T = {
  india: TW("india"),
  brazil: TW("brazil"),
  mexico: TW("mexico"),
  turkey: TW("turkey"),
  usa: TW("america"),
  germany: TW("germany"),
  same: TW("same"),
  where: TW("where"),
  comment: TW("comment"),
};
const LOOP = END + 0.35; // camera and India card return to the frame-0 shot

// [map name, label, hours, at, zoom]
const BEATS: [string, string, number, number, number][] = [
  ["India", "INDIA", 57, T.india, 3.0],
  ["Brazil", "BRAZIL", 53, T.brazil, 2.6],
  ["Mexico", "MEXICO", 38, T.mexico, 3.4],
  ["Turkey", "TURKEY", 27, T.turkey, 4.2],
  ["United States of America", "USA", 11, T.usa, 2.6],
  ["Germany", "GERMANY", 5.8, T.germany, 5.5],
];
const beatAt = (t: number) => {
  let i = -1;
  BEATS.forEach((b, j) => {
    if (t >= b[3] - 0.25) i = j;
  });
  return i;
};
const ALL = T.same - 0.25;

type Cam = { cx: number; cy: number; z: number; tilt: number; rot: number };
const shotOf = (i: number): Cam => {
  const [nm, , , , z] = BEATS[i];
  const [cx, cy] = ctr(nm);
  return { cx, cy: cy + 18, z, tilt: 24, rot: i % 2 ? -3 : 3 };
};
const WIDE: Cam = { cx: 960, cy: 500, z: 0.86, tilt: 0, rot: 0 }; // USA to India in one frame
const SHOTS: [number, Cam][] = [
  ...BEATS.map((b, i): [number, Cam] => [i === 0 ? 0 : b[3] - 0.35, shotOf(i)]),
  [ALL, WIDE],
  [LOOP - 0.5, shotOf(0)],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++;
  const base = SHOTS[i][1];
  if (i === 0) return { ...base, z: base.z * (1 + 0.04 * t) }; // frame 0 is already moving
  const A = SHOTS[i - 1][1];
  const u = inOut(clamp((t - SHOTS[i][0]) / 0.5));
  const L = (a: number, b: number) => a + (b - a) * u;
  const far = Math.hypot(base.cx - A.cx, base.cy - A.cy) > 150;
  const z = Math.exp(Math.log(A.z) + (Math.log(base.z) - Math.log(A.z)) * u) * (far ? 1 - 0.45 * Math.sin(Math.PI * u) : 1);
  return { cx: L(A.cx, base.cx), cy: L(A.cy, base.cy), z, tilt: L(A.tilt, base.tilt), rot: L(A.rot, base.rot) };
};
// glow strength of each country: on during its beat, on again in the wide shot, India again at the loop
const litOf = (k: string, t: number) => {
  const i = BEATS.findIndex((b) => b[0] === k);
  const [, , , at] = BEATS[i];
  const next = i + 1 < BEATS.length ? BEATS[i + 1][3] - 0.3 : ALL;
  const own = clamp((t - (at - 0.15)) / 0.25) * clamp((next + 0.1 - t) / 0.25);
  const wide = t >= ALL + 0.3 && t < LOOP - 0.5 ? clamp((t - ALL - 0.3) / 0.3) : 0;
  return Math.max(own, wide);
};

const MapPlane: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const pulse = 0.75 + 0.25 * Math.sin(t * 5);
  return (
    <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 38%" }}>
      <div style={{ position: "absolute", left: 540, top: 1030, transform: `rotateX(${cam.tilt}deg) rotateZ(${cam.rot}deg) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>
        <Img src={staticFile("geo/sat-robinson.jpg")} style={{ position: "absolute", left: -480, top: -240, width: 2880, height: 1440, filter: "saturate(1.25) contrast(1.08) brightness(1.04)" }} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id="g8" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={6 / cam.z} result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {WC.map((x, i) => (
            <path key={i} d={cam.z > 2.2 ? x.d : x.lo} fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth={0.9 / cam.z} />
          ))}
          {BEATS.map(([k, , h]) => {
            const o = litOf(k, t);
            if (o <= 0) return null;
            const col = heat(h);
            return (
              <g key={k} opacity={o}>
                {WC.filter((x) => x.g === k).map((x, i) => (
                  <g key={i}>
                    <path d={x.d} fill={col} opacity={0.45 * pulse} />
                    <path d={x.d} fill="none" stroke={col} strokeWidth={3.2 / cam.z} filter="url(#g8)" />
                  </g>
                ))}
              </g>
            );
          })}
          {/* glowing hour tags in the wide shot */}
          {t >= ALL + 0.4 && t < LOOP - 0.5
            ? BEATS.map(([k, , h]) => {
                const [x0, y0] = ctr(k);
                const [x, y] = k === "Germany" ? [x0 - 40, y0 - 55] : k === "Turkey" ? [x0 + 35, y0 + 30] : [x0, y0];
                const o = ease((t - ALL - 0.4) / 0.3);
                return (
                  <g key={k} transform={`translate(${x} ${y}) scale(${(1.35 / cam.z) * (0.7 + 0.3 * o)})`} opacity={o}>
                    <rect x={-70} y={-34} width={140} height={62} rx={18} fill="rgba(8,16,36,0.78)" stroke={heat(h)} strokeWidth={4} />
                    <text y={13} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={40} fill={heat(h)}>
                      {`${h}h`}
                    </text>
                  </g>
                );
              })
            : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 190,
      width: "100%",
      textAlign: "center",
      fontFamily: "Poppins",
      fontWeight: 800,
      fontSize: 96,
      lineHeight: 1.02,
      color: "#fff6d0",
      textShadow: "0 2px 0 #e0a800, 0 4px 0 #c78f00, 0 6px 0 #a87800, 0 8px 0 #8a6200, 0 10px 0 #6e4e00, 0 14px 18px rgba(0,0,0,0.6), 0 0 40px rgba(255,200,40,0.6)",
    }}
  >
    HOURS OF WORK
    <br />
    <span style={{ color: "#fff", textShadow: "0 2px 0 #c22, 0 4px 0 #a11, 0 6px 0 #811, 0 8px 0 #611, 0 14px 18px rgba(0,0,0,0.6), 0 0 44px rgba(255,70,60,0.7)" }}>TO BUY GTA 6</span>
  </div>
);

const Card: React.FC<{ t: number }> = ({ t }) => {
  const i = beatAt(t);
  if (i < 0 || t >= ALL - 0.1) return null;
  const [k, label, h, at] = BEATS[i];
  const a = Math.max(0, at - 0.15);
  const o = ease(clamp((t - a) / 0.25));
  const count = h * ease(clamp((t - a) / 0.6));
  const col = heat(h);
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 330,
        top: 1230,
        width: 660,
        height: 210,
        borderRadius: 38,
        background: "linear-gradient(160deg, rgba(30,40,70,0.82), rgba(8,14,32,0.88))", // dark glass so red/orange numbers read over desert
        border: "3px solid rgba(255,255,255,0.55)",
        backdropFilter: "blur(8px)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5), inset 0 0 30px rgba(255,255,255,0.15)",
        display: "flex",
        alignItems: "center",
        gap: 30,
        padding: "0 40px",
        transform: `translateY(${40 * (1 - o)}px) scale(${0.85 + 0.15 * o})`,
        opacity: o,
      }}
    >
      <Img src={staticFile(`flags/${flagCode(k)}.svg`)} style={{ width: 136, height: 136, borderRadius: 68, objectFit: "cover", border: "5px solid #fff", boxShadow: `0 0 30px ${col}` }} />
      <div style={{ fontFamily: "Poppins", fontWeight: 800, color: "#fff" }}>
        <div style={{ fontSize: 46, letterSpacing: 2, opacity: 0.92 }}>{label}</div>
        <div style={{ fontSize: 98, lineHeight: 0.95, color: col, textShadow: `0 0 26px ${col}` }}>{`${count.toFixed(h % 1 ? 1 : 0)} HRS`}</div>
      </div>
    </div>
  );
};

const HookCard: React.FC<{ t: number }> = ({ t }) => {
  const on = t < T.india - 0.15 || t >= LOOP - 0.4;
  if (!on) return null;
  const o = t < T.india - 0.15 ? clamp((T.india - 0.15 - t) / 0.2) : ease(clamp((t - LOOP + 0.4) / 0.25));
  const pulse = 1 + 0.04 * Math.sin(t * 9);
  return (
    <div style={{ position: "absolute", left: 540 - 300, top: 1230, width: 600, height: 210, borderRadius: 38, background: "linear-gradient(160deg, rgba(30,40,70,0.82), rgba(8,14,32,0.88))", border: "3px solid rgba(255,255,255,0.55)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, opacity: o, transform: `scale(${pulse})`, fontFamily: "Poppins", fontWeight: 800 }}>
      <div style={{ fontSize: 120, lineHeight: 1, color: "#ffd84a", textShadow: "0 0 30px rgba(255,216,74,0.8)" }}>?</div>
      <div style={{ color: "#fff", fontSize: 64, lineHeight: 1.0 }}>
        YOUR
        <br />
        <span style={{ color: "#ffd84a", textShadow: "0 0 26px rgba(255,216,74,0.7)" }}>HOURS</span>
      </div>
    </div>
  );
};

const SameGame: React.FC<{ t: number }> = ({ t }) => {
  const a = T.same - 0.1;
  const b = T.where - 0.15;
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.2) * clamp((b - t) / 0.2);
  return (
    <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 800, fontSize: 84, color: "#fff", opacity: o, transform: `scale(${0.85 + 0.15 * o})`, textShadow: "0 6px 0 #1b1f2e, 0 0 30px rgba(255,255,255,0.4)" }}>
      SAME GAME.
      <br />
      <span style={{ color: "#ff4b4b", textShadow: "0 6px 0 #5a0d0d, 0 0 34px rgba(255,75,75,0.8)" }}>DIFFERENT PRICE.</span>
    </div>
  );
};

const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const a = T.where - 0.15;
  const b = LOOP - 0.45;
  if (t < a || t >= b) return null;
  const o = ease((t - a) / 0.25) * clamp((b - t) / 0.2);
  const typed = "Your country".slice(0, Math.max(0, Math.floor((t - T.comment) * 14)));
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 400,
        top: 1230,
        width: 800,
        height: 190,
        borderRadius: 36,
        background: "linear-gradient(160deg, rgba(255,255,255,0.26), rgba(255,255,255,0.08))",
        border: "3px solid rgba(255,255,255,0.6)",
        backdropFilter: "blur(8px)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        gap: 26,
        padding: "0 36px",
        opacity: o,
        transform: `translateY(${40 * (1 - o)}px)`,
        fontFamily: "Poppins",
        fontWeight: 800,
        color: "#fff",
      }}
    >
      <div style={{ width: 96, height: 96, borderRadius: 48, background: "#8fd0ff", border: "5px solid #fff", flex: "none" }} />
      <div>
        <div style={{ fontSize: 34, opacity: 0.8 }}>@you · comment</div>
        <div style={{ fontSize: 70, color: "#ffd84a", textShadow: "0 0 24px rgba(255,216,74,0.7)" }}>
          {typed}
          <span style={{ opacity: Math.floor(t * 4) % 2 }}>|</span>
        </div>
      </div>
    </div>
  );
};

const CAPS: [number, string][] = [
  [0, "HOW MANY HOURS FOR YOU?"],
  [T.india, "INDIA: 57 HOURS"],
  [T.brazil, "BRAZIL: 53"],
  [T.mexico, "MEXICO: 38"],
  [T.turkey, "TURKEY: 27"],
  [T.usa - 0.3, "BUT AMERICA?"],
  [TW("just", T.usa), "JUST 11"],
  [T.germany, "GERMANY: UNDER 6"],
  [T.same, "SAME GAME"],
  [TW("price", T.same) - 0.3, "DIFFERENT PRICE"],
  [T.where, "WHAT DOES IT COST YOU?"],
  [T.comment, "COMMENT YOUR COUNTRY"],
  [LOOP - 0.4, "HOW MANY HOURS FOR YOU?"],
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  CAPS.forEach(([x], j) => {
    if (t >= x - 0.05) i = j;
  });
  if (i < 0) return null;
  const [x, txt] = CAPS[i];
  const k = i === 0 || i === CAPS.length - 1 ? 1 : 0.85 + 0.15 * ease((t - x + 0.05) / 0.12);
  return (
    <div style={{ position: "absolute", top: 1560, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 800, fontSize: txt.length > 16 ? 70 : 88, color: "#fff", transform: `scale(${k})`, WebkitTextStroke: "3px #0b1020", textShadow: "0 6px 0 #0b1020, 0 0 24px rgba(0,0,0,0.6)" }}>
      {txt}
    </div>
  );
};

type Sfx = "pop" | "zap" | "tick" | "thud" | "swoosh" | "ding" | "whoosh" | "boom" | "riser";
const VOL: Record<Sfx, number> = { pop: 0.25, zap: 0.25, tick: 0.17, thud: 0.33, swoosh: 0.2, ding: 0.23, whoosh: 0.2, boom: 0.45, riser: 0.23 };
const SFX: [number, Sfx][] = [
  [0, "riser"],
  [T.india - 0.1, "thud"],
  ...BEATS.slice(1).flatMap(([, , , a]): [number, Sfx][] => [[a - 0.35, "whoosh"], [a - 0.1, "pop"]]),
  [ALL, "boom"],
  [T.comment - 0.1, "ding"],
  [LOOP - 0.5, "whoosh"],
];

export const GeoShort8: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const ready = useFonts();
  useFlags(BEATS.map(([k]) => k));
  const t = useCurrentFrame() / GS8_FPS;
  if (!ready) return <AbsoluteFill style={{ background: "#020a1c" }} />;
  return (
    <AbsoluteFill style={{ background: "#020a1c", overflow: "hidden" }}>
      <MapPlane t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,10,28,0.9) 0%, rgba(2,10,28,0.25) 24%, rgba(2,10,28,0) 40%, rgba(2,10,28,0) 72%, rgba(2,10,28,0.75) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {/* wide shot: the whole map can't fill a 9:16 frame, so frame it as a band with dark space above and below */}
      <AbsoluteFill style={{ opacity: clamp((t - ALL) / 0.4) * clamp((LOOP - 0.5 - t) / 0.4), background: "linear-gradient(180deg, #020a1c 0%, #020a1c 25%, rgba(2,10,28,0) 31%, rgba(2,10,28,0) 72%, #020a1c 78%, #020a1c 100%)" }} />
      <Title />
      <HookCard t={t} />
      <Card t={t} />
      <SameGame t={t} />
      <CommentCard t={t} />
      <Caption t={t} />
      {audio ? <Audio src={staticFile("geo/short8-vo.wav")} /> : null}
      {audio
        ? SFX.map(([a, k], i) => (
            <Sequence key={i} from={Math.max(0, Math.round(a * GS8_FPS))} durationInFrames={45}>
              <Audio src={staticFile(`geo/sfx/${k}.wav`)} volume={VOL[k]} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
