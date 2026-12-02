import { useCallback, useState } from "react";

/** Position in a looping carousel, and the direction of the last move (1 forwards, -1 back). */
export function useCarousel(length: number, start = 0) {
  const [{ index, direction }, setState] = useState({ index: start, direction: 1 });

  const step = useCallback(
    (delta: 1 | -1) =>
      setState((state) => ({ index: (state.index + delta + length) % length, direction: delta })),
    [length],
  );

  const goTo = useCallback(
    (next: number) =>
      setState((state) =>
        next === state.index ? state : { index: next, direction: next > state.index ? 1 : -1 },
      ),
    [],
  );

  return {
    index,
    direction,
    goTo,
    next: useCallback(() => step(1), [step]),
    previous: useCallback(() => step(-1), [step]),
  };
}

export type Carousel = ReturnType<typeof useCarousel>;
