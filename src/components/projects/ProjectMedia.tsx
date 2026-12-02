import type { Project } from "@/types/project";
import { ProjectIllustration } from "./illustrations";

interface ProjectMediaProps {
  project: Project;
  /** Above-the-fold covers load eagerly. */
  eager?: boolean;
  /** Decorative when the surrounding element already names the project. */
  decorative?: boolean;
}

/** A project's cover image, or its drawing when it has none. Fills its container. */
export function ProjectMedia({ project, eager = false, decorative = false }: ProjectMediaProps) {
  if (!project.coverImage) {
    return <ProjectIllustration name={project.illustration} seed={project.slug} />;
  }
  return (
    <img
      className="project-media__image"
      src={project.coverImage}
      alt={decorative ? "" : (project.coverAlt ?? `${project.title} cover`)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
