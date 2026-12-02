import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/types/project";
import { assignSpans } from "@/utils/gridLayout";
import { ProjectCard } from "./ProjectCard";

interface ProjectGridProps {
  projects: Project[];
  /** Numbers stay stable while filtering. */
  numberOf: (project: Project) => number;
}

export function ProjectGrid({ projects, numberOf }: ProjectGridProps) {
  const spans = assignSpans(projects);
  return (
    <motion.ul className="sheets" layout="position">
      <AnimatePresence mode="popLayout">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            number={numberOf(project)}
            span={spans[index] ?? 12}
          />
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
