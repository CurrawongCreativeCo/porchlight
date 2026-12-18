/**
 * The "A day at 61 Harte" scene: generated geometry and the maths that turns
 * an hour into colours and positions. Ported from the reference so it renders
 * identically, including the seeded random sprinkle (seed 7, same generator,
 * same call order: stars, treeline, canopy, canopy highlights).
 */
import { property, type DayMoment } from "@/content/property";
import { clamp, goldAt, luminance, mix, nightAt, skyAt, warm, type SkyKey } from "@/lib/color";

const day = property.day;
const SKY = day.sky as SkyKey[];
export const MOMENTS: DayMoment[] = day.moments;

/* ---------- seeded geometry ---------- */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** [cx, cy, r, opacity] as the reference prints them. */
export const STARS: [string, string, string, string][] = Array.from({ length: 90 }, () => {
  const x = rnd() * 1600;
  const y = rnd() * 520;
  const r = 0.6 + rnd() * 1.6;
  const o = rnd();
  return [x.toFixed(0), y.toFixed(0), r.toFixed(1), (0.35 + o * 0.65).toFixed(2)];
});

export const TREELINE = (() => {
  let d = "M0 300";
  for (let x = 0; x <= 1640; x += 60) {
    const r = 26 + rnd() * 34;
    d += ` Q${x + 30} ${300 - r * 1.5} ${x + 60} ${300 - rnd() * 12}`;
  }
  return d + " V420 H0Z";
})();

type Ellipse = { cx: string; cy: string; rx: string; ry: string };

export const CANOPY: Ellipse[] = (() => {
  const out: Ellipse[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI;
    const x = 300 + Math.cos(a) * (150 + rnd() * 30);
    const y = 230 - Math.sin(a) * (38 + rnd() * 20);
    const rx = (48 + rnd() * 30).toFixed(0);
    const ry = (24 + rnd() * 12).toFixed(0);
    out.push({ cx: x.toFixed(0), cy: y.toFixed(0), rx, ry });
  }
  out.push({ cx: "300", cy: "214", rx: "170", ry: "44" });
  return out;
})();

export const CANOPY_HIGHLIGHTS: Ellipse[] = (() => {
  const out: Ellipse[] = [];
  for (let i = 0; i < 16; i++) {
    const x = 150 + rnd() * 300;
    const y = 190 + rnd() * 45;
    const rx = (14 + rnd() * 16).toFixed(0);
    const ry = (7 + rnd() * 6).toFixed(0);
    out.push({ cx: x.toFixed(0), cy: y.toFixed(0), rx, ry });
  }
  return out;
})();

export const BATTENS = (() => {
  let d = "";
  for (let x = 786; x < 1140; x += 12) d += `M${x} 300V352`;
  return d;
})();

export const BALUSTERS = (() => {
  let d = "";
  for (let x = 962; x < 1134; x += 9) d += `M${x} 266V300`;
  return d;
})();

export const FRONDS = (() => {
  let d = "";
  const fronds: [number, number][] = [[-160, 120], [-130, 130], [-95, 110], [-60, 120], [-25, 125], [10, 105], [40, 95]];
  for (const [a, l] of fronds) {
    const r = (a * Math.PI) / 180;
    const ex = 1352 + Math.cos(r) * l;
    const ey = 192 + Math.sin(r) * l * 0.6 + 30;
    d += `M1352 192Q${(1352 + Math.cos(r) * l * 0.5).toFixed(0)} ${(192 + Math.sin(r) * l * 0.5 - 25).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`;
  }
  return d;
})();

export const CLOUDS: [x: number, y: number, scale: number][] = [
  [220, 170, 1],
  [760, 110, 0.8],
  [1180, 250, 1.2],
  [1500, 140, 0.7],
  [-200, 280, 0.9],
];

/* ---------- landscape colours ---------- */
const LANDSCAPE = day.landscape as Record<string, [string, string]>;
export const LANDSCAPE_KEYS = Object.keys(LANDSCAPE);
/** Elements drawn as lines: their colour goes on stroke. */
export const STROKED = new Set(["trunk", "batl", "wb", "fin", "vent", "wf", "bal", "srail", "ptrunk", "pfr"]);
/** Filled elements whose outline also takes the colour. */
export const FILL_AND_STROKE = new Set(["rail"]);

/* ---------- hour to scene ---------- */
export type SceneState = {
  skyBackground: string;
  ink: string;
  sunTransform: string;
  sunOpacity: number;
  sunFill: string;
  starsOpacity: number;
  cloudsOpacity: number;
  cloudsTransform: string;
  cloudsFill: string;
  moonOpacity: number;
  colors: Record<string, string>;
  windowFill: string;
  doorFill: string;
  haloOpacity: number;
};

export function sceneAt(h: number): SceneState {
  const [s1, s2] = skyAt(h, SKY);
  const n = nightAt(h);
  const g = goldAt(h);
  const t = clamp((h - 5) / (18.9 - 5));
  const sx = 100 + t * 1400;
  const sy = 780 - 640 * Math.sin(Math.PI * t);
  const colors: Record<string, string> = {};
  for (const id of LANDSCAPE_KEYS) {
    const [a, b] = LANDSCAPE[id];
    colors[id] = mix(mix(a, warm(a), g), b, n * 0.92);
  }
  const lit = clamp(clamp((h - 17.6) / 1.2) * (h < 22 ? 1 : 0) + clamp((6.2 - h) / 0.6));
  return {
    skyBackground: `linear-gradient(180deg,${s1} 0%,${s2} 62%)`,
    ink: luminance(mix(s1, s2, 0.4)) < 0.38 ? "#ffffff" : "#10302f",
    sunTransform: `translate(${sx} ${sy})`,
    sunOpacity: h > 18.95 || h < 5 ? 0 : 1,
    sunFill: mix("#ffd24a", "#ff9a4a", g),
    starsOpacity: n,
    cloudsOpacity: (1 - n) * (0.55 + 0.3 * (1 - g)),
    cloudsTransform: `translate(${(h - 5) * 34} 0)`,
    cloudsFill: mix("#ffffff", "#ffc2a0", g),
    moonOpacity: n,
    colors,
    windowFill: mix("#9fc3d2", "#ffcf7a", lit),
    doorFill: mix("#8fae94", "#e8b25e", lit * 0.7),
    haloOpacity: lit * 0.9,
  };
}

/* ---------- scroll to hour ---------- */
const N = MOMENTS.length;
/** Scroll progress at which each moment sits: evenly spaced, centred in its slot. */
export const MOMENT_POINTS = MOMENTS.map((_, i) => (i + 0.5) / N);

/** Scroll progress (0 to 1) to an hour, easing in and out between moments. */
export function hourAt(p: number): number {
  const P = [0, ...MOMENT_POINTS, 1];
  const H = [day.startHour, ...MOMENTS.map((m) => m.hour), day.endHour];
  let i = P.findIndex((v) => v > p);
  if (i <= 0) i = i < 0 ? P.length - 1 : 1;
  const t = clamp((p - P[i - 1]) / (P[i] - P[i - 1]));
  const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  return H[i - 1] + (H[i] - H[i - 1]) * e;
}

/** Which moment's copy shows at a scroll progress. */
export function momentAt(p: number): number {
  let i = 0;
  for (let j = 0; j < N; j++) if (p >= MOMENT_POINTS[j] - 0.5 / N) i = j;
  return i;
}

/** "6:30" and "am" for an hour like 6.5. */
export function clock(h: number): { time: string; suffix: string } {
  const H = Math.floor(h);
  const M = Math.round((h - H) * 60);
  const hh = ((H + 11) % 12) + 1;
  return { time: `${hh}:${String(M).padStart(2, "0")}`, suffix: H < 12 ? property.ui.day.am : property.ui.day.pm };
}

