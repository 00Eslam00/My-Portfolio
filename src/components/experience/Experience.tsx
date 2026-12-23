import { motion, useScroll, useSpring, type Variants } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router";
import { EASE, inView, rise, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
import { openState } from "@/components/projects/projectNavigation";
import { findProject } from "@/content/projects";
import { education, experience, recognition } from "@/data/experience";
import "./experience.css";

/** "Sep 2025" becomes "2025". */
const yearOf = (date: string) => date.match(/\d{4}/)?.[0] ?? date;

/** Slides in from the left (-1) or the right (1), towards the centre line. */
const fromSide = (side: 1 | -1): Variants => ({
  hidden: { opacity: 0, x: side * -36 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.8, ease: EASE } },
});

export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 65%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const graduationProject = findProject(education.project.slug);

  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <div className="shell">
        <SectionHeading id="experience-title" title="Experience" />

        <ol ref={list} className="timeline">
          <span className="timeline__track" aria-hidden="true">
            <motion.span style={{ scaleY: progress }} />
          </span>
          {experience.map((entry, index) => {
            const side: 1 | -1 = index % 2 === 0 ? 1 : -1;
            return (
              <motion.li
                key={`${entry.organization}-${entry.start}`}
                className={`stage stage--${side > 0 ? "left" : "right"}`}
                initial="hidden"
                whileInView="shown"
                viewport={inView}
                variants={stagger(0.1)}
              >
                <motion.p className="stage__year" aria-hidden="true" variants={fromSide(side === 1 ? -1 : 1)}>
                  {yearOf(entry.start)}
                </motion.p>
                <motion.span
                  className="stage__node"
                  aria-hidden="true"
                  variants={{ hidden: { scale: 0 }, shown: { scale: 1 } }}
                />
                <motion.article className="stage__card" variants={fromSide(side)}>
                  <p className="stage__meta">
                    <span className="stage__kind">Experience</span>
                    <span className="mono">{`${entry.start} to ${entry.end}`}</span>
                  </p>
                  <h3>{entry.position}</h3>
                  <p className="stage__organization">
                    {entry.organization}
                    {entry.location && <span>{entry.location}</span>}
                  </p>
                  <p className="stage__description">{entry.description}</p>
                  <ul className="stage__points">
                    {entry.responsibilities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <ul className="stage__tags" aria-label="Technologies">
                    {entry.technologies.map((technology) => (
                      <li key={technology} className="tag">
                        {technology}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              </motion.li>
            );
          })}
        </ol>

        <motion.div
          className="education"
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="shown"
          viewport={inView}
        >
          <motion.div className="education__degree" variants={rise}>
            <h2 className="education__heading">Education</h2>
            <p className="education__institution">{education.institution}</p>
            <p className="education__title">{education.degree}</p>
            <dl className="education__facts">
              <div>
                <dt>Dates</dt>
                <dd>{`${education.start} to ${education.end}`}</dd>
              </div>
              <div>
                <dt>Result</dt>
                <dd>{education.detail}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{education.location}</dd>
              </div>
            </dl>
            {graduationProject && (
              <Link className="draw-link education__project" to={`/work/${graduationProject.slug}`} state={openState}>
                {education.project.label}
              </Link>
            )}
          </motion.div>
          <motion.div className="education__extra" variants={rise}>
            <h3>Recognition and community</h3>
            <ul>
              {recognition.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
