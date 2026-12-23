import { motion } from "framer-motion";
import { drawX, inView, rise, stagger } from "@/animations/variants";
import { AnimatedText } from "@/components/common/AnimatedText";
import { profile } from "@/data/profile";
import {
  LearningFigure,
  MindsetFigure,
  PathFigure,
  PipelineFigure,
  RingsFigure,
} from "./figures";
import "./about.css";

const cells = [
  {
    id: "mindset",
    title: "Engineering mindset",
    text: "I like to understand a system before changing it: what it promises, where it can fail, and which parts have to stay simple.",
    figure: <MindsetFigure />,
  },
  {
    id: "backend",
    title: "Backend development",
    text: "REST APIs, background work and real-time features in C# and ASP.NET Core, with data modelled for the questions it has to answer.",
    figure: <PipelineFigure />,
  },
  {
    id: "architecture",
    title: "Architecture and system design",
    text: "Clean Architecture where the domain deserves it, something lighter where it doesn't. Dependencies point inwards either way.",
    figure: <RingsFigure />,
  },
  {
    id: "problems",
    title: "Problem solving",
    text: "From competitive programming in C++ to a Dijkstra and Haversine routing algorithm used in production work.",
    figure: <PathFigure />,
  },
  {
    id: "learning",
    title: "Learning and continuous improvement",
    text: "Teaching and coaching keep the fundamentals sharp. Explaining an idea is the fastest way to find the gap in it.",
    figure: <LearningFigure />,
  },
];

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="shell">
        <motion.header
          className="about-head"
          variants={stagger(0.12)}
          initial="hidden"
          whileInView="shown"
          viewport={inView}
        >
          <motion.p className="about-head__eyebrow mono" variants={rise}>
            <i aria-hidden="true" />
            The person behind the work
          </motion.p>
          <h2 id="about-title" className="about-head__title">
            <AnimatedText text="About me" />
          </h2>
          <motion.span className="about-head__rule" variants={drawX} aria-hidden="true" />
        </motion.header>

        <motion.div
          className="about__lead"
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="shown"
          viewport={inView}
        >
          <div className="about__intro">
            <motion.p className="about__eyebrow mono" variants={rise}>
              <i aria-hidden="true" />
              Who am I?
            </motion.p>
            <motion.p className="about__statement" variants={rise}>
              I build <em>reliable systems</em> where <em>architecture</em> meets <em>code.</em>
            </motion.p>
          </div>
          <div className="about__body">
            <motion.p variants={rise}>
              I'm <strong>{profile.name.split(" ")[0]}</strong>, a software engineer who enjoys understanding complex
              systems, designing clean architectures, and building reliable software.
            </motion.p>
            <motion.p variants={rise}>
              I care about software that scales in two ways: with its traffic, and with the number of people who have
              to change it later.
            </motion.p>
          </div>
        </motion.div>

        <motion.ul
          className="bento"
          variants={stagger(0.09)}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.12 }}
        >
          {cells.map((cell) => (
            <motion.li key={cell.id} className={`bento__cell bento__cell--${cell.id}`} variants={rise}>
              <div className="bento__figure" aria-hidden="true">
                {cell.figure}
              </div>
              <div>
                <h3>{cell.title}</h3>
                <p>{cell.text}</p>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
