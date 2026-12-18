"use client";

import { useRef, useState, type RefObject } from "react";
import { property } from "@/content/property";
import { fill } from "@/lib/text";

const wt = property.walkthrough;
const ui = property.ui.tour;
const PATH = wt.path;
const SEGMENTS = wt.segments;
const RATES = wt.rates;

/** The dotted route through the floor plan, in plan units. */
export const ROUTE_D = "M" + PATH.map((p) => `${p[1]} ${p[2]}`).join("L");

/** Which room the walkthrough is in at time t. */
export const roomAt = (t: number) => (SEGMENTS.findLast((s) => s[0] <= t) ?? SEGMENTS[0])[1];

/**
 * The walkthrough player. The whole MP4 is fetched into a Blob and played from an
 * object URL so seeking is instant; if that fails it falls back to the plain URL.
 * `onRoom` is told which room the video is in as it plays or seeks.
 */
export function useWalkthrough(onRoom: (id: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekRef = useRef<HTMLInputElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const loaded = useRef<Promise<void> | null>(null);
  const want = useRef<number | null>(null);
  const raf = useRef(0);
  const rate = useRef(0);
  const [rateIndex, setRateIndex] = useState(0);
  const [playLabel, setPlayLabel] = useState(ui.play);
  const [wait, setWait] = useState<string | null>(null);

  /** Move the marker along the route. */
  const placeDot = (t: number) => {
    let i = PATH.findIndex((p) => p[0] > t);
    if (i < 0) i = PATH.length - 1;
    i = Math.max(i, 1);
    const a = PATH[i - 1];
    const b = PATH[i];
    const k = Math.min(1, (t - a[0]) / (b[0] - a[0]));
    dotRef.current?.setAttribute("cx", String(a[1] + (b[1] - a[1]) * k));
    dotRef.current?.setAttribute("cy", String(a[2] + (b[2] - a[2]) * k));
  };

  /** Marker, slider and current room all follow time t. */
  const sync = (t: number) => {
    placeDot(t);
    if (seekRef.current) seekRef.current.value = String(t);
    onRoom(roomAt(t));
  };

  const load = () =>
    (loaded.current ??= (async () => {
      const v = videoRef.current!;
      v.muted = true;
      setWait(ui.loading);
      const ready = (src: string) =>
        new Promise<void>((ok, no) => {
          v.onloadeddata = () => ok();
          v.onerror = () => no();
          v.src = src;
          v.load();
          setTimeout(ok, 8000);
        });
      try {
        const res = await fetch(wt.src);
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const reader = res.body.getReader();
        const chunks: BlobPart[] = [];
        let n = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          n += value.length;
          setWait(fill(ui.loadingProgress, { mb: (n / 1e6).toFixed(1) }));
        }
        await ready(URL.createObjectURL(new Blob(chunks, { type: "video/mp4" })));
      } catch {
        try {
          await ready(wt.src);
        } catch {
          setWait(ui.loadError);
          return;
        }
      }
      setWait(null);
    })());

  /** Seek, queueing the request if a seek is already in progress. */
  const seek = (t: number) => {
    const v = videoRef.current!;
    sync(t);
    if (v.seeking) want.current = t;
    else v.currentTime = t;
  };

  const tick = () => {
    const v = videoRef.current;
    if (!v || v.paused) return;
    sync(v.currentTime);
    raf.current = requestAnimationFrame(tick);
  };

  const play = async () => {
    await load();
    const v = videoRef.current!;
    if (v.ended || v.currentTime > wt.duration - 0.06) v.currentTime = 0;
    v.playbackRate = RATES[rate.current][0];
    try {
      await v.play();
    } catch {
      /* autoplay refused: the Play button still works */
    }
  };

  const pause = () => videoRef.current?.pause();
  const togglePlay = () => (videoRef.current?.paused ? play() : pause());

  const cycleRate = () => {
    rate.current = (rate.current + 1) % RATES.length;
    if (videoRef.current) videoRef.current.playbackRate = RATES[rate.current][0];
    setRateIndex(rate.current);
  };

  const onSeekInput = async (t: number) => {
    pause();
    sync(t);
    await load();
    seek(Number(seekRef.current?.value ?? t));
  };

  const videoEvents = {
    onPlay: () => {
      setPlayLabel(ui.pause);
      cancelAnimationFrame(raf.current);
      tick();
    },
    onPause: () => setPlayLabel(ui.play),
    onEnded: () => setPlayLabel(ui.replay),
    onSeeked: () => {
      if (want.current != null) {
        const t = want.current;
        want.current = null;
        videoRef.current!.currentTime = t;
      }
    },
    onClick: togglePlay,
  };

  return {
    videoRef,
    seekRef,
    dotRef,
    wait,
    playLabel,
    rateLabel: RATES[rateIndex][1],
    videoEvents,
    sync,
    load,
    seek,
    play,
    pause,
    togglePlay,
    cycleRate,
    onSeekInput,
  };
}

type VideoEvents = ReturnType<typeof useWalkthrough>["videoEvents"];

/** The video and its loading message, inside the stage. */
export function WalkthroughFilm({
  videoRef,
  videoEvents,
  wait,
  visible,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  videoEvents: VideoEvents;
  wait: string | null;
  visible: boolean;
}) {
  return (
    <div hidden={!visible} className="h-full">
      <video
        ref={videoRef}
        muted
        playsInline
        preload="none"
        poster={wt.poster}
        aria-label={ui.videoLabel}
        className="h-full w-full object-cover"
        {...videoEvents}
      />
      <div
        role="status"
        hidden={!wait}
        className="absolute inset-x-0 bottom-0 bg-[#06201fc0] px-4 py-[10px] text-[15px] text-white"
      >
        {wait}
      </div>
    </div>
  );
}

/** Play/Pause/Replay, the seek slider and the speed button, under the stage. */
export function WalkthroughControls({
  seekRef,
  playLabel,
  rateLabel,
  onPlay,
  onRate,
  onSeek,
  visible,
}: {
  seekRef: RefObject<HTMLInputElement | null>;
  playLabel: string;
  rateLabel: string;
  onPlay: () => void;
  onRate: () => void;
  onSeek: (t: number) => void;
  visible: boolean;
}) {
  return (
    <div hidden={!visible} className="mt-[14px] flex items-center gap-3">
      <button type="button" className="btn min-h-[46px] min-w-[96px] px-[18px]" onClick={onPlay}>
        {playLabel}
      </button>
      <input
        ref={seekRef}
        type="range"
        min={0}
        max={wt.duration}
        step={0.033}
        defaultValue={0}
        aria-label={ui.seekLabel}
        className="m-0 h-11 flex-1"
        onInput={(e) => onSeek(Number(e.currentTarget.value))}
      />
      <button
        type="button"
        className="btn min-h-[46px] min-w-[92px] bg-blush px-[18px] text-ink"
        aria-label={ui.speedLabel}
        onClick={onRate}
      >
        {rateLabel}
      </button>
    </div>
  );
}
