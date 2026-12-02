/** Filter groups, in the order the filter bar shows them. */
export const PROJECT_CATEGORIES = [
  "Backend",
  "Full Stack",
  "Architecture",
  "AI & Data",
  "Other",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

/** Built-in cover drawings for projects without screenshots. */
export const ILLUSTRATIONS = ["saga", "transit", "ladder", "signal", "lattice"] as const;
export type Illustration = (typeof ILLUSTRATIONS)[number];

export interface GalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectLinks {
  live?: string;
  github?: string;
  documentation?: string;
}

/** A feature or an architecture decision. A plain string is a title without detail. */
export type ProjectPoint = string | { title: string; detail?: string };

export type DiagramNodeKind = "client" | "service" | "store" | "queue" | "external";

export interface DiagramNode {
  id: string;
  label: string;
  kind: DiagramNodeKind;
  /** Grid position, starting at 0. Columns flow left to right. Halves are allowed. */
  col: number;
  row: number;
  note?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** Dashed edges read as asynchronous or planned. */
  dashed?: boolean;
}

export interface ArchitectureDiagram {
  caption?: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface Project {
  /** URL segment: /work/<slug>. Lower-case letters, digits and dashes. */
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  technologies: string[];

  description?: string;
  /** "2026" or a range such as "Dec 2024 to Aug 2025". */
  year?: string;
  role?: string;
  /** Short status such as "In progress". Leave out for finished work. */
  status?: string;
  /** Featured projects get the larger cells in the grid. */
  featured?: boolean;
  /**
   * Leaves the project out of the site completely: grid, URL, sitemap. Its text and images
   * are not shipped in the build either. Write it literally, on its own line: `hidden: true,`.
   */
  hidden?: boolean;
  /** Lower numbers come first. Projects without an order come last. */
  order?: number;

  /** Optional: media/cover.* is picked up automatically when this is left out. */
  coverImage?: string;
  coverAlt?: string;
  /** Optional: remaining files in media/ are picked up automatically when this is left out. */
  gallery?: GalleryImage[];
  /** Drawing used when there is no cover image. */
  illustration?: Illustration;

  overview?: string;
  challenge?: string;
  solution?: string;
  features?: ProjectPoint[];
  architecture?: ProjectPoint[];
  diagram?: ArchitectureDiagram;
  outcomes?: string[];
  links?: ProjectLinks;
}
