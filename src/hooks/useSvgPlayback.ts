import { useEffect, type RefObject } from "react";
import { useReducedMotionPreference } from "./useMediaQuery";

const PAGE_LOCK = "page-lock-change";

/** Tells drawings on the page that it was covered or uncovered by the project window. */
export const announcePageLock = () => window.dispatchEvent(new Event(PAGE_LOCK));

/**
 * Runs an SVG's ambient animation only while it is on screen, the tab is visible
 * and no project window covers the page.
 * SMIL is paused directly; CSS animations inside react to `data-playing`.
 */
export function useSvgPlayback(ref: RefObject<SVGSVGElement | null>) {
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let onScreen = false;

    const sync = () => {
      const playing = onScreen && !document.hidden && !reduced && !svg.closest("[inert]");
      svg.dataset.playing = String(playing);
      if (playing) svg.unpauseAnimations();
      else svg.pauseAnimations();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener(PAGE_LOCK, sync);
    sync();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener(PAGE_LOCK, sync);
    };
  }, [ref, reduced]);
}
