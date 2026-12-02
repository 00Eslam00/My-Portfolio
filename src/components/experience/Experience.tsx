import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router";
import { inView, rise, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
import { openState } from "@/components/projects/projectNavigation";
import { findProject } from "@/content/projects";
import { education, experience, recognition } from "@/data/experience";
import "./experience.css";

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
          {experience.map((entry) => (
            <motion.li
              key={`${entry.organization}-${entry.start}`}
              className="entry"
              variants={stagger(0.08)}
              initial="hidden"
              whileInView="shown"
              viewport={inView}
            >
              <motion.p className="entry__dates" variants={rise}>
                <span>{`${entry.start} to ${entry.end}`}</span>
                {entry.location && <span className="entry__location">{entry.location}</span>}
              </motion.p>
              <motion.span
                className="entry__node"
                aria-hidden="true"
                variants={{ hidden: { scale: 0, rotate: 45 }, shown: { scale: 1, rotate: 45 } }}
              />
              <motion.div className="entry__body" variants={rise}>
                <h3>{entry.position}</h3>
                <p className="entry__organization">{entry.organization}</p>
                <p className="entry__description">{entry.description}</p>
                <ul className="entry__points">
                  {entry.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <ul className="entry__tags" aria-label="Technologies">
                  {entry.technologies.map((technology) => (
                    <li key={technology} className="tag">
                      {technology}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.li>
          ))}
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
