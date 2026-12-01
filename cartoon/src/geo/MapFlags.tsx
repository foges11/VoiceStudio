// Real flags painted inside country shapes on the map (creator request, Dec 1 2026).
// Flags: flag-icons 7.2.3 (MIT, public/flags/LICENSE-flag-icons), 4x3 SVGs in public/flags/<iso2>.svg.
// Map name -> ISO code: flag-codes.json (all 233 map countries). Each polygon of a country gets its own flag,
// cropped to cover that polygon's box, so Alaska and the lower 48 each show a full flag.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import CODES from "./flag-codes.json";

const CODE = CODES as Record<string, string>;
export const flagCode = (country: string): string | undefined => CODE[country];
const url = (code: string) => staticFile(`flags/${code}.svg`);

// Remotion doesn't wait for <image> inside an SVG, so hold the frame until every flag we use has loaded
export const useFlags = (countries: string[]) => {
  const key = countries.join("|");
  const [handle] = useState(() => delayRender(`flags: ${key.slice(0, 60)}`));
  useEffect(() => {
    const codes = [...new Set(countries.map(flagCode).filter(Boolean) as string[])];
    Promise.all(
      codes.map(
        (c) =>
          new Promise<void>((res) => {
            const im = new Image();
            im.onload = () => res();
            im.onerror = () => res(); // a missing flag must not hang the render; the country keeps its color
            im.src = url(c);
          }),
      ),
    ).then(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
};

type Shape = { n: string; d: string; lo: string; b: number[] };
// one country polygon filled with its flag; draw it after the normal fill, with the outline on top
export const FlagFill: React.FC<{ c: Shape; i: number; hi: boolean; opacity?: number; stroke: string; strokeWidth: number; prefix: string }> = ({ c, i, hi, opacity = 1, stroke, strokeWidth, prefix }) => {
  const code = flagCode(c.n);
  if (!code || opacity <= 0) return null;
  // the stored box comes from the low-detail outline; pad it so the detailed outline is fully covered
  const [bx0, by0, bx1, by1] = c.b;
  const px = (bx1 - bx0) * 0.12 + 1;
  const py = (by1 - by0) * 0.12 + 1;
  // cover the box with a 4:3 flag ourselves (headless Chrome fits SVG <image>s instead of honoring "slice")
  const [w0, h0] = [bx1 - bx0 + 2 * px, by1 - by0 + 2 * py];
  const [w, h] = w0 / h0 > 4 / 3 ? [w0, (w0 * 3) / 4] : [(h0 * 4) / 3, h0];
  const [cx, cy] = [(bx0 + bx1) / 2, (by0 + by1) / 2];
  const id = `${prefix}-ff-${i}`;
  const d = hi ? c.d : c.lo;
  return (
    <g opacity={opacity}>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <image href={url(code)} x={cx - w / 2} y={cy - h / 2} width={Math.max(w, 0.1)} height={Math.max(h, 0.1)} preserveAspectRatio="none" clipPath={`url(#${id})`} />
      <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </g>
  );
};
