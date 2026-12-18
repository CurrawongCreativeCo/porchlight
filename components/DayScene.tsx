"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { property } from "@/content/property";
import { fillTravelTokens } from "@/lib/geo";
import {
  FILL_AND_STROKE,
  LANDSCAPE_KEYS,
  MOMENTS,
  MOMENT_POINTS,
  STROKED,
  clock,
  hourAt,
  momentAt,
  sceneAt,
  type SceneState,
} from "@/lib/scene";
import { Landscape } from "@/components/Landscape";
import { Sky } from "@/components/Sky";

const day = property.day;
const ui = property.ui.day;
const N = MOMENTS.length;
/** The scene as it first renders: scroll progress 0. */
const INITIAL = sceneAt(hourAt(0));
/** Moment copy with {walk:id}/{bike:id} filled in, so it agrees with the map. */
const COPY = MOMENTS.map((m) => ({ ...m, text: fillTravelTokens(m.text), clock: clock(m.hour) }));
const PHOTO_SIZES = "(max-width: 780px) 100vw, 660px";
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Two stacked photo slots; each new moment goes into the hidden one, which fades in. */
type Cards = { a: number | null; b: number | null; showA: boolean };

/** Write a scene state onto the rendered SVGs, as the reference's paint() does. */
function paint(root: HTMLElement, s: SceneState) {
  const el = (k: string) => root.querySelector<SVGElement>(`[data-k="${k}"]`);
  root.style.background = s.skyBackground;
  root.style.setProperty("--k", s.ink);
  const sun = el("sun");
  sun?.setAttribute("transform", s.sunTransform);
  if (sun) sun.style.opacity = String(s.sunOpacity);
  el("sund")?.setAttribute("fill", s.sunFill);
  const stars = el("stars");
  if (stars) stars.style.opacity = String(s.starsOpacity);
  const clouds = el("clouds");
  if (clouds) {
    clouds.style.opacity = String(s.cloudsOpacity);
    clouds.setAttribute("transform", s.cloudsTransform);
    clouds.setAttribute("fill", s.cloudsFill);
  }
  const moon = el("moon");
  if (moon) moon.style.opacity = String(s.moonOpacity);
  for (const k of LANDSCAPE_KEYS) {
    const e = el(k);
    if (!e) continue;
    if (STROKED.has(k)) e.setAttribute("stroke", s.colors[k]);
    else {
      e.setAttribute("fill", s.colors[k]);
      if (FILL_AND_STROKE.has(k)) e.setAttribute("stroke", s.colors[k]);
    }
  }
  el("win")?.setAttribute("fill", s.windowFill);
  el("door")?.setAttribute("fill", s.doorFill);
  const halo = el("halo");
  if (halo) halo.style.opacity = String(s.haloOpacity);
}

export function DayScene() {
  const section = useRef<HTMLElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const shown = useRef(0);
  const [current, setCurrent] = useState(0);
  const [text, setText] = useState(0);
  const [out, setOut] = useState(false);
  const [cards, setCards] = useState<Cards>({ a: null, b: 0, showA: false });

  useEffect(() => {
    const root = section.current;
    const stage = sky.current;
    if (!root || !stage) return;

    const setMoment = (i: number) => {
      if (i === shown.current) return;
      shown.current = i;
      setCurrent(i);
      // Put the new photo in whichever slot is hidden, then show that slot.
      setCards((c) => (c.showA ? { ...c, b: i, showA: false } : { ...c, a: i, showA: true }));
      if (reduceMotion()) {
        setText(i);
        return;
      }
      setOut(true);
      setTimeout(() => {
        setText(i);
        setOut(false);
      }, 250);
    };

    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const r = root.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      paint(stage, sceneAt(hourAt(p)));
      setMoment(momentAt(p));
      if (hint.current) hint.current.style.opacity = p > 0.03 ? "0" : "1";
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();

    // Warm the cache with every moment's photo once the section is near, as the reference does.
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        for (const m of MOMENTS) {
          const { props } = getImageProps({ src: m.photo, alt: "", fill: true, sizes: PHOTO_SIZES });
          const img = new window.Image();
          if (props.sizes) img.sizes = props.sizes;
          if (props.srcSet) img.srcset = props.srcSet;
          img.src = props.src;
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(root);

    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      io.disconnect();
    };
  }, []);

  /** Time buttons: scroll to the point where that moment sits. */
  const jump = (i: number) => {
    const r = section.current!.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const len = Math.max(1, r.height - window.innerHeight);
    window.scrollTo({ top: top + MOMENT_POINTS[i] * len, behavior: reduceMotion() ? "auto" : "smooth" });
  };

  const m = COPY[text];
  const slot = (i: number | null, visible: boolean) =>
    i == null ? null : (
      <Image src={MOMENTS[i].photo} alt={MOMENTS[i].title} fill sizes={PHOTO_SIZES} style={{ opacity: visible ? 1 : 0 }} />
    );

  return (
    <section ref={section} id="day" aria-label={day.kickerDefault} className="relative" style={{ height: `calc(${N}*78svh + 100svh)` }}>
      <div ref={sky} className="sky" style={{ background: INITIAL.skyBackground, ["--k" as string]: INITIAL.ink }}>
        <Sky scene={INITIAL} />
        <Landscape scene={INITIAL} />
        <div className="copy">
          <div className={`fade ${out ? "out" : ""}`} aria-live="polite">
            <p className="kick">{m.kicker}</p>
            <p className="clock">
              {m.clock.time}
              <small>{m.clock.suffix}</small>
            </p>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            <span className="chip">{m.chip}</span>
          </div>
          <div className="ph2">
            {slot(cards.a, cards.showA)}
            {slot(cards.b, !cards.showA)}
          </div>
        </div>
        <p ref={hint} className="hint">
          {ui.hint}
        </p>
        <div className="tl" role="group" aria-label={ui.timelineLabel}>
          {COPY.map((c, i) => (
            <button key={c.hour} type="button" aria-current={i === current} onClick={() => jump(i)}>
              {c.clock.time}
              {c.clock.suffix}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
