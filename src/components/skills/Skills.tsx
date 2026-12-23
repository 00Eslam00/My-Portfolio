import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { EASE, inView, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
import { openState } from "@/components/projects/projectNavigation";
import { projects } from "@/content/projects";
import { experience } from "@/data/experience";
import { SKILL_FAMILIES, elements, familyLabel, type SkillElement, type SkillFamily } from "@/data/skills";
import "./skills.css";

const normalize = (text: string) => text.trim().toLowerCase();

interface Usage {
  projects: { slug: string; title: string }[];
  roles: string[];
}

/** Where each skill shows up in the portfolio's own projects and roles. */
function buildUsage(): Map<SkillElement, Usage> {
  const usage = new Map<SkillElement, Usage>();
  for (const element of elements) {
    const names = new Set([element.name, ...(element.aliases ?? [])].map(normalize));
    const uses = (technologies: string[]) => technologies.some((tech) => names.has(normalize(tech)));
    usage.set(element, {
      projects: projects
        .filter((project) => uses(project.technologies))
        .map(({ slug, title }) => ({ slug, title })),
      roles: experience
        .filter((entry) => uses(entry.technologies))
        .map((entry) => `${entry.position}, ${entry.organization}`),
    });
  }
  return usage;
}

/** Fetches every logo once the table is in sight, so the first hover shows its logo at once. */
let logosLoaded = false;
function preloadLogos() {
  if (logosLoaded) return;
  logosLoaded = true;
  for (const { logo } of elements) if (logo) new Image().src = logo;
}

const tile: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.94 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
};

export function Skills() {
  const usage = useMemo(buildUsage, []);
  const [family, setFamily] = useState<SkillFamily | null>(null);
  const [active, setActive] = useState<SkillElement | null>(null);

  const counts = useMemo(
    () => new Map(SKILL_FAMILIES.map(({ id }) => [id, elements.filter((e) => e.family === id).length])),
    [],
  );

  const used = active ? usage.get(active) : undefined;

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="shell">
        <SectionHeading
          id="skills-title"
          title="The periodic table of my stack"
          lead={`${elements.length} elements in ${SKILL_FAMILIES.length} families. Hover or focus a tile to see where I've used it, or pick a family to light it up.`}
        />

        <div className="families" role="group" aria-label="Highlight a family">
          {SKILL_FAMILIES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="family-chip"
              data-family={id}
              aria-pressed={family === id}
              onClick={() => setFamily((current) => (current === id ? null : id))}
            >
              <span className="family-chip__swatch" aria-hidden="true" />
              {label}
              <span className="family-chip__count mono">{counts.get(id)}</span>
            </button>
          ))}
        </div>

        <div className="periodic">
          <motion.ol
            className="periodic__table"
            aria-label="Skills"
            variants={stagger(0.018)}
            initial="hidden"
            whileInView="shown"
            viewport={{ ...inView, amount: 0.15 }}
            onViewportEnter={preloadLogos}
          >
            {elements.map((element, index) => {
              const dim = family !== null && element.family !== family;
              return (
                <motion.li key={element.name} variants={tile}>
                  <button
                    type="button"
                    className="element"
                    data-family={element.family}
                    data-dim={dim || undefined}
                    data-active={active === element || undefined}
                    aria-label={`${element.name}, ${familyLabel(element.family)}`}
                    onPointerEnter={() => setActive(element)}
                    onFocus={() => setActive(element)}
                    onClick={() => setActive(element)}
                  >
                    <span className="element__number mono">{String(index + 1).padStart(2, "0")}</span>
                    <span className="element__symbol">{element.symbol}</span>
                    <span className="element__name">{element.name}</span>
                  </button>
                </motion.li>
              );
            })}
          </motion.ol>

          <aside className="periodic__detail" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {active ? (
                <motion.div
                  key={active.name}
                  className="detail"
                  data-family={active.family}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  {active.logo ? (
                    <div className="detail__logo" aria-hidden="true">
                      <img src={active.logo} alt="" decoding="async" draggable={false} />
                      <span className="detail__badge">
                        <span className="mono">{String(elements.indexOf(active) + 1).padStart(2, "0")}</span>
                        <strong>{active.symbol}</strong>
                      </span>
                    </div>
                  ) : (
                    <div className="detail__tile" aria-hidden="true">
                      <span className="mono">{String(elements.indexOf(active) + 1).padStart(2, "0")}</span>
                      <strong>{active.symbol}</strong>
                    </div>
                  )}
                  <p className="detail__name">{active.name}</p>
                  <p className="detail__family mono">{familyLabel(active.family)}</p>

                  {used && (used.projects.length > 0 || used.roles.length > 0) ? (
                    <div className="detail__uses">
                      <p className="detail__label mono">Used in</p>
                      <ul>
                        {used.projects.map((project) => (
                          <li key={project.slug}>
                            <Link className="draw-link" to={`/work/${project.slug}`} state={openState}>
                              {project.title}
                            </Link>
                          </li>
                        ))}
                        {used.roles.map((role) => (
                          <li key={role}>{role}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="detail__note">Part of how I work across every project.</p>
                  )}
                </motion.div>
              ) : (
                <motion.p
                  key="empty"
                  className="detail__empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Hover a tile to see where I've used it.
                </motion.p>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </div>
    </section>
  );
}
