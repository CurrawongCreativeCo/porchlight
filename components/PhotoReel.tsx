"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Photo } from "@/content/property";
import { property } from "@/content/property";
import { fill } from "@/lib/text";

const ui = property.ui.tour;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const navButton =
  "h-[46px] w-[46px] rounded-full border-0 bg-white text-[20px] leading-none text-teal shadow-[0_4px_14px_#0004]";

/**
 * A native scroll-snap carousel of a room's photos, with previous/next buttons,
 * arrow keys and a counter. Rooms without photos show their crop of the plan.
 * Remount it (key) when the room changes so it starts at the first photo.
 */
export function PhotoReel({
  photos,
  planBox,
  onOpen,
}: {
  photos: Photo[];
  planBox?: string;
  onOpen: (index: number) => void;
}) {
  const reel = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  const idx = () => {
    const el = reel.current;
    return el ? Math.round(el.scrollLeft / (el.clientWidth || 1)) : 0;
  };
  const go = (n: number) => {
    const el = reel.current;
    const l = photos.length || 1;
    el?.scrollTo({ left: ((idx() + n + l) % l) * el.clientWidth, behavior: reduceMotion() ? "auto" : "smooth" });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  const i = Math.min(slide, Math.max(photos.length - 1, 0));
  const counter = photos.length
    ? [photos.length > 1 ? fill(ui.counter, { n: i + 1, total: photos.length }) : "", photos[i].still ? ui.still : ""]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <>
      <div
        ref={reel}
        tabIndex={-1}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
        onScroll={() => setSlide(idx())}
        onKeyDown={onKeyDown}
      >
        {photos.length ? (
          photos.map((p, n) => (
            <button
              key={`${p.src}-${n}`}
              type="button"
              aria-label={fill(ui.enlarge, { alt: p.alt })}
              className="relative h-full flex-[0_0_100%] snap-center border-0 bg-transparent p-0 focus-visible:outline-offset-[-5px]"
              onClick={() => onOpen(n)}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                loading={n ? "lazy" : "eager"}
                sizes="(max-width: 640px) 100vw, (max-width: 1260px) 64vw, 800px"
                className={p.fit === "contain" ? "object-contain" : "object-cover"}
              />
            </button>
          ))
        ) : (
          <div className="none grid flex-[0_0_100%] place-items-center content-center gap-[14px] p-4 text-[#d8ecea]">
            <svg viewBox={planBox} aria-hidden="true">
              <use href="#art" />
            </svg>
            <span>{ui.noPhotos}</span>
          </div>
        )}
      </div>
      <span
        hidden={!counter}
        className="absolute bottom-[14px] left-[14px] rounded-full bg-[#06201fc0] px-3 py-[5px] text-[14px] text-white"
      >
        {counter}
      </span>
      <div hidden={photos.length < 2} className="absolute right-[14px] bottom-[14px] flex gap-2">
        <button type="button" className={navButton} aria-label={ui.prevPhoto} onClick={() => go(-1)}>
          &#8592;
        </button>
        <button type="button" className={navButton} aria-label={ui.nextPhoto} onClick={() => go(1)}>
          &#8594;
        </button>
      </div>
    </>
  );
}
