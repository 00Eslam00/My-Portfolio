import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Download, MapPin } from "lucide-react";
import { useRef } from "react";
import { rise, stagger } from "@/animations/variants";
import { MagneticButton } from "@/components/common/MagneticButton";
import { ScrambleText } from "@/components/common/ScrambleText";
import { profile } from "@/data/profile";
import { HeroBackground } from "./HeroBackground";
import { IdCard } from "./IdCard";
import "./hero.css";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const fade = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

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
              <span
                className={`hero__line ${index === profile.headline.length - 1 ? "hero__line--accent" : ""}`}
                key={line}
              >
                <ScrambleText text={line} delay={0.3 + index * 0.3} />
              </span>
            ))}
          </h1>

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
          <IdCard />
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
