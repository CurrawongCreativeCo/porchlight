/** Colour helpers for the day scene, ported from the reference. */

export type SkyKey = [hour: number, top: string, bottom: string];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const hexToRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

/** Linear mix of two #rrggbb colours; t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
}

/** Relative luminance (without gamma), as the reference uses it to pick text colour. */
export function luminance(c: string): number {
  const [r, g, b] = hexToRgb(c).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Sky [top, bottom] at an hour, interpolated linearly between keyframes. */
export function skyAt(h: number, sky: SkyKey[]): [string, string] {
  let i = sky.findIndex((s) => s[0] > h);
  if (i <= 0) i = i < 0 ? sky.length - 1 : 1;
  const a = sky[i - 1];
  const b = sky[i];
  const t = clamp((h - a[0]) / (b[0] - a[0]));
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

/** 0 by day, 1 at night: ramps after sunset (18.9) and before dawn (5.9). */
export const nightAt = (h: number) => clamp((h - 18.9) / 1.1) + clamp((5.9 - h) / 0.9);
/** Golden hour, peaking at 18.1. */
export const goldAt = (h: number) => clamp(1 - Math.abs(h - 18.1) / 1.3);
/** Golden hour warms a day colour toward #ff8a4a by 28%. */
export const warm = (c: string) => mix(c, "#ff8a4a", 0.28);
