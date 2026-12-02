import { useInView } from "framer-motion";
import { useEffect, useState, type RefObject } from "react";
import { useReducedMotionPreference } from "./useMediaQuery";

interface Sequence {
  /** Current step, 0 to length - 1. */
  step: number;
  /** How many steps have passed in total. Never decreases, so rotations never run backwards. */
  tick: number;
}

/**
 * Steps through a looping scene while it is on screen and the tab is visible.
 * With reduced motion it stays on `rest`, the step that shows the finished drawing.
 */
export function useSequence(
  ref: RefObject<Element | null>,
  { length, interval, rest }: { length: number; interval: number; rest: number },
): Sequence {
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotionPreference();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTick((value) => value + 1);
    }, interval);
    return () => window.clearInterval(timer);
  }, [inView, reduced, interval]);

  return reduced ? { step: rest, tick: rest } : { step: tick % length, tick };
}
