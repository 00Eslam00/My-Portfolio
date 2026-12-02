import type { Project } from "@/types/project";

const project: Project = {
  slug: "outbreak-intelligence",
  title: "Outbreak Intelligence",
  category: "AI & Data",
  summary:
    "A pipeline that reads public-health sources and turns reports into structured, evidence-checked outbreak alerts.",
  description:
    "Crawling, text processing and LLM-assisted extraction, arranged so that ordinary code decides everything it can and the model only does what needs language.",
  year: "2026",
  role: "Pipeline design and development",
  status: "In progress",
  hidden: true,
  featured: true,
  order: 5,
  illustration: "signal",

  technologies: ["Python", "Pydantic", "SQLite", "Local LLM", "Web crawling", "pytest"],

  overview:
    "The pipeline runs in two phases. The first crawls trusted sources and feeds and keeps pages that mention the disease in focus. The second sends those findings to a local language model in batches and maps its answers to typed alerts.",
  challenge:
    "A language model can produce a confident alert that no source ever reported. In public health that is worse than silence, so every alert has to be traceable to the exact text that supports it.",
  solution:
    "Crawling, screening and de-duplication use no model at all. The output schema only accepts ids from the batch that was sent, and code then locates each evidence quote in the stored page. A quote that cannot be found is flagged, and an alert that names an unknown finding is rejected.",

  features: [
    {
      title: "Polite crawling",
      detail: "Breadth-first per source, respecting robots.txt and a per-host delay.",
    },
    {
      title: "Feeds and pages",
      detail: "RSS and Atom items go through the same path as crawled pages.",
    },
    {
      title: "Layered de-duplication",
      detail: "Normalized URLs, canonical links and a hash of the text.",
    },
    {
      title: "Evidence checking",
      detail: "Each quote is located in its source, and flagged when it cannot be found.",
    },
    {
      title: "Resumable runs",
      detail: "A failed model call leaves its findings waiting for the next run.",
    },
    { title: "Offline tests", detail: "A fake site and a fake model cover the pipeline." },
  ],

  architecture: [
    {
      title: "Deterministic first",
      detail: "The keyword screen is code, so what is kept can always be explained.",
    },
    {
      title: "Constrained output",
      detail: "A JSON schema limits the model to the findings it was given.",
    },
    {
      title: "Atomic progress",
      detail: "Alerts and the processed status of their findings are stored together.",
    },
  ],

  diagram: {
    caption: "The model touches one step. Everything around it is ordinary, testable code.",
    nodes: [
      { id: "sources", label: "Web and feeds", kind: "external", col: 0, row: 0 },
      { id: "crawl", label: "Crawler", kind: "service", col: 1, row: 0, note: "Breadth-first" },
      { id: "screen", label: "Keyword screen", kind: "service", col: 2, row: 0, note: "Code only" },
      { id: "store", label: "Findings", kind: "store", col: 2, row: 1, note: "SQLite" },
      { id: "llm", label: "Local LLM", kind: "external", col: 3, row: 1, note: "Batched" },
      { id: "verify", label: "Evidence check", kind: "service", col: 3, row: 0, note: "Quote lookup" },
      { id: "alerts", label: "Alerts", kind: "store", col: 4, row: 0, note: "Typed" },
    ],
    edges: [
      { from: "sources", to: "crawl" },
      { from: "crawl", to: "screen" },
      { from: "screen", to: "store" },
      { from: "store", to: "llm" },
      { from: "llm", to: "verify" },
      { from: "verify", to: "alerts" },
    ],
  },
};

export default project;
