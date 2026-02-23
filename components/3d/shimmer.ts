"use client";

import { useCallback, useState } from "react";

export function useShimmerPulse(reducedMotion: boolean) {
  const [pulse, setPulse] = useState(0);

  const trigger = useCallback(() => {
    if (reducedMotion) return;
    setPulse((value) => value + 1);
  }, [reducedMotion]);

  return { pulse, trigger };
}
