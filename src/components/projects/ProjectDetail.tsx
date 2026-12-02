import { AnimatePresence, motion, useIsPresent, useScroll, useSpring, type Variants } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Globe, X } from "lucide-react";
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { EASE, GLIDE, rise, springs, stagger, WINDOW_TIMING } from "@/animations/variants";
import { GithubIcon } from "@/components/common/BrandIcons";
import { useDialog } from "@/hooks/useDialog";
import { useMediaQuery, useReducedMotionPreference } from "@/hooks/useMediaQuery";
import type { Project, ProjectPoint } from "@/types/project";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectMedia } from "./ProjectMedia";

interface ProjectDetailProps {
  project: Project;
  number: number;
  total: number;
  direction: number;
  previous?: Project;
  next?: Project;
  onOpen: (project: Project, direction: 1 | -1) => void;
  onClose: () => void;
  dialogRef: RefObject<HTMLDivElement | null>;
  coverRef: RefObject<HTMLDivElement | null>;
  /** Called once the window has finished sliding in. */
  onSettled: () => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Moving between projects slides the content in the direction of travel. */
const turnPage: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 70 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -70,
    transition: { duration: 0.22, ease: "easeIn" },
  }),
};

export function ProjectDetail({
  project,
  number,
  total,
  direction,
  previous,
  next,
  onOpen,
  onClose,
  dialogRef,
  coverRef,
  onSettled,
}: ProjectDetailProps) {
  const isPresent = useIsPresent();
  const isPhone = useMediaQuery("(max-width: 48rem)");
  const reduced = useReducedMotionPreference();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  useDialog(dialogRef, onClose, isPresent);

  // The case study mounts once the window has arrived, so building it cannot hold the slide up.
  const [settled, setSettled] = useState(false);

  // Whole transform strings run on the compositor; framer's x and y would run on the main thread.
  const slide = isPhone ? "translateY" : "translateX";
  const outside = reduced ? { opacity: 0 } : { transform: `${slide}(100%)` };
  const inside = reduced ? { opacity: 1 } : { transform: `${slide}(0%)` };

  return (
    <div className="window" style={{ pointerEvents: isPresent ? undefined : "none" }}>
      <motion.div
        className="window__overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        onClick={onClose}
      />
      <motion.div
        ref={dialogRef}
        className="window__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="window-title"
        tabIndex={-1}
        initial={outside}
        animate={inside}
        exit={{ ...outside, transition: { duration: WINDOW_TIMING.close, ease: GLIDE } }}
        transition={{ duration: WINDOW_TIMING.open, ease: GLIDE }}
        onAnimationComplete={() => {
          if (!isPresent) return;
          onSettled();
          startTransition(() => setSettled(true));
        }}
      >
        <header className="window__bar">
          <p className="window__crumb mono">
            <span className="window__number">
              {pad(number)}
              <span aria-hidden="true"> / </span>
              <span className="sr-only">of</span>
              {pad(total)}
            </span>
            <span className="window__crumb-title">{project.title}</span>
          </p>
          <div className="window__controls">
            {previous && next && (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Previous project: ${previous.title}`}
                  onClick={() => onOpen(previous, -1)}
                >
                  <ArrowLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Next project: ${next.title}`}
                  onClick={() => onOpen(next, 1)}
                >
                  <ArrowRight aria-hidden="true" />
                </button>
              </>
            )}
            <button type="button" className="icon-btn window__close" aria-label="Close project" onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          </div>
          <motion.span className="window__progress" style={{ scaleX: progress }} aria-hidden="true" />
        </header>

        <div ref={scrollRef} className="window__scroll">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={project.slug}
              custom={direction}
              variants={turnPage}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <ProjectContent
                project={project}
                next={next}
                ready={settled}
                onOpen={onOpen}
                scrollRef={scrollRef}
                coverRef={coverRef}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

interface Chapter {
  id: string;
  title: string;
  content: ReactNode;
}

function Points({ points }: { points: ProjectPoint[] }) {
  return (
    <motion.ul
      className="points"
      variants={stagger(0.06)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
    >
      {points.map((point) => {
        const { title, detail } = typeof point === "string" ? { title: point, detail: undefined } : point;
        return (
          <motion.li key={title} variants={rise}>
            <h4>{title}</h4>
            {detail && <p>{detail}</p>}
          </motion.li>
        );
      })}
    </motion.ul>
  );
}

/** Only the chapters a project has content for. */
function chaptersOf(project: Project): Chapter[] {
  const { overview, challenge, solution, architecture, diagram, features, outcomes, gallery } = project;
  const chapters: (Chapter | false)[] = [
    !!overview && { id: "overview", title: "Overview", content: <p className="prose prose--lead">{overview}</p> },
    !!challenge && { id: "challenge", title: "Challenge", content: <p className="prose">{challenge}</p> },
    !!solution && { id: "solution", title: "Solution", content: <p className="prose">{solution}</p> },
    (!!diagram || !!architecture?.length) && {
      id: "architecture",
      title: "Architecture",
      content: (
        <>
          {diagram && <ArchitectureDiagram diagram={diagram} title={project.title} />}
          {!!architecture?.length && <Points points={architecture} />}
        </>
      ),
    },
    !!features?.length && { id: "features", title: "Key features", content: <Points points={features} /> },
    !!gallery?.length && { id: "gallery", title: "Gallery", content: <ProjectGallery images={gallery} /> },
    !!outcomes?.length && {
      id: "outcomes",
      title: project.status ? "Where it stands" : "Outcomes",
      content: (
        <ul className="outcomes">
          {outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      ),
    },
    project.technologies.length > 0 && {
      id: "stack",
      title: "Technology stack",
      content: (
        <motion.ul
          className="stack"
          variants={stagger(0.025)}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
        >
          {project.technologies.map((technology) => (
            <motion.li key={technology} className="tag" variants={rise}>
              {technology}
            </motion.li>
          ))}
        </motion.ul>
      ),
    },
  ];
  return chapters.filter((chapter): chapter is Chapter => chapter !== false);
}

function ProjectContent({
  project,
  next,
  ready,
  onOpen,
  scrollRef,
  coverRef,
}: Pick<ProjectDetailProps, "project" | "next" | "onOpen" | "coverRef"> & {
  ready: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [scrollRef]);

  const facts = [
    { label: "Role", value: project.role },
    { label: "Category", value: project.category },
    { label: "Year", value: project.year },
    { label: "Status", value: project.status },
  ].filter((fact) => fact.value);

  const links = [
    { href: project.links?.live, label: "Live demo", icon: <Globe aria-hidden="true" /> },
    { href: project.links?.github, label: "GitHub repository", icon: <GithubIcon /> },
    { href: project.links?.documentation, label: "Documentation", icon: <BookOpen aria-hidden="true" /> },
  ].filter((link) => link.href);

  return (
    <motion.article
      className="case"
      variants={stagger(0.08, 0.24)}
      initial="hidden"
      animate="shown"
    >
      <div ref={coverRef} className="case__cover">
        <ProjectMedia project={project} eager />
      </div>

      <div className="case__intro">
        <div className="case__lede">
          <motion.h2 id="window-title" className="case__title" variants={rise}>
            {project.title}
          </motion.h2>
          <motion.p className="case__description" variants={rise}>
            {project.description ?? project.summary}
          </motion.p>
          {links.length > 0 && (
            <motion.p className="case__links" variants={rise}>
              {links.map((link) => (
                <a key={link.label} className="btn btn--ghost" href={link.href} target="_blank" rel="noreferrer">
                  {link.icon}
                  {link.label}
                  <ArrowUpRight className="nudge-out" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </motion.p>
          )}
        </div>

        <motion.dl className="case__facts" variants={rise}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
          <div>
            <dt>Built with</dt>
            <dd>{project.technologies.slice(0, 6).join(", ")}</dd>
          </div>
        </motion.dl>
      </div>

      {ready && <ProjectBody project={project} next={next} onOpen={onOpen} scrollRef={scrollRef} />}
    </motion.article>
  );
}

/** Everything below the introduction. */
function ProjectBody({
  project,
  next,
  onOpen,
  scrollRef,
}: Pick<ProjectDetailProps, "project" | "next" | "onOpen"> & {
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const chapters = chaptersOf(project);
  const [active, setActive] = useState(chapters[0]?.id);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = body.current?.querySelectorAll<HTMLElement>("section[data-chapter]");
    if (!sections) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit instanceof Object) setActive((hit.target as HTMLElement).dataset.chapter);
      },
      { root: scrollRef.current, rootMargin: "-30% 0px -69% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [scrollRef]);

  const jumpTo = (id: string) => {
    const section = body.current?.querySelector<HTMLElement>(`section[data-chapter="${id}"]`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
  };

  return (
    <>
      <motion.div
        className="case__body"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {chapters.length > 2 && (
          <nav className="case__index" aria-label="Project sections">
            <ul>
              {chapters.map((chapter) => (
                <li key={chapter.id}>
                  <button
                    type="button"
                    aria-current={active === chapter.id ? "true" : undefined}
                    onClick={() => jumpTo(chapter.id)}
                  >
                    {active === chapter.id && (
                      <motion.span className="case__index-mark" layoutId="chapter-mark" transition={springs.snappy} />
                    )}
                    {chapter.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div ref={body} className="case__chapters">
          {chapters.map((chapter) => (
            <section key={chapter.id} data-chapter={chapter.id} aria-labelledby={`chapter-${chapter.id}`}>
              <h3 id={`chapter-${chapter.id}`}>{chapter.title}</h3>
              <div className="case__chapter-content">{chapter.content}</div>
            </section>
          ))}
        </div>
      </motion.div>

      {next && (
        <button type="button" className="case__next" onClick={() => onOpen(next, 1)}>
          <span className="case__next-media" aria-hidden="true">
            <ProjectMedia project={next} decorative />
          </span>
          <span className="case__next-text">
            <span>Next project</span>
            <strong>{next.title}</strong>
          </span>
          <ArrowRight aria-hidden="true" />
        </button>
      )}
    </>
  );
}
