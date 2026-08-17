"use client";

import { useSyncExternalStore } from "react";

/** True once the page has scrolled past `threshold` — used to shrink/condense a floating nav. */
export function useScrolled(threshold = 24) {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("scroll", onChange, { passive: true });
      return () => window.removeEventListener("scroll", onChange);
    },
    () => window.scrollY > threshold,
    () => false
  );
}
