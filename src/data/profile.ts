import { hasResume } from "virtual:site-assets";

/** Replace src/assets/portrait.* to change the photo; remove it and the layout adapts. */
const portraits = import.meta.glob<string>("../assets/portrait.{webp,avif,jpg,jpeg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});

export const profile = {
  name: "Eslam Amin Mostafa",
  label: "Software Engineer · Backend & Full-Stack",
  headline: ["Building Reliable Systems.", "Creating Meaningful Software."],
  introduction:
    "I'm a software engineer focused on building scalable backend systems, thoughtful APIs, and modern software solutions. I enjoy solving complex engineering problems and transforming ideas into reliable products.",
  location: "Giza, Egypt",
  email: "eslamaminmostafa0@gmail.com",
  github: "https://github.com/00Eslam00",
  linkedin: "https://www.linkedin.com/in/eslam-amin-mostafa/",
  portrait: Object.values(portraits)[0],
  /** undefined when public/files/resume.pdf is missing, so no broken link is rendered. */
  resume: hasResume ? "/files/resume.pdf" : undefined,
};

export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Selected Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
] as const;
