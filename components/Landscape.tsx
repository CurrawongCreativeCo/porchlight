import { memo } from "react";
import {
  BALUSTERS,
  BATTENS,
  CANOPY,
  CANOPY_HIGHLIGHTS,
  FILL_AND_STROKE,
  FRONDS,
  STROKED,
  TREELINE,
  type SceneState,
} from "@/lib/scene";

/**
 * The illustrated landscape: hills, treeline, poinciana, palm and the
 * Queenslander. Geometry copied from the reference. Each coloured element
 * carries data-k so DayScene can repaint it as the hour changes.
 */
export const Landscape = memo(function Landscape({ scene }: { scene: SceneState }) {
  /** Colour props for a landscape element: stroke for line work, fill otherwise. */
  const paint = (k: string) => {
    const c = scene.colors[k];
    if (STROKED.has(k)) return { "data-k": k, fill: "none", stroke: c };
    if (FILL_AND_STROKE.has(k)) return { "data-k": k, fill: c, stroke: c };
    return { "data-k": k, fill: c };
  };

  return (
    <svg className="land" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd07a" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffd07a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path {...paint("hills")} d="M0 250C200 205 380 232 560 218C760 202 940 242 1120 220C1300 200 1450 230 1600 212V420H0Z" />
      <path {...paint("trees")} d={TREELINE} />
      <g>
        <path {...paint("trunk")} d="M292 360C296 320 290 290 270 250M300 360C304 316 318 286 350 248M298 330C300 300 302 270 300 236" strokeWidth="12" strokeLinecap="round" />
        <ellipse {...paint("pg")} cx="300" cy="246" rx="150" ry="22" />
        <g {...paint("pc")}>
          {CANOPY.map((e, i) => (
            <ellipse key={i} {...e} />
          ))}
        </g>
        <g {...paint("pr")}>
          {CANOPY_HIGHLIGHTS.map((e, i) => (
            <ellipse key={i} {...e} />
          ))}
        </g>
      </g>
      <g>
        <path {...paint("ptrunk")} d="M1372 362C1370 300 1360 240 1352 192" strokeWidth="10" strokeLinecap="round" />
        <path {...paint("pfr")} d={FRONDS} strokeWidth="9" strokeLinecap="round" />
      </g>
      <ellipse data-k="halo" cx="1000" cy="290" rx="300" ry="120" fill="url(#glow)" style={{ opacity: scene.haloOpacity }} />
      <g>
        <path {...paint("bat")} d="M780 300H1140V354H780Z" />
        <path {...paint("batl")} d={BATTENS} strokeWidth="3" />
        <path {...paint("body")} d="M780 205H955V300H780ZM955 200H1140V300H955Z" />
        <path {...paint("wb")} d="M780 220H955M780 235H955M780 250H955M780 265H955M780 280H955M780 293H955" strokeWidth="1.5" />
        <path {...paint("roof")} d="M766 208L865 138L964 208ZM944 206L978 158H1128L1152 206Z" />
        <path {...paint("fin")} d="M865 140V122" strokeWidth="4" />
        <path {...paint("vent")} d="M840 196L865 178L890 196Z" strokeWidth="2" />
        <g data-k="win" fill={scene.windowFill}>
          <rect x="818" y="226" width="94" height="52" rx="2" />
          <rect x="1060" y="224" width="44" height="38" rx="2" />
          <rect data-k="door" x="996" y="222" width="30" height="46" rx="1" fill={scene.doorFill} />
        </g>
        <path {...paint("awn")} d="M808 212H922V224H808Z" />
        <path {...paint("wf")} d="M849 226V278M880 226V278" strokeWidth="3" />
        <path {...paint("rail")} d="M955 262H1140V267H955ZM952 205V300M1136 205V300" strokeWidth="5" />
        <path {...paint("bal")} d={BALUSTERS} strokeWidth="2.5" />
        <path {...paint("stair")} d="M955 300L968 300L922 360L904 360Z" />
        <path {...paint("srail")} d="M968 272L918 340" strokeWidth="4" />
      </g>
      <path {...paint("ground")} d="M0 356Q400 338 800 352T1600 344V420H0Z" />
    </svg>
  );
});
