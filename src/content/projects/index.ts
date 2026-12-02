import type { GalleryImage, Project, ProjectLinks } from "@/types/project";
import { validateProject } from "@/utils/validateProject";

/**
 * Automatic project discovery.
 *
 * Every folder here that contains a project.ts becomes a portfolio entry, and every image in its
 * media/ folder is available to it. Nothing in this file needs editing to add a project.
 */
const modules = import.meta.glob<{ default?: unknown }>("./*/project.ts", { eager: true });

const media = import.meta.glob<string>("./*/media/*.{webp,avif,png,jpg,jpeg,gif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Projects that could not be loaded, with the reasons. The build fails if there are any. */
export const projectErrors: { folder: string; problems: string[] }[] = [];

const folderOf = (path: string) => path.split("/")[1] ?? path;

/** "02-tenant-users.webp" becomes "Tenant users". */
const captionFrom = (path: string) => {
  const words = (path.split("/").pop() ?? "")
    .replace(/\.[^.]+$/, "")
    .replace(/^\d+[-_ ]*/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Screenshot";
};

function mediaFor(folder: string) {
  return Object.entries(media)
    .filter(([path]) => folderOf(path) === folder)
    .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([path, src]) => ({ path, src, isCover: /\/cover\.[^/]+$/i.test(path) }));
}

/** Empty strings are treated as "no link", so `github: ""` never renders a dead button. */
function realLinks(links: ProjectLinks | undefined): ProjectLinks | undefined {
  const entries = Object.entries(links ?? {}).filter(([, href]) => href?.trim());
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

function withDiscoveredMedia(project: Project, folder: string): Project {
  const files = mediaFor(folder);
  const coverImage = project.coverImage ?? files.find((file) => file.isCover)?.src;
  const gallery: GalleryImage[] =
    project.gallery ??
    files
      .filter((file) => file.src !== coverImage)
      .map(({ path, src }) => {
        const caption = captionFrom(path);
        return { src, caption, alt: `${project.title}: ${caption}` };
      });

  return { ...project, coverImage, gallery, links: realLinks(project.links) };
}

function discover(): Project[] {
  const bySlug = new Map<string, Project>();

  for (const [path, module] of Object.entries(modules)) {
    const folder = folderOf(path);
    const project = module.default as Project;
    if (project?.hidden) continue;
    const problems = validateProject(project);

    if (problems.length === 0 && bySlug.has(project.slug)) {
      problems.push(`another project already uses the slug "${project.slug}"`);
    }
    if (problems.length > 0) {
      projectErrors.push({ folder, problems });
      console.error(
        `[projects] Skipped src/content/projects/${folder}:\n  - ${problems.join("\n  - ")}`,
      );
      continue;
    }
    bySlug.set(project.slug, withDiscoveredMedia(project, folder));
  }

  return [...bySlug.values()].sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title),
  );
}

export const projects: Project[] = discover();

export const findProject = (slug: string | undefined) =>
  projects.find((project) => project.slug === slug);
