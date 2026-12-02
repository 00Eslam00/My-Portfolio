import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EASE, rise, springs, stagger } from "@/animations/variants";
import { MagneticButton } from "@/components/common/MagneticButton";
import { profile, sections } from "@/data/profile";
import { useActiveSection } from "@/hooks/useActiveSection";
import { Monogram } from "./Monogram";
import { ThemeToggle } from "./ThemeToggle";
import "./layout.css";

const ids = sections.map((section) => section.id);
const links = sections.filter((section) => section.id !== "contact");

export function Navbar() {
  const { scrollY } = useScroll();
  const [raised, setRaised] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(ids);

  useMotionValueEvent(scrollY, "change", (y) => setRaised(y > 24));

  // The menu belongs to small screens only, and closes with Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 64.01rem)");
    const close = () => setMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      menuButton.current?.focus();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={`nav ${raised || menuOpen ? "is-raised" : ""}`}>
      <motion.nav
        className="nav__bar shell"
        aria-label="Main"
        variants={stagger(0.05)}
        initial="hidden"
        animate="shown"
      >
        <motion.a className="nav__brand" href="#home" variants={rise} aria-label={`${profile.name}, back to top`}>
          <Monogram />
          <span className="nav__brand-name">Eslam Amin</span>
        </motion.a>

        <ul className="nav__links">
          {links.map((section) => (
            <motion.li key={section.id} variants={rise}>
              <a
                className="nav__link"
                href={`#${section.id}`}
                aria-current={active === section.id ? "true" : undefined}
              >
                {active === section.id && (
                  <motion.span className="nav__indicator" layoutId="nav-indicator" transition={springs.snappy} />
                )}
                <span className="nav__link-text">{section.label}</span>
              </a>
            </motion.li>
          ))}
        </ul>

        <motion.div className="nav__actions" variants={rise}>
          <ThemeToggle />
          <MagneticButton strength={0.16}>
            <a className="btn btn--primary nav__contact" href="#contact">
              Contact
            </a>
          </MagneticButton>
          <button
            ref={menuButton}
            type="button"
            className="icon-btn nav__menu-button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </motion.div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="nav__sheet"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <motion.ul className="shell" variants={stagger(0.045, 0.1)} initial="hidden" animate="shown">
              {sections.map((section) => (
                <motion.li key={section.id} variants={rise}>
                  <a
                    href={`#${section.id}`}
                    aria-current={active === section.id ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {section.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
