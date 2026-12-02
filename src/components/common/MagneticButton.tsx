import { motion, useMotionValue, useSpring } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { useFinePointer, useReducedMotionPreference } from "@/hooks/useMediaQuery";

interface MagneticButtonProps {
  children: ReactNode;
  /** How far the element follows the pointer, as a fraction of the distance. */
  strength?: number;
}

/** Lets its child lean towards the pointer. Does nothing for touch or reduced motion. */
export function MagneticButton({ children, strength = 0.22 }: MagneticButtonProps) {
  const fine = useFinePointer();
  const reduced = useReducedMotionPreference();
  const enabled = fine && !reduced;
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });

  const follow = (event: PointerEvent<HTMLSpanElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * strength);
    y.set((event.clientY - box.top - box.height / 2) * strength);
  };
  const release = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      style={{ display: "inline-flex", x, y }}
      onPointerMove={enabled ? follow : undefined}
      onPointerLeave={enabled ? release : undefined}
    >
      {children}
    </motion.span>
  );
}
