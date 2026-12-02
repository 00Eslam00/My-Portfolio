# Portfolio of Eslam Amin Mostafa

React 19, TypeScript (strict), Vite, Framer Motion and React Router, with a custom CSS design system.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev        # development server
npm run typecheck  # TypeScript only
npm run build      # typecheck, build, prerender project pages
npm run preview    # serve the build
```

## Add a project

Create a folder in `src/content/projects/` with a `project.ts` and a `media/` folder. That is all: the
grid, filters, URLs, previous/next order and social previews pick it up by themselves,
in the running dev server and in builds.

```text
src/content/projects/my-new-project/
  project.ts
  media/
    cover.webp              cover in the grid and at the top of the project window
    01-dashboard.webp       gallery, in file-name order
    02-live-tracking.webp   caption becomes "Live tracking"
```

The smallest valid `project.ts`:

```ts
import type { Project } from "@/types/project";

const project: Project = {
  slug: "my-new-project",
  title: "My New Project",
  category: "Backend", // Backend, Full Stack, Architecture, AI & Data, Other
  summary: "One sentence about what it does.",
  technologies: ["ASP.NET Core", "SQL Server"],
};

export default project;
```

Everything else is optional, and a section only appears when it has content. All fields are documented
in [src/types/project.ts](src/types/project.ts); `order-management` uses most of them, `unibus` shows
imported images with hand-written alt text.

- **Images:** `media/` is used automatically. Set `coverImage` or `gallery` yourself when you want your
  own order, alt text or captions. WebP or AVIF, about 1600 px wide, works well.
- **No images:** a drawing is used. Pick one with `illustration` (`saga`, `transit`, `ladder`, `signal`)
  or leave it out for a pattern generated from the slug.
- **Size and position:** `order` sorts, `featured: true` claims the larger cell in a row.
- **Hide it:** `hidden: true` removes a project from the site without deleting it. Its text and images
  are left out of the build as well. Delete the line to bring it back.
- **Architecture diagram:** `diagram` draws one from nodes and edges on a grid.
- **Links:** empty strings are ignored, so no dead buttons.
- **Mistakes:** an invalid project is skipped with an explanation in the console. `npm run build` fails.

A deployed site is static: new projects appear after the next build and deployment.

## Edit the rest

| What | Where |
| --- | --- |
| Name, introduction, email, links | `src/data/profile.ts` |
| Experience, education, recognition | `src/data/experience.ts` |
| Skills | `src/data/skills.ts` |
| About text | `src/components/about/About.tsx` |
| Colours, type, spacing | `src/styles/tokens.css` |
| Motion | `src/animations/variants.ts` |
| Photo | `src/assets/portrait.webp`, 4:5 (the layout adapts when it is removed) |
| Résumé | `public/files/resume.pdf` (its buttons disappear when the file does) |
| Social image | `public/og.png`, 1200 × 630 |
| Page title and description | `index.html` and `src/hooks/useDocumentMeta.ts` |

## Deploy

Build command `npm run build`, output directory `dist`.

| Host | Project URLs after a refresh |
| --- | --- |
| Cloudflare Pages | Automatic: without a `404.html`, Pages serves the app for unknown paths |
| Netlify | `netlify.toml` |
| Vercel | `vercel.json` |

Set `SITE_URL` (for example `https://example.com`) so canonical links, social images and the sitemap use
the right address. Without it, the host's own URL is used where available.
