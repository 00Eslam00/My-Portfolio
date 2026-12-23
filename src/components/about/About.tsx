import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { drawX, imageMask, inView, rise, stagger } from "@/animations/variants";
import { AnimatedText } from "@/components/common/AnimatedText";
import { GithubIcon, LinkedinIcon } from "@/components/common/BrandIcons";
import { projects } from "@/content/projects";
import { profile, sections } from "@/data/profile";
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

/** Quick facts under the introduction. Every value comes from the résumé or the project list. */
const facts = [
  { label: "Based in", value: profile.location },
  { label: "Focus", value: "Backend / Full-stack" },
  { label: "Building since", value: "2023" },
  { label: "Education", value: "B.Sc. Computer Science" },
  { label: "Projects shipped", value: String(projects.length) },
  { label: "Problems solved", value: "1,000+" },
];

const socials = [
  { label: "GitHub", href: profile.github, icon: <GithubIcon /> },
  { label: "LinkedIn", href: profile.linkedin, icon: <LinkedinIcon /> },
  { label: "Email", href: `mailto:${profile.email}`, icon: <Mail aria-hidden="true" /> },
];

const sectionNumber = String(sections.findIndex((section) => section.id === "about") + 1).padStart(2, "0");

/** The photo as a card: on hover it moves closer, and the name and links slide in over it. */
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
      <figcaption className="portrait__name">{profile.name}</figcaption>
      <ul className="portrait__links" aria-label="Find me online">
        {socials.map((social) => (
          <li key={social.label}>
            <a
              className="portrait__link"
              href={social.href}
              aria-label={social.label}
              {...(social.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {social.icon}
            </a>
          </li>
        ))}
      </ul>
    </motion.figure>
  );
}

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
            <span>{sectionNumber}</span>
            <i aria-hidden="true" />
            The person behind the work
          </motion.p>
          <h2 id="about-title" className="about-head__title">
            <AnimatedText text="About me" />
          </h2>
          <motion.span className="about-head__rule" variants={drawX} aria-hidden="true" />
        </motion.header>

        <div className={`about__lead ${profile.portrait ? "has-portrait" : ""}`}>
          {profile.portrait && <Portrait src={profile.portrait} />}
          <motion.div
            className="about__text"
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="shown"
            viewport={inView}
          >
            <motion.p className="about__eyebrow mono" variants={rise}>
              <i aria-hidden="true" />
              Who am I?
            </motion.p>
            <motion.p className="about__statement" variants={rise}>
              I build <em>reliable systems</em> where <em>architecture</em> meets <em>code.</em>
            </motion.p>
            <div className="about__columns">
              <motion.p variants={rise}>
                I'm <strong>{profile.name.split(" ")[0]}</strong>, a software engineer who enjoys understanding complex
                systems, designing clean architectures, and building reliable software.
              </motion.p>
              <motion.p variants={rise}>
                Most of my work sits behind the interface: REST APIs, database design, and distributed or real-time
                applications that have to stay correct when several things happen at once.
              </motion.p>
            </div>
            <motion.dl className="about__facts" variants={rise}>
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="mono">{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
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
