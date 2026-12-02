import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { inView, rise } from "@/animations/variants";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  variants?: Variants;
  amount?: number;
}

/** Plays a variant (and any staggered children) once, when scrolled into view. */
export function ScrollReveal({
  children,
  className,
  variants = rise,
  amount = inView.amount,
}: ScrollRevealProps) {
  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}
