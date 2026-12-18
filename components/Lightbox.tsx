"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { property } from "@/content/property";

export type LightboxPhoto = { src: string; alt: string };
type OpenFn = (photos: LightboxPhoto[], index: number) => void;

const LightboxContext = createContext<OpenFn>(() => {});

/** Opens the shared photo viewer from the tour reel or the gallery. */
export const useLightbox = () => useContext(LightboxContext);

const ui = property.ui.lightbox;

const rowButton =
  "min-h-12 min-w-12 rounded-full border-0 bg-white px-[18px] font-semibold text-teal";

export function LightboxProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [set, setSet] = useState<LightboxPhoto[]>([]);
  const [index, setIndex] = useState(0);

  const open = useCallback<OpenFn>((photos, i) => {
    setSet(photos);
    setIndex(i);
    dialog.current?.showModal();
  }, []);

  const step = useCallback(
    (n: number) => setIndex((i) => (set.length ? (i + n + set.length) % set.length : 0)),
    [set.length],
  );

  const photo = set[index];
  const single = set.length < 2;
  return (
    <LightboxContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={ui.label}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {photo && (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={2400}
            height={1600}
            sizes="96vw"
            className="m-auto max-h-[80dvh] max-w-[96vw] rounded-[10px]"
            style={{ width: "auto", height: "auto" }}
          />
        )}
        <div className="mt-[14px] flex justify-center gap-[10px]">
          <button type="button" className={rowButton} aria-label={ui.prev} hidden={single} onClick={() => step(-1)}>
            &#8592;
          </button>
          <button type="button" className={rowButton} onClick={() => dialog.current?.close()}>
            {ui.close}
          </button>
          <button type="button" className={rowButton} aria-label={ui.next} hidden={single} onClick={() => step(1)}>
            &#8594;
          </button>
        </div>
      </dialog>
    </LightboxContext.Provider>
  );
}

/** A button that opens the viewer at one photo of a set. Children render inside it (usually an Image). */
export function LightboxButton({
  photos,
  index,
  label,
  className,
  children,
}: {
  photos: LightboxPhoto[];
  index: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const open = useLightbox();
  return (
    <button type="button" className={className} aria-label={label} onClick={() => open(photos, index)}>
      {children}
    </button>
  );
}
