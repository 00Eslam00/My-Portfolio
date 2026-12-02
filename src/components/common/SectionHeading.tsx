import { motion } from "framer-motion";
import { drawX, inView, rise, stagger } from "@/animations/variants";
import { AnimatedText } from "./AnimatedText";
import "./common.css";

interface SectionHeadingProps {
  id: string;
  title: string;
  lead?: string;
}

/** Section title standing on a drawn baseline, with its lead set to the right. */
export function SectionHeading({ id, title, lead }: SectionHeadingProps) {
  return (
    <motion.header
      className="section-heading"
      variants={stagger(0.12)}
      initial="hidden"
      whileInView="shown"
      viewport={inView}
    >
      <h2 id={id} className="section-heading__title">
        <AnimatedText text={title} />
      </h2>
      {lead && (
        <motion.p className="section-heading__lead" variants={rise}>
          {lead}
        </motion.p>
      )}
      <motion.span className="section-heading__rule" variants={drawX} aria-hidden="true" />
    </motion.header>
  );
}
