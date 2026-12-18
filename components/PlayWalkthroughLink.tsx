"use client";

import type { ReactNode } from "react";
import { PLAY_WALKTHROUGH } from "@/lib/events";

/** Links to the tour and tells it to switch to the walkthrough and play. The link's own scroll still happens. */
export function PlayWalkthroughLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => window.dispatchEvent(new Event(PLAY_WALKTHROUGH))}>
      {children}
    </a>
  );
}
