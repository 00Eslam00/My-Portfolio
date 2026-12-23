import { useMemo, useState } from "react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { projects } from "@/content/projects";
import { PROJECT_CATEGORIES } from "@/types/project";
import { ProjectFilters, type FilterOption } from "./ProjectFilters";
import { ProjectAccordion } from "./ProjectAccordion";
import "./projects.css";

const ALL = "All";
/** Filters only earn their place once there is something to narrow down. */
const MIN_PROJECTS_TO_FILTER = 4;

export function SelectedWork() {
  const [filter, setFilter] = useState(ALL);

  const options = useMemo<FilterOption[]>(() => {
    const used = PROJECT_CATEGORIES.map((value) => ({
      value: value as string,
      count: projects.filter((project) => project.category === value).length,
    })).filter((option) => option.count > 0);
    return [{ value: ALL, count: projects.length }, ...used];
  }, []);

  const showFilters = projects.length >= MIN_PROJECTS_TO_FILTER && options.length > 2;
  const visible =
    filter === ALL || !showFilters
      ? projects
      : projects.filter((project) => project.category === filter);

  if (projects.length === 0) return null;

  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="shell">
        <SectionHeading
          id="work-title"
          title="Selected Work"
          lead="Engineering solutions, architectural decisions, and products built to solve real problems."
        />
        {showFilters && <ProjectFilters options={options} active={filter} onChange={setFilter} />}
        <p className="sr-only" role="status">
          {`Showing ${visible.length} of ${projects.length} projects`}
        </p>
        <ProjectAccordion
          projects={visible}
          numberOf={(project) => projects.indexOf(project) + 1}
        />
      </div>
    </section>
  );
}
