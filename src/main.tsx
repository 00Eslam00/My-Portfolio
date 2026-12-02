// Global styles come first: index.css declares the cascade layer order.
import "./index.css";
import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

/**
 * Waits briefly for the two typefaces, so the headline animates in its final font instead of
 * re-flowing mid-animation. Never waits longer than FONT_WAIT: slow networks still get the page.
 */
const FONT_WAIT = 900;
const fontsReady = Promise.all(
  ['600 1em "Geist Variable"', '400 1em "IBM Plex Mono"', '500 1em "IBM Plex Mono"'].map((font) =>
    document.fonts.load(font),
  ),
);
const waitForFonts = Promise.race([
  fontsReady,
  new Promise((resolve) => window.setTimeout(resolve, FONT_WAIT)),
]).catch(() => undefined);

await waitForFonts;

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
