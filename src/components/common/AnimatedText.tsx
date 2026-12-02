import { motion } from "framer-motion";
import { Fragment } from "react";
import { inView, lineMask, stagger } from "@/animations/variants";
import "./common.css";

interface AnimatedTextProps {
  text: string;
  /** Seconds before the first word. */
  delay?: number;
  each?: number;
  /** "load" plays on mount, "view" when scrolled into view. */
  trigger?: "load" | "view";
}

/** Words slide up from behind a mask. The text stays plain words for assistive technology. */
export function AnimatedText({ text, delay = 0, each = 0.06, trigger = "view" }: AnimatedTextProps) {
  const words = text.split(" ");
  const play =
    trigger === "load"
      ? { animate: "shown" as const }
      : { whileInView: "shown" as const, viewport: inView };

  return (
    <motion.span
      className="animated-text"
      variants={stagger(each, delay)}
      initial="hidden"
      {...play}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="animated-text__mask">
            <motion.span className="animated-text__word" variants={lineMask}>
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 && " "}
        </Fragment>
      ))}
    </motion.span>
  );
}
