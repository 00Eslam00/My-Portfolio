import { motion } from "framer-motion";
import { springs } from "@/animations/variants";

export interface FilterOption {
  value: string;
  count: number;
}

interface ProjectFiltersProps {
  options: FilterOption[];
  active: string;
  onChange: (value: string) => void;
}

export function ProjectFilters({ options, active, onChange }: ProjectFiltersProps) {
  return (
    <div className="filters" role="group" aria-label="Filter projects by category">
      {options.map(({ value, count }) => (
        <button
          key={value}
          type="button"
          className="filters__option"
          aria-pressed={value === active}
          onClick={() => onChange(value)}
        >
          {value === active && (
            <motion.span className="filters__pill" layoutId="filter-pill" transition={springs.snappy} />
          )}
          <span className="filters__label">
            {value}
            <span className="filters__count mono" aria-label={`${count} projects`}>
              {count}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
