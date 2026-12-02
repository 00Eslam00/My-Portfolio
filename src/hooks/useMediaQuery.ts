import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** A mouse or trackpad, as opposed to touch. */
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");

export const useReducedMotionPreference = () => useMediaQuery("(prefers-reduced-motion: reduce)");
