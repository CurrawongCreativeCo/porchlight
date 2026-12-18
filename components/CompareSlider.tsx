"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

type Side = { src: string; alt: string; label: string };

const tag =
  "pointer-events-none absolute bottom-4 rounded-full bg-[#06201fc0] px-[14px] py-[7px] text-[14px] font-semibold text-white";
const sizes = "(max-width: 860px) 100vw, 640px";

/** Before and after: an invisible range input over two stacked photos, the top one clipped at --x. */
export function CompareSlider({ before, after, label }: { before: Side; after: Side; label: string }) {
  const [x, setX] = useState(50);
  return (
    <div
      className="relative aspect-[5/4] overflow-hidden rounded-[28px] shadow-[0_40px_70px_-40px_#7a2e1a99] has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-flame has-[input:focus-visible]:outline-solid"
      style={{ "--x": `${x}%` } as CSSProperties}
    >
      <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" />
      <Image
        src={before.src}
        alt={before.alt}
        fill
        sizes={sizes}
        className="object-cover [clip-path:inset(0_calc(100%-var(--x))_0_0)]"
      />
      <span className={tag} style={{ left: 16 }}>
        {before.label}
      </span>
      <span className={tag} style={{ right: 16 }}>
        {after.label}
      </span>
      <div className="cmp-handle pointer-events-none absolute inset-y-0 left-[var(--x)] -ml-[1.5px] w-[3px] bg-white" />
      <input
        type="range"
        min={0}
        max={100}
        value={x}
        onChange={(e) => setX(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
