"use client";

import { ReactLenis } from "lenis/react";
import type { ReactNode } from "react";

/**
 * Apple-style momentum scroll. `lerp` drives the per-frame interpolation —
 * lower values feel heavier/more cinematic, higher values feel snappier.
 * `duration`/`easing` only apply to programmatic scrollTo (anchors, "back to top").
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
      }}
    >
      {children}
    </ReactLenis>
  );
}
