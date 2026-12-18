import { memo } from "react";
import { CLOUDS, STARS, type SceneState } from "@/lib/scene";

/** One cloud: three overlapping ellipses. */
const Cloud = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
    <ellipse cx="0" cy="0" rx="90" ry="26" />
    <ellipse cx="-40" cy="-14" rx="44" ry="30" />
    <ellipse cx="28" cy="-24" rx="52" ry="38" />
  </g>
);

/**
 * Stars, moon, clouds and sun, rendered at the scene's first hour. DayScene
 * repaints them as the hour changes, through the data-k hooks.
 */
export const Sky = memo(function Sky({ scene }: { scene: SceneState }) {
  return (
    <svg className="cel" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g data-k="stars" style={{ opacity: scene.starsOpacity }}>
        {STARS.map(([cx, cy, r, o], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity={o} />
        ))}
      </g>
      <g data-k="moon" style={{ opacity: scene.moonOpacity }}>
        <circle cx="1290" cy="170" r="70" fill="#f7f1da" opacity=".12" />
        <circle cx="1290" cy="170" r="34" fill="#f7f1da" />
        <circle cx="1278" cy="160" r="6" fill="#e5dcc0" />
        <circle cx="1300" cy="182" r="4" fill="#e5dcc0" />
      </g>
      <g data-k="clouds" style={{ opacity: scene.cloudsOpacity }} transform={scene.cloudsTransform} fill={scene.cloudsFill}>
        {CLOUDS.map(([x, y, s]) => (
          <Cloud key={`${x},${y}`} x={x} y={y} s={s} />
        ))}
      </g>
      <g data-k="sun" transform={scene.sunTransform} style={{ opacity: scene.sunOpacity }}>
        <circle r="120" fill="#ffd24a" opacity=".16" />
        <circle r="72" fill="#ffd24a" opacity=".22" />
        <circle data-k="sund" r="44" fill={scene.sunFill} />
      </g>
    </svg>
  );
});
