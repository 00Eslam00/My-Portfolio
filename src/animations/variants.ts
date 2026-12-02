import type { Transition, Variants } from "framer-motion";

/** One easing and three springs for the whole site, so every movement feels related. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Large surfaces: leaves quickly and settles slowly, with no bounce. */
export const GLIDE = [0.32, 0.72, 0, 1] as const;

/** Seconds. The project window and its cover share these, so they leave and arrive together. */
export const WINDOW_TIMING = { open: 0.72, close: 0.52 } as const;

export const springs = {
  /** Pointer feedback: cards, magnetic buttons, indicators. */
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.8 },
  /** Layout changes: filters, grid, gallery. */
  layout: { type: "spring", stiffness: 260, damping: 32 },
  /** Large surfaces: the project window. */
  surface: { type: "spring", stiffness: 170, damping: 28, mass: 1 },
} satisfies Record<string, Transition>;

/** Section content: rises a little while fading in. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
};

/** Text lines that slide out from behind a mask. The parent clips. */
export const lineMask: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

/**
 * Images uncovered from above. Trigger it from an unclipped parent: an element clipped to nothing is
 * never "in view", so it cannot start its own reveal.
 */
export const imageMask: Variants = {
  hidden: { clipPath: "inset(0 0 100% 0)" },
  shown: { clipPath: "inset(0 0 0% 0)", transition: { duration: 1, ease: EASE } },
};

/** Rules and connectors drawn along their length. Set transform-origin in CSS. */
export const drawX: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 1, ease: EASE } },
};

export const drawPath: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 1.1, ease: EASE }, opacity: { duration: 0.2 } },
  },
};

export const stagger = (each = 0.07, delay = 0): Variants => ({
  hidden: {},
  shown: { transition: { staggerChildren: each, delayChildren: delay } },
});

/** Horizontal slide that follows the direction of travel: 1 is forwards, -1 is back. */
export const slide: Variants = {
  enter: (direction: number) => ({ x: direction > 0 ? "100%" : "-100%" }),
  center: { x: "0%" },
  exit: (direction: number) => ({ x: direction > 0 ? "-100%" : "100%" }),
};

/** Shared viewport settings: reveal once, slightly before fully in view. */
export const inView = { once: true, amount: 0.25 } as const;
