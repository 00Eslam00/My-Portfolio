/// <reference types="vite/client" />

declare module "virtual:site-assets" {
  /** True when public/files/resume.pdf exists. */
  export const hasResume: boolean;
}

declare module "*.css";
declare module "@fontsource-variable/geist";
