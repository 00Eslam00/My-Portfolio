/**
 * Runs after `vite build`. Writes one HTML file per project, so shared links show that project's
 * own title, description and image, and a sitemap. Fails the build when a project is invalid.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, loadEnv } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = path.join(root, "dist");
const env = { ...loadEnv("production", root, ""), ...process.env };

/** SITE_URL wins; otherwise use what Netlify, Vercel or Cloudflare Pages provide. */
const siteUrl = (
  env.SITE_URL ||
  (env.NETLIFY && env.URL) ||
  (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  env.CF_PAGES_URL ||
  ""
).replace(/\/+$/, "");

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function loadProjects() {
  const server = await createServer({
    root,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    return await server.ssrLoadModule("/src/content/projects/index.ts");
  } finally {
    await server.close();
  }
}

/** The built file name of a project's cover, matched on its source name and hash pattern. */
async function builtCover(project) {
  if (!project.coverImage || /\.(svg|avif)$/i.test(project.coverImage)) return undefined;
  const source = path.join(root, project.coverImage.split("?")[0]);
  if (!existsSync(source)) return undefined;
  const wanted = await readFile(source);
  const { name, ext } = path.parse(source);
  for (const file of await readdir(path.join(dist, "assets"))) {
    if (!file.startsWith(`${name}-`) || !file.endsWith(ext)) continue;
    if (wanted.equals(await readFile(path.join(dist, "assets", file)))) return `/assets/${file}`;
  }
  return undefined;
}

function page(template, { title, description, url, image, sized }) {
  const setMeta = (html, attribute, name, value) =>
    html.replace(
      new RegExp(`(<meta ${attribute}="${name}" content=")[^"]*(")`),
      (_, before, after) => before + escape(value) + after,
    );

  let html = template.replace(/<title>.*?<\/title>/s, () => `<title>${escape(title)}</title>`);
  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "property", "og:image", siteUrl + image);
  if (!sized) html = html.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, "");
  const links = siteUrl
    ? `<link rel="canonical" href="${siteUrl}${url}" />\n    <meta property="og:url" content="${siteUrl}${url}" />`
    : "";
  return html.replace("<!--seo-->", () => links);
}

const { projects, projectErrors } = await loadProjects();
if (projectErrors.length > 0) {
  console.error("\nThe build stopped because these projects are not valid:");
  for (const { folder, problems } of projectErrors) {
    console.error(`  src/content/projects/${folder}\n    - ${problems.join("\n    - ")}`);
  }
  process.exit(1);
}

const template = await readFile(path.join(dist, "index.html"), "utf8");
const read = (pattern) =>
  (template.match(pattern)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

await writeFile(
  path.join(dist, "index.html"),
  page(template, {
    title: read(/<title>(.*?)<\/title>/s),
    description: read(/<meta name="description" content="([^"]*)"/),
    url: "/",
    image: "/og.png",
    sized: true,
  }),
);

for (const project of projects) {
  const folder = path.join(dist, "work", project.slug);
  const cover = await builtCover(project);
  await mkdir(folder, { recursive: true });
  await writeFile(
    path.join(folder, "index.html"),
    page(template, {
      title: `${project.title} | Eslam Amin Mostafa`,
      description: project.summary,
      url: `/work/${project.slug}`,
      image: cover ?? "/og.png",
      sized: !cover,
    }),
  );
}

let robots = "User-agent: *\nAllow: /\n";
if (siteUrl) {
  const urls = ["/", ...projects.map((project) => `/work/${project.slug}`)];
  await writeFile(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${siteUrl}${url}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
  );
  robots += `Sitemap: ${siteUrl}/sitemap.xml\n`;
}
await writeFile(path.join(dist, "robots.txt"), robots);

console.log(`Prerendered ${projects.length} project pages${siteUrl ? ` for ${siteUrl}` : ""}.`);
if (!siteUrl) {
  console.warn("SITE_URL is not set: social images need an absolute URL, and no sitemap was written.");
}
