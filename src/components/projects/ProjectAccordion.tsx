import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link, useMatch } from "react-router";
import { GithubIcon } from "@/components/common/BrandIcons";
import { useFinePointer, useMediaQuery } from "@/hooks/useMediaQuery";
import type { Project, ProjectPoint } from "@/types/project";
import { ProjectMedia } from "./ProjectMedia";
import { openState } from "./projectNavigation";

interface ProjectAccordionProps {
  projects: Project[];
  /** Numbers stay stable while filtering. */
  numberOf: (project: Project) => number;
}

const MAX_POINTS = 3;
const MAX_TAGS = 6;
/** Hover intent: passing over a panel on the way somewhere else does not open it. */
const HOVER_DELAY = 110;

const pointTitle = (point: ProjectPoint) => (typeof point === "string" ? point : point.title);
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Projects as a row of panels: one is open, the rest fold into narrow strips with their title set
 * vertically. Hovering or pressing a strip opens it. Narrow screens show every panel open, stacked.
 */
export function ProjectAccordion({ projects, numberOf }: ProjectAccordionProps) {
  const wide = useMediaQuery("(min-width: 60.01rem)");
  const finePointer = useFinePointer();
  const [openSlug, setOpenSlug] = useState(projects[0]?.slug);
  const timer = useRef<number | undefined>(undefined);
  const panels = useRef(new Map<string, HTMLElement>());

  // Keep a project open while it is filtered in, and follow the project window: when it moves to
  // another project, that one is open here too, so its cover has somewhere to fly back to.
  const routeSlug = useMatch("/work/:slug")?.params.slug;
  const open = projects.some((p) => p.slug === openSlug) ? openSlug : projects[0]?.slug;
  useEffect(() => {
    if (routeSlug && projects.some((p) => p.slug === routeSlug)) setOpenSlug(routeSlug);
  }, [routeSlug, projects]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hover = (slug: string) => {
    if (!wide || !finePointer) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenSlug(slug), HOVER_DELAY);
  };

  const press = (slug: string, event: MouseEvent) => {
    window.clearTimeout(timer.current);
    setOpenSlug(slug);
    // From the keyboard, move into the panel that just opened.
    if (event.detail === 0) {
      requestAnimationFrame(() => panels.current.get(slug)?.querySelector<HTMLElement>("a")?.focus());
    }
  };

  return (
    <ul
      className="folds"
      data-wide={wide || undefined}
      style={{ "--folds": projects.length } as CSSProperties}
      onPointerLeave={() => window.clearTimeout(timer.current)}
    >
      {projects.map((project) => {
        const number = pad(numberOf(project));
        const isOpen = !wide || project.slug === open;
        const panelId = `fold-${project.slug}`;
        const points = (project.features ?? []).slice(0, MAX_POINTS).map(pointTitle);
        const extra = project.technologies.length - MAX_TAGS;

        return (
          <li
            key={project.slug}
            className="fold"
            data-open={isOpen || undefined}
            onPointerEnter={() => hover(project.slug)}
          >
            {wide && (
              <button
                type="button"
                className="fold__tab"
                aria-expanded={isOpen}
                aria-controls={panelId}
                tabIndex={isOpen ? -1 : 0}
                onClick={(event) => press(project.slug, event)}
              >
                <span className="fold__tab-number mono">{number}</span>
                <span className="fold__tab-title">{project.title}</span>
                <span className="fold__tab-plus" aria-hidden="true">
                  <Plus />
                </span>
              </button>
            )}

            <div
              id={panelId}
              ref={(node) => {
                if (node) panels.current.set(project.slug, node);
                else panels.current.delete(project.slug);
              }}
              className="fold__panel"
              inert={!isOpen}
            >
              <div className="fold__body">
                <div className="fold__text">
                  <p className="fold__eyebrow mono">
                    <span>{number}</span>
                    <span>{project.category}</span>
                    {project.year && <span>{project.year}</span>}
                  </p>
                  <h3 className="fold__title">{project.title}</h3>
                  <p className="fold__summary">{project.summary}</p>
                  {project.status && <span className="status">{project.status}</span>}
                  {points.length > 0 && (
                    <ul className="fold__points">
                      {points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  <ul className="fold__tags" aria-label="Technologies">
                    {project.technologies.slice(0, MAX_TAGS).map((tech) => (
                      <li key={tech} className="tag">
                        {tech}
                      </li>
                    ))}
                    {extra > 0 && <li className="tag">{`+${extra}`}</li>}
                  </ul>
                  <div className="fold__actions">
                    <Link
                      className="btn btn--primary"
                      to={`/work/${project.slug}`}
                      state={openState}
                      data-project={project.slug}
                    >
                      Read case study
                      <ArrowUpRight className="nudge-out" aria-hidden="true" />
                    </Link>
                    {project.links?.github && (
                      <a
                        className="btn btn--ghost"
                        href={project.links.github}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <GithubIcon />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>

                <div className="fold__media" data-project-media={project.slug}>
                  <div className="fold__media-inner">
                    <ProjectMedia project={project} decorative eager={numberOf(project) === 1} />
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
