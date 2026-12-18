"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { property, type PlaceCategory } from "@/content/property";
import { clamp } from "@/lib/color";
import {
  CITY_DISTANCE,
  CITY_XY,
  HOME_XY,
  PLACES,
  formatDistance,
  placeById,
  placesIn,
  ringRadiusPx,
  type XY,
} from "@/lib/geo";
import { fill } from "@/lib/text";
import { PlaceList, categoryColor } from "@/components/PlaceList";

const area = property.area;
const map = area.map;
const ui = property.ui.area;
const SIZE = map.sizePx; // overlay coordinates are in this square

const zoomButton =
  "h-11 w-11 rounded-xl border-0 bg-white text-[22px] font-semibold text-teal shadow-[0_3px_10px_#0003]";

type View = { s: number; cx: number; cy: number };

/** Keep the view inside the image at its zoom level. */
const clampView = (v: View): View => {
  const h = SIZE / 2 / v.s;
  return { s: v.s, cx: clamp(v.cx, h, SIZE - h), cy: clamp(v.cy, h, SIZE - h) };
};
const midpoint = (xy: XY): XY => [(xy[0] + HOME_XY[0]) / 2, (xy[1] + HOME_XY[1]) / 2];

/**
 * A label pill: white (or flame for the house) with its width measured from the
 * rendered text, kept inside the map, above or below its point.
 */
function Pill({ x, y, text, home, W, hy, fontsReady }: { x: number; y: number; text: string; home?: boolean; W: number; hy: number; fontsReady: number }) {
  const rect = useRef<SVGRectElement>(null);
  const label = useRef<SVGTextElement>(null);
  useLayoutEffect(() => {
    const r = rect.current;
    const t = label.current;
    if (!r || !t) return;
    const pw = t.getBBox().width + 22;
    const lx = Math.min(Math.max(x - pw / 2, 6), W - pw - 6);
    let ly = home ? y + 24 : y < hy - 24 ? y - 44 : y + 18;
    ly = Math.min(Math.max(ly, 6), W - 34);
    t.setAttribute("x", String(lx + 11));
    t.setAttribute("y", String(ly + 19));
    r.setAttribute("x", String(lx));
    r.setAttribute("y", String(ly));
    r.setAttribute("width", String(pw));
  }, [x, y, text, home, W, hy, fontsReady]);
  return (
    <g>
      <rect ref={rect} height="28" rx="14" fill={home ? "#c8401f" : "#fff"} stroke={home ? "none" : "#10302f22"} />
      <text ref={label} fontSize="14" fontWeight="700" fill={home ? "#fff" : "#10302f"}>
        {text}
      </text>
    </g>
  );
}

export function AreaMap() {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [fontsReady, setFontsReady] = useState(0);
  const [cat, setCat] = useState<PlaceCategory>(area.defaultCategory);
  const [selId, setSelId] = useState(() => placesIn(area.defaultCategory)[0].id);
  const [view, setView] = useState<View>({ s: 1, cx: SIZE / 2, cy: SIZE / 2 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<[number, number, number, number] | null>(null);
  const moved = useRef(false);
  const sel = placeById(selId);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    // Re-measure the label pills once the web font has arrived.
    void document.fonts.ready.then(() => setFontsReady((n) => n + 1));
    return () => ro.disconnect();
  }, []);

  /** At zoom, centre on the midpoint between the house and the selected place. */
  const focus = (v: View, id: string): View => {
    if (v.s <= 1) return v;
    const [cx, cy] = midpoint(placeById(id).xy);
    return clampView({ s: v.s, cx, cy });
  };
  const pickPlace = (id: string) => {
    setSelId(id);
    setCat(placeById(id).category);
    setView((v) => focus(v, id));
  };
  const pickCategory = (c: PlaceCategory) => {
    const id = placesIn(c)[0].id;
    setCat(c);
    setSelId(id);
    setView((v) => focus(v, id));
  };
  const zoomIn = () =>
    setView((v) => {
      const s = Math.min(3, v.s + 1);
      if (s === 2) {
        const [cx, cy] = midpoint(sel.xy);
        return clampView({ s, cx, cy });
      }
      return clampView({ ...v, s });
    });
  const zoomOut = () => setView((v) => clampView({ ...v, s: Math.max(1, v.s - 1) }));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (view.s === 1 || (e.target as Element).closest("button")) return;
    drag.current = [e.clientX, e.clientY, view.cx, view.cy];
    moved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const k = (e.currentTarget.clientWidth / SIZE) * view.s;
    const dx = e.clientX - d[0];
    const dy = e.clientY - d[1];
    if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
    setView(clampView({ s: view.s, cx: d[2] - dx / k, cy: d[3] - dy / k }));
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
    setTimeout(() => (moved.current = false), 0);
  };

  /* ---------- geometry at the current size and view ---------- */
  const k = (W / SIZE) * view.s;
  const ox = W / 2 - view.cx * k;
  const oy = W / 2 - view.cy * k;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy + y * k;
  const hx = X(HOME_XY[0]);
  const hy = Y(HOME_XY[1]);
  const railPoints = map.rail.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ");
  const labelScale = Math.min(1.35, 0.55 + W / 1100) * (view.s > 1 ? 1.15 : 1);
  const rings = area.walkRings;

  // City pointer: where the line from the house toward the CBD meets the map edge.
  const city = (() => {
    const a = Math.atan2(Y(CITY_XY[1]) - hy, X(CITY_XY[0]) - hx);
    const m = 30;
    const c = Math.cos(a);
    const s = Math.sin(a);
    let t = Infinity;
    if (c > 0) t = Math.min(t, (W - m - hx) / c);
    if (c < 0) t = Math.min(t, (m - hx) / c);
    if (s > 0) t = Math.min(t, (W - m - hy) / s);
    if (s < 0) t = Math.min(t, (m - hy) / s);
    return { x: hx + c * t, y: hy + s * t, deg: (a * 180) / Math.PI };
  })();

  return (
    <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start gap-[clamp(20px,3.4vw,48px)] max-[900px]:grid-cols-[minmax(0,1fr)]">
      <div
        ref={box}
        className={`relative aspect-square overflow-hidden rounded-[28px] bg-[#f7f0e6] shadow-[0_40px_80px_-40px_#000a] [&_text]:font-sans ${
          view.s > 1 ? "cursor-grab touch-none" : "touch-pan-y"
        } ${dragging ? "cursor-grabbing" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* A plain img: it is transformed for zoom and pan, so next/image adds nothing here. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={map.src}
          alt=""
          width={map.renderedPx}
          height={map.renderedPx}
          draggable={false}
          loading="lazy"
          decoding="async"
          className={`absolute top-0 left-0 max-w-none origin-top-left ${
            W && !dragging ? "transition-transform duration-[450ms] ease-[cubic-bezier(.2,.7,.2,1)]" : ""
          }`}
          style={
            W
              ? { width: map.renderedPx, height: map.renderedPx, transform: `translate(${ox}px,${oy}px) scale(${(k * SIZE) / map.renderedPx})` }
              : { width: "100%", height: "100%" }
          }
        />
        <svg role="img" aria-label={ui.mapLabel} className="absolute inset-0 h-full w-full">
          {W > 0 && (
            <>
              <polyline points={railPoints} fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
              <polyline points={railPoints} fill="none" stroke="#5a6b6a" strokeWidth="3" strokeDasharray="9 7" strokeLinejoin="round" />
              {map.labels.map(([t, x, y, r, f]) => (
                <text
                  key={t}
                  x={X(x)}
                  y={Y(y)}
                  transform={`rotate(${r} ${X(x)} ${Y(y)})`}
                  textAnchor="middle"
                  // The reference names Instrument Serif here, but its `.map text` rule wins,
                  // so the labels render in Figtree italic. Matched as rendered.
                  fontStyle="italic"
                  fontSize={f * labelScale}
                  fill="#244a48"
                  fillOpacity=".75"
                >
                  {t}
                </text>
              ))}
              {rings.map((m, i) => {
                const r = ringRadiusPx(m) * k;
                return (
                  <g key={m}>
                    <circle
                      cx={hx}
                      cy={hy}
                      r={r}
                      fill={i === 0 ? "#c8401f" : "none"}
                      fillOpacity=".07"
                      stroke="#c8401f"
                      strokeOpacity=".55"
                      strokeWidth="1.5"
                      strokeDasharray={i === rings.length - 1 ? "2 6" : "6 5"}
                    />
                    <text x={hx + r * 0.72 + 4} y={hy - r * 0.72 - 4} fontSize="12" fontWeight="700" fill="#a33416">
                      {fill(ui.minutes, { n: m })}
                    </text>
                  </g>
                );
              })}
              <line x1={hx} y1={hy} x2={X(sel.xy[0])} y2={Y(sel.xy[1])} stroke="#10302f" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
              {PLACES.map((p) => {
                const on = p.category === cat;
                const me = p.id === selId;
                return (
                  <circle
                    key={p.id}
                    cx={X(p.xy[0])}
                    cy={Y(p.xy[1])}
                    r={me ? 12 : on ? 8.5 : 4.5}
                    fill={categoryColor(p.category)}
                    fillOpacity={on ? 1 : 0.45}
                    stroke="#fff"
                    strokeWidth={on ? 3 : 1.5}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      if (!moved.current) pickPlace(p.id);
                    }}
                  />
                );
              })}
              <g transform={`translate(${city.x} ${city.y}) rotate(${city.deg})`}>
                <circle r="16" fill="#10302f" />
                <path d="M-5 -7L7 0L-5 7z" fill="#fff" />
              </g>
              <text x={city.x - 24} y={city.y + 5} textAnchor="end" fontSize="13" fontWeight="700" fill="#10302f">
                {fill(ui.city, { label: area.city.label, distance: formatDistance(CITY_DISTANCE) })}
              </text>
              <g transform={`translate(${hx} ${hy})`}>
                <circle r="30" fill="#c8401f" fillOpacity=".18" />
                <circle r="17" fill="#c8401f" stroke="#fff" strokeWidth="3" />
                <path d="M-8 1L0 -7L8 1V8H-8Z" fill="#fff" />
              </g>
              <Pill x={hx} y={hy} text={property.ui.wordmark} home W={W} hy={hy} fontsReady={fontsReady} />
              <Pill x={X(sel.xy[0])} y={Y(sel.xy[1])} text={sel.name} W={W} hy={hy} fontsReady={fontsReady} />
            </>
          )}
        </svg>
        <div className="absolute right-3 bottom-3 flex flex-col gap-[6px]">
          <button type="button" aria-label={ui.zoomIn} onClick={zoomIn} className={zoomButton}>
            +
          </button>
          <button type="button" aria-label={ui.zoomOut} onClick={zoomOut} className={zoomButton}>
            &#8722;
          </button>
        </div>
        <span className="absolute bottom-[10px] left-3 rounded-md bg-[#ffffffc0] px-2 py-[2px] text-[11px] text-[#35504e]">
          {map.attribution}
        </span>
      </div>
      <PlaceList category={cat} places={placesIn(cat)} selected={selId} onCategory={pickCategory} onPlace={pickPlace} />
    </div>
  );
}
