"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { property, type Room } from "@/content/property";
import { fill } from "@/lib/text";
import { PLAY_WALKTHROUGH } from "@/lib/events";
import { FloorPlan, type PlanRoom } from "@/components/FloorPlan";
import { PhotoReel } from "@/components/PhotoReel";
import { ROUTE_D, WalkthroughControls, WalkthroughFilm, useWalkthrough } from "@/components/Walkthrough";
import { useLightbox } from "@/components/Lightbox";

const ui = property.ui.tour;
const ROOMS: Record<string, Room> = Object.fromEntries(property.rooms.map((r) => [r.id, r]));
const PLAN_ROOMS: Record<string, PlanRoom> = Object.fromEntries(
  property.rooms.map((r) => [
    r.id,
    { id: r.id, hasPhotos: r.photos.length > 0, label: r.photos.length ? r.name : fill(ui.noPhotoLabel, { room: r.name }) },
  ]),
);

type Mode = "photos" | "walk";

const tab =
  "min-h-11 rounded-full border-0 bg-transparent px-[22px] font-semibold aria-pressed:bg-teal aria-pressed:text-white max-[640px]:flex-1";

export function Tour() {
  const [cur, setCur] = useState(property.defaultRoom);
  const [mode, setMode] = useState<Mode>("photos");
  const modeRef = useRef<Mode>("photos");
  const grid = useRef<HTMLDivElement>(null);
  const { videoRef, seekRef, dotRef, wait, playLabel, rateLabel, videoEvents, sync, load, seek, play, pause, togglePlay, cycleRate, onSeekInput } =
    useWalkthrough(setCur);
  const openLightbox = useLightbox();
  const room = ROOMS[cur];
  const walk = mode === "walk";

  const show = (m: Mode) => {
    modeRef.current = m;
    flushSync(() => setMode(m));
    if (m === "photos") pause();
    if (m === "walk" && window.innerWidth <= 640) grid.current?.scrollIntoView();
  };

  const walkTo = async (t: number) => {
    show("walk");
    pause();
    sync(t);
    await load();
    seek(t);
  };

  const pick = (id: string) => {
    const t = ROOMS[id].walkthroughAt;
    if (modeRef.current === "walk" && t != null) return void walkTo(t);
    setCur(id);
    show("photos");
  };

  /** The hero's "Play the walkthrough": switch to the walkthrough and play from the start. */
  const startFromHero = useEffectEvent(() => {
    show("walk");
    sync(0);
    void load().then(() => {
      const v = videoRef.current;
      if (v) v.currentTime = 0;
      void play();
    });
  });
  useEffect(() => {
    const onPlay = () => startFromHero();
    window.addEventListener(PLAY_WALKTHROUGH, onPlay);
    return () => window.removeEventListener(PLAY_WALKTHROUGH, onPlay);
  }, []);

  const [titleA, titleEm] = ui.title;

  return (
    <section id="tour" className="band">
      <div className="wrap">
        <h2>
          {titleA}
          <em>{titleEm}</em>
        </h2>
        <p className="lead">{ui.lead}</p>

        <div
          id="grid"
          ref={grid}
          className={`mt-[34px] grid grid-cols-[clamp(230px,31%,360px)_minmax(0,1fr)] items-start gap-[clamp(20px,3.4vw,52px)] max-[640px]:block ${walk ? "walk" : ""}`}
        >
          <div className="sticky top-4 col-start-2 row-start-1 max-[640px]:top-0 max-[640px]:z-[3] max-[640px]:gutter-bleed max-[640px]:border-b max-[640px]:border-line max-[640px]:bg-bg max-[640px]:px-[max(18px,4vw)] max-[640px]:pt-2 max-[640px]:pb-3">
            <div className="mb-[14px] inline-flex gap-1 rounded-full bg-blush p-1 max-[640px]:mb-2 max-[640px]:flex">
              <button type="button" className={tab} aria-pressed={!walk} onClick={() => show("photos")}>
                {ui.tabPhotos}
              </button>
              <button
                type="button"
                className={tab}
                aria-pressed={walk}
                onClick={() => {
                  if (modeRef.current !== "walk") void walkTo(room.walkthroughAt ?? 0);
                }}
              >
                {ui.tabWalkthrough}
              </button>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden rounded-[26px] bg-teal shadow-[0_40px_70px_-42px_#0f4b4acc] max-[640px]:gutter-bleed max-[640px]:rounded-none max-[640px]:shadow-none">
              {!walk && (
                <PhotoReel
                  key={cur}
                  photos={room.photos}
                  planBox={room.planBox}
                  onOpen={(i) => openLightbox(room.photos, i)}
                />
              )}
              <WalkthroughFilm videoRef={videoRef} videoEvents={videoEvents} wait={wait} visible={walk} />
            </div>
            <WalkthroughControls
              seekRef={seekRef}
              playLabel={playLabel}
              rateLabel={rateLabel}
              onPlay={togglePlay}
              onRate={cycleRate}
              onSeek={onSeekInput}
              visible={walk}
            />

            <div className="say mt-4 max-[640px]:mt-[10px]" aria-live="polite">
              <h3 className="m-0 flex flex-wrap items-baseline gap-x-[14px] gap-y-[2px] font-serif text-[34px] leading-[1.1] font-normal max-[640px]:text-[26px]">
                <b className="font-normal">{room.name}</b>
                <span className="font-sans text-[16px] leading-[normal] font-medium text-soft">{room.size ?? ""}</span>
              </h3>
              <p className="mt-[6px] max-w-[62ch] max-[640px]:text-[15px] max-[640px]:leading-[1.45]">{room.text}</p>
              <button
                type="button"
                hidden={walk || room.walkthroughAt == null}
                className="min-h-11 border-0 bg-transparent p-0 font-semibold text-flamet underline underline-offset-4"
                onClick={() => void walkTo(room.walkthroughAt!)}
              >
                {ui.seeInWalkthrough}
              </button>
            </div>
          </div>

          <div className="plan col-start-1 row-start-1 max-[640px]:mt-[18px]">
            <FloorPlan
              rooms={PLAN_ROOMS}
              current={cur}
              label={ui.planLabel}
              onPick={pick}
              showRoute={walk}
              route={ROUTE_D}
              dotRef={dotRef}
            />
            <p className="mt-[10px] text-[14px] text-soft">{ui.planNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
