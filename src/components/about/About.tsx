import { motion } from "framer-motion";
import { drawPath, imageMask, inView, rise, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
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

/** Areas of work, as a connected map. Positions are percentages of the figure. */
const topics = [
  { label: "Backend engineering", x: 50, y: 50, core: true },
  { label: "REST APIs", x: 20, y: 24 },
  { label: "Database design", x: 78, y: 21 },
  { label: "System architecture", x: 84, y: 60 },
  { label: "Real-time systems", x: 62, y: 87 },
  { label: "Distributed systems", x: 21, y: 82 },
  { label: "Clean Architecture", x: 12, y: 52 },
];

const links: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 6],
  [2, 3],
  [4, 5],
];

function TechnologyMap() {
  return (
    <motion.figure
      className="topic-map"
      aria-label="Areas of work, connected around backend engineering"
      variants={stagger(0.07, 0.1)}
      initial="hidden"
      whileInView="shown"
      viewport={inView}
    >
      <svg viewBox="0 0 160 88" aria-hidden="true">
        {links.map(([from, to]) => {
          const a = topics[from]!;
          const b = topics[to]!;
          return (
            <motion.path
              key={`${from}-${to}`}
              d={`M${a.x * 1.6} ${a.y * 0.88}L${b.x * 1.6} ${b.y * 0.88}`}
              className={from === 0 ? undefined : "is-minor"}
              variants={drawPath}
            />
          );
        })}
      </svg>
      <ul>
        {topics.map((topic, index) => (
          <li key={topic.label} style={{ left: `${topic.x}%`, top: `${topic.y}%` }}>
            <motion.span
              className={`topic ${topic.core ? "topic--core" : ""}`}
              variants={rise}
              style={{ ["--i" as string]: index }}
            >
              {topic.label}
            </motion.span>
          </li>
        ))}
      </ul>
    </motion.figure>
  );
}

function Portrait({ src }: { src: string }) {
  return (
    <motion.figure className="portrait" initial="hidden" whileInView="shown" viewport={inView}>
      <motion.div className="portrait__frame" variants={imageMask}>
        <img
          src={src}
          alt={`Portrait of ${profile.name}`}
          width={560}
          height={700}
          loading="lazy"
          decoding="async"
        />
      </motion.div>
      <figcaption>
        <span>{profile.name}</span>
        <span className="mono">{profile.location}</span>
      </figcaption>
    </motion.figure>
  );
}

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="shell">
        <SectionHeading id="about-title" title="A Little About Me" />

        <div className={`about__lead ${profile.portrait ? "has-portrait" : ""}`}>
          {profile.portrait && <Portrait src={profile.portrait} />}
          <motion.div
            className="about__text"
            variants={stagger(0.12)}
            initial="hidden"
            whileInView="shown"
            viewport={inView}
          >
            <motion.p className="about__statement" variants={rise}>
              I'm a software engineer who enjoys understanding complex systems, designing clean architectures, and
              building reliable software.
            </motion.p>
            <motion.p className="about__detail" variants={rise}>
              Most of my work sits behind the interface: REST APIs, database design, and distributed or real-time
              applications that have to stay correct when several things happen at once. I care about software that
              scales in two ways, with its traffic and with the number of people who have to change it later.
            </motion.p>
            {profile.portrait && <TechnologyMap />}
          </motion.div>
          {!profile.portrait && <TechnologyMap />}
        </div>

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
