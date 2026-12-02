import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, Download, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { EASE, rise, stagger } from "@/animations/variants";
import { AnimatedText } from "@/components/common/AnimatedText";
import { MagneticButton } from "@/components/common/MagneticButton";
import { profile } from "@/data/profile";
import { ArchitectureVisual } from "./ArchitectureVisual";
import { HeroBackground } from "./HeroBackground";
import "./hero.css";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fade = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  // The drawing starts assembled and explodes into layers as the page opens.
  const spread = useMotionValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      spread.set(1);
      return;
    }
    const controls = animate(spread, 1, {
      delay: 0.55,
      duration: 2,
      ease: EASE,
    });
    return () => controls.stop();
  }, [spread, reduced]);

  return (
    <section ref={ref} id="home" className="hero" aria-labelledby="hero-title">
      <HeroBackground />
      <div className="shell hero__layout">
        <motion.div
          className="hero__copy"
          variants={stagger(0.11, 0.15)}
          initial="hidden"
          animate="shown"
        >
          <motion.p className="hero__label mono" variants={rise}>
            {profile.label}
          </motion.p>

          <h1 id="hero-title" className="hero__title">
            {profile.headline.map((line, index) => (
              <span className="hero__line" key={line}>
                <AnimatedText
                  text={line}
                  trigger="load"
                  delay={0.25 + index * 0.22}
                  each={0.08}
                />{" "}
                <motion.span
                  className="hero__guide"
                  aria-hidden="true"
                  initial={{ scaleX: 0, opacity: 0.9 }}
                  animate={{ scaleX: 1, opacity: 0.28 }}
                  transition={{
                    scaleX: {
                      duration: 1,
                      ease: EASE,
                      delay: 0.1 + index * 0.22,
                    },
                    opacity: { duration: 1, delay: 1.2 },
                  }}
                />
              </span>
            ))}
          </h1>

          <motion.p className="hero__name" variants={rise}>
            {profile.name}
          </motion.p>
          <motion.p className="hero__intro" variants={rise}>
            {profile.introduction}
          </motion.p>

          <motion.div className="hero__actions" variants={rise}>
            <MagneticButton>
              <a className="btn btn--primary" href="#work">
                Explore My Work
                <ArrowDown className="nudge-down" aria-hidden="true" />
              </a>
            </MagneticButton>
            {profile.resume && (
              <MagneticButton>
                <a
                  className="btn btn--ghost"
                  href={profile.resume}
                  download="Eslam-Amin-Mostafa-Resume.pdf"
                >
                  Download My Resume
                  <Download className="nudge-down" aria-hidden="true" />
                </a>
              </MagneticButton>
            )}
          </motion.div>

          <motion.p className="hero__location" variants={rise}>
            <MapPin aria-hidden="true" />
            {profile.location}
          </motion.p>
        </motion.div>

        <motion.div
          className="hero__visual"
          style={reduced ? undefined : { y: visualY }}
        >
          <ArchitectureVisual spread={spread} />
        </motion.div>
      </div>

      <motion.a
        className="hero__scroll mono"
        href="#about"
        style={{ opacity: fade }}
        aria-label="Scroll to the next section"
      >
        <span className="hero__scroll-track">
          <span className="hero__scroll-dot" />
        </span>
        Scroll
      </motion.a>
    </section>
  );
}
