import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, normalizePath, type Plugin } from "vite";

const resumeFile = fileURLToPath(new URL("./public/files/resume.pdf", import.meta.url));

/**
 * Exposes `virtual:site-assets`, so the UI knows at build time whether
 * public/files/resume.pdf exists and never renders a broken download link.
 * In development, adding or removing the file reloads the page.
 */
function siteAssets(): Plugin {
  const id = "virtual:site-assets";
  const resolved = `\0${id}`;

  return {
    name: "site-assets",
    resolveId: (source) => (source === id ? resolved : undefined),
    load: (source) =>
      source === resolved ? `export const hasResume = ${existsSync(resumeFile)};` : undefined,
    configureServer(server) {
      const refresh = (file: string) => {
        if (normalizePath(file) !== normalizePath(resumeFile)) return;
        const module = server.moduleGraph.getModuleById(resolved);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("unlink", refresh);
    },
  };
}

/**
 * Excludes projects marked `hidden: true` from discovery in builds. The app filters them as well, but
 * that alone would still publish their text and images in the bundle. In development the filter is
 * enough, and keeps hot reload working when the flag changes.
 */
function hiddenProjects(): Plugin {
  const projectsDir = fileURLToPath(new URL("./src/content/projects", import.meta.url));
  const registry = normalizePath(`${projectsDir}/index.ts`);

  const hiddenFolders = () =>
    readdirSync(projectsDir).filter((folder) => {
      const file = `${projectsDir}/${folder}/project.ts`;
      return existsSync(file) && /^\s*hidden:\s*true\b/m.test(readFileSync(file, "utf8"));
    });

  return {
    name: "hidden-projects",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (normalizePath(id) !== registry) return;
      const excluded = hiddenFolders().map((folder) => `, "!./${folder}/**"`).join("");
      if (!excluded) return;
      return { code: code.replace(/"\.\/\*\/[^"]+"/g, (glob) => `[${glob}${excluded}]`), map: null };
    },
  };
}

/**
 * Preloads the Latin files of the two typefaces, so text is set in its final fonts from the first
 * paint. Fontsource fingerprints file names, so they are read from the finished bundle.
 */
function preloadFonts(): Plugin {
  const wanted = [
    /geist-latin-wght-normal-[\w-]+\.woff2$/,
    /ibm-plex-mono-latin-400-normal-[\w-]+\.woff2$/,
    /ibm-plex-mono-latin-500-normal-[\w-]+\.woff2$/,
  ];

  return {
    name: "preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, context) {
        const files = Object.keys(context.bundle ?? {});
        return wanted.flatMap((pattern) => {
          const file = files.find((name) => pattern.test(name));
          return file
            ? [
                {
                  tag: "link",
                  attrs: { rel: "preload", href: `/${file}`, as: "font", type: "font/woff2", crossorigin: "" },
                  injectTo: "head-prepend" as const,
                },
              ]
            : [];
        });
      },
    },
  };
}

export default defineConfig({
  // Absolute base: /work/:slug URLs must resolve assets after a refresh.
  base: "/",
  plugins: [hiddenProjects(), react(), siteAssets(), preloadFonts()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    target: "es2022",
    // Screenshots stay real files, so they can be cached and lazy-loaded.
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        // Libraries change rarely, so returning visitors keep them cached.
        codeSplitting: {
          groups: [
            { name: "motion", test: /node_modules[\/](framer-motion|motion-dom|motion-utils)/ },
            { name: "react", test: /node_modules[\/](react|react-dom|react-router|scheduler)[\/]/ },
          ],
        },
      },
    },
  },
});
