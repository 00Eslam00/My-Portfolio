import { useMatch } from "react-router";
import { About } from "@/components/about/About";
import { Certificates } from "@/components/certificates/Certificates";
import { ScrollProgress } from "@/components/common/ScrollProgress";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProjectWindow } from "@/components/projects/ProjectWindow";
import { SelectedWork } from "@/components/projects/SelectedWork";
import { Skills } from "@/components/skills/Skills";
import { findProject } from "@/content/projects";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { NotFound } from "./NotFound";

/** A constant element: opening a project does not re-render the page behind it. */
const page = (
  <>
    <a className="skip-link" href="#main">
      Skip to content
    </a>
    <ScrollProgress />
    <Navbar />
    <main id="main" tabIndex={-1}>
      <Hero />
      <About />
      <SelectedWork />
      <Skills />
      <Experience />
      <Certificates />
      <Contact />
    </main>
    <Footer />
  </>
);

export function Home() {
  const match = useMatch("/work/:slug");
  const project = findProject(match?.params.slug);
  const missing = match !== null && !project;
  useDocumentMeta(missing ? "Page not found" : project?.title, project?.summary);

  if (missing) return <NotFound />;

  return (
    <>
      {/* ProjectWindow makes this inert while a project is open. */}
      <div id="page">{page}</div>
      <ProjectWindow project={project} />
    </>
  );
}
