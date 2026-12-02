import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { imageMask, rise, springs } from "@/animations/variants";
import { useFinePointer } from "@/hooks/useMediaQuery";
import type { Project } from "@/types/project";
import type { Span } from "@/utils/gridLayout";
import { ProjectMedia } from "./ProjectMedia";
import { openState } from "./projectNavigation";

interface ProjectCardProps {
  project: Project;
  number: number;
  span: Span;
}

/** A project as a drawing sheet: cover on top, title block below. The whole sheet is one link. */
export function ProjectCard({ project, number, span }: ProjectCardProps) {
  const finePointer = useFinePointer();

  return (
    <motion.li
      className={`sheet sheet--${span}`}
      layout="position"
      variants={rise}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
      transition={springs.layout}
      whileHover={finePointer ? { y: -6 } : undefined}
    >
      <Link
        className="sheet__link"
        to={`/work/${project.slug}`}
        state={openState}
        data-project={project.slug}
      >
        <motion.span
          className="sheet__media"
          data-project-media={project.slug}
          variants={imageMask}
        >
          <span className="sheet__media-inner">
            <ProjectMedia project={project} decorative eager={number <= 2} />
          </span>
        </motion.span>

        <div className="sheet__block">
          <span className="sheet__number mono">{String(number).padStart(2, "0")}</span>
          <div className="sheet__main">
            <h3 className="sheet__title">
              <span className="sheet__title-text">{project.title}</span>
            </h3>
            <span className="sheet__summary">{project.summary}</span>
            {project.status && <span className="status">{project.status}</span>}
          </div>
          <span className="sheet__view">
            <span className="sheet__view-text">View Project</span>
            <ArrowUpRight aria-hidden="true" />
          </span>
          <span className="sheet__meta mono">
            <span className="sheet__category">{project.category}</span>
            <span className="sheet__stack">{project.technologies.slice(0, span === 5 ? 3 : 4).join(", ")}</span>
            {project.year && <span className="sheet__year">{project.year}</span>}
          </span>
        </div>

        <span className="sheet__corners" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </Link>
    </motion.li>
  );
}
