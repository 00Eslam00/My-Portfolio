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
  /** The hero headline, one entry per line. The last line is set in the accent colour. */
  headline: ["Backend", "systems", "that hold."],
  introduction:
    "I build REST APIs, real-time features and event-driven microservices in C# and ASP.NET Core, and the React screens on top of them.",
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
