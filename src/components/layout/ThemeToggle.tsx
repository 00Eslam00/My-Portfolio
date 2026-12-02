import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { springs } from "@/animations/variants";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={(event) => toggle(event.currentTarget)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 60, scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
          transition={springs.snappy}
        >
          <Icon aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
