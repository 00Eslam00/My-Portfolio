export interface TimelineEntry {
  position: string;
  organization: string;
  start: string;
  end: string;
  location?: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
}

/** Sourced from the résumé in public/files/resume.pdf. Newest first. */
export const experience: TimelineEntry[] = [
  {
    position: "Teaching Assistant",
    organization: "Zewail City of Science and Technology",
    start: "Sep 2025",
    end: "Aug 2026",
    location: "Giza, Egypt",
    description: "Reviewed student work and automated the grading around it.",
    responsibilities: [
      "Reviewed and debugged more than 100 student code submissions in C++ and Python.",
      "Automated grading scripts, reducing manual effort by 70%.",
    ],
    technologies: ["C++", "Python"],
  },
  {
    position: "Backend Software Engineer",
    organization: "Mr. Road",
    start: "Jul 2024",
    end: "Mar 2025",
    location: "Remote",
    description:
      "Built the APIs, authentication, real-time features and routing behind the platform.",
    responsibilities: [
      "Built RESTful Web APIs with ASP.NET Core and a layered architecture, cutting testing time by 50 to 60% and catching almost 95% of malformed requests.",
      "Implemented JWT and OAuth2 authentication and SignalR real-time features across the platform.",
      "Built an admin panel in ASP.NET Core MVC and an optimized Dijkstra and Haversine shortest-path algorithm for geographic routing.",
      "Ran Agile workflows in Jira and CI/CD with GitHub Actions.",
    ],
    technologies: ["ASP.NET Core", "SignalR", "JWT", "OAuth2", "GitHub Actions"],
  },
  {
    position: "ASP.NET Backend Development Intern",
    organization: "Information Technology Institute (ITI)",
    start: "Jul 2023",
    end: "Aug 2023",
    location: "Remote",
    description: "Built and deployed an e-commerce platform.",
    responsibilities: [
      "Built a feature-rich e-commerce platform with user role management.",
      "Deployed it on Microsoft Azure.",
    ],
    technologies: ["ASP.NET Core", "Azure"],
  },
];

export const education = {
  institution: "Cairo University",
  degree: "Bachelor in Computer Science",
  start: "Sep 2021",
  end: "Jul 2025",
  location: "Giza, Egypt",
  detail: "GPA 3.71 / 4.0",
  /** Shown as a link when a project with this slug exists. */
  project: { label: "Graduation project: Articlash, graded A+", slug: "articlash" },
};

export const recognition = [
  "Mr. Road Employee of the Month, July 2024 and October 2024",
  "ECPC participant, with more than 1,000 competitive programming problems solved in C++",
  "Freelance competitive-programming coach to more than 50 university students",
];
