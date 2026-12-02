import { ILLUSTRATIONS, PROJECT_CATEGORIES, type Project } from "@/types/project";

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isHttpUrl = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/**
 * Returns a list of problems with a project module's default export; empty when it is valid.
 * TypeScript already checks shape in the editor, this catches what it cannot see.
 */
export function validateProject(candidate: unknown): string[] {
  if (typeof candidate !== "object" || candidate === null) {
    return ["project.ts must `export default` a project object"];
  }
  const project = candidate as Partial<Project>;
  const problems: string[] = [];

  if (!isText(project.slug)) problems.push("`slug` is required");
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project.slug))
    problems.push(`\`slug\` "${project.slug}" may only use lower-case letters, digits and dashes`);

  if (!isText(project.title)) problems.push("`title` is required");
  if (!isText(project.summary)) problems.push("`summary` is required");

  if (!project.category || !PROJECT_CATEGORIES.includes(project.category))
    problems.push(`\`category\` must be one of: ${PROJECT_CATEGORIES.join(", ")}`);

  if (!Array.isArray(project.technologies) || !project.technologies.every(isText))
    problems.push("`technologies` must be a list of names");

  if (project.order !== undefined && !Number.isFinite(project.order))
    problems.push("`order` must be a number");

  if (project.illustration && !ILLUSTRATIONS.includes(project.illustration))
    problems.push(`\`illustration\` must be one of: ${ILLUSTRATIONS.join(", ")}`);

  for (const [name, href] of Object.entries(project.links ?? {})) {
    if (isText(href) && !isHttpUrl(href))
      problems.push(`\`links.${name}\` must be a full http(s) URL`);
  }

  project.gallery?.forEach((image, index) => {
    if (!isText(image?.src)) problems.push(`\`gallery[${index}].src\` is required`);
    if (!isText(image?.alt)) problems.push(`\`gallery[${index}].alt\` is required`);
  });

  if (project.diagram) {
    const ids = new Set(project.diagram.nodes.map((node) => node.id));
    for (const edge of project.diagram.edges) {
      if (!ids.has(edge.from) || !ids.has(edge.to))
        problems.push(`\`diagram\` edge ${edge.from} -> ${edge.to} points at an unknown node`);
    }
  }

  return problems;
}
