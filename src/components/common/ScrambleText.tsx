import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import "./common.css";

const GLYPHS = "#%&@$*+=/<>{}[]01?!";

interface ScrambleTextProps {
  text: string;
  /** Seconds before the first character starts to decode. */
  delay?: number;
  /** Seconds between one character resolving and the next. */
  step?: number;
  /** Seconds a character spends as random glyphs before it resolves. */
  scramble?: number;
}

/**
 * Text that decodes from random glyphs into itself, left to right, once on load.
 * Each letter keeps its final width (the real glyph holds the space, invisibly, while a random one
 * is drawn over it), so the line never reflows. Screen readers get the plain text.
 */
export function ScrambleText({ text, delay = 0, step = 0.028, scramble = 0.32 }: ScrambleTextProps) {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(reduced ? Infinity : 0);

  useEffect(() => {
    if (reduced) {
      setElapsed(Infinity);
      return;
    }
    const end = delay + text.length * step + scramble;
    const start = performance.now();
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const seconds = (now - start) / 1000;
      // About 20 glyph changes a second: fast enough to read as noise, slow enough to see.
      if (now - last > 50 || seconds >= end) {
        last = now;
        setElapsed(seconds);
      }
      if (seconds < end) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, delay, step, scramble, reduced]);

  const tickIndex = Math.floor(elapsed * 20);
  let position = 0;

  return (
    <span className="scramble">
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, wordIndex, words) => (
        <span key={`${word}-${wordIndex}`} aria-hidden="true">
          <span className="scramble__word">
            {[...word].map((char) => {
              const index = position++;
              const appears = delay + index * step;
              const resolves = appears + scramble;
              const state = elapsed >= resolves ? "done" : elapsed >= appears ? "noise" : "wait";
              const glyph = GLYPHS[(index * 7 + tickIndex * 13) % GLYPHS.length];
              return (
                <span key={index} className="scramble__char" data-state={state}>
                  <span className="scramble__final">{char}</span>
                  {state === "noise" && <span className="scramble__glyph">{glyph}</span>}
                </span>
              );
            })}
          </span>
          {wordIndex < words.length - 1 && " "}
        </span>
      ))}
    </span>
  );
}
