import { motion } from "framer-motion";
import { inView, rise, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
import { skillGroups } from "@/data/skills";
import "./skills.css";

export function Skills() {
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="shell">
        <SectionHeading id="skills-title" title="Technical Skills" />
        <motion.ul
          className="racks"
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="shown"
          viewport={{ ...inView, amount: 0.1 }}
        >
          {skillGroups.map(({ title, icon: Icon, skills }) => (
            <motion.li key={title} className="rack" variants={rise}>
              <span className="rack__tap" aria-hidden="true" />
              <div className="rack__head">
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
              </div>
              <motion.ul className="rack__skills" variants={stagger(0.035, 0.15)}>
                {skills.map((skill) => (
                  <motion.li key={skill} variants={rise}>
                    <span className="skill">{skill}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
