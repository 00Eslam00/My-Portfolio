import type { Project } from "@/types/project";

const project: Project = {
  slug: "articlash",
  title: "Articlash",
  category: "Backend",
  summary:
    "A social and competition platform for artists, with weekly contests judged by AI models and an Elo-style rating.",
  description:
    "The backend for a platform where artists share work, follow each other, chat, take courses and compete. My graduation project at Cairo University, graded A+.",
  year: "2024 to 2025",
  role: "Backend architecture and development",
  featured: true,
  order: 2,
  illustration: "ladder",

  technologies: [
    "ASP.NET Core",
    "SQL Server",
    "MongoDB",
    "Elasticsearch",
    "SignalR",
    "Hangfire",
    "C#",
    ".NET 8",
    "REST APIs",
    "Entity Framework Core",
    "ASP.NET Identity",
    "JWT",
    "Supabase Storage",
    "System Design",
    "Git",
  ],

  overview:
    "Artists post images and videos, comment, follow and message each other. Every week the platform runs a traditional and a digital art contest. The community votes for the theme, participants submit, and AI services validate and score each piece. Results feed a rating with eleven ranks.",
  challenge:
    "Contests have to open, close and score themselves on time with nobody watching. The same product also needs relational integrity for accounts and ratings, flexible documents for social content, full-text search, and messages that arrive instantly.",
  solution:
    "Each kind of data lives in the store that suits it. Hangfire jobs own the contest lifecycle: they schedule a contest, pick the top-voted idea as its theme, stop it, and recalculate every rating. SignalR hubs deliver chat and notifications, and scoring sits behind HTTP contracts so the models can change independently.",

  features: [
    {
      title: "Self-running contests",
      detail: "Scheduled, started, stopped and rated by background jobs.",
    },
    {
      title: "Two-stage AI judging",
      detail: "One service rejects ineligible work, a second grades eight weighted criteria.",
    },
    {
      title: "Elo-style rating",
      detail:
        "Expected score against every rival, and a K-factor that slows down as a rating grows.",
    },
    { title: "Real-time chat", detail: "Typing indicators, read receipts and live notifications." },
    {
      title: "Search everywhere",
      detail: "Elasticsearch indexes for users, posts, courses and course videos.",
    },
    {
      title: "Granular moderation",
      detail: "Report workflows and separate bans for chat, posting, interaction or contests.",
    },
  ],

  architecture: [
    {
      title: "Layered solution",
      detail: "Controller, service and repository layers across four projects.",
    },
    {
      title: "Relational where it counts",
      detail: "SQL Server holds identity, follows, contests, ratings, courses and jobs.",
    },
    {
      title: "Documents for social content",
      detail: "MongoDB holds posts, comments, chats, messages and notifications.",
    },
    {
      title: "Secure by default",
      detail:
        "Endpoints require a token unless marked otherwise. Revoked tokens are tracked and purged on a schedule.",
    },
  ],

  diagram: {
    caption: "Data is placed by shape. AI services are external and called over HTTP.",
    nodes: [
      { id: "web", label: "Web client", kind: "client", col: 0, row: 1.5 },
      { id: "api", label: "Articlash API", kind: "service", col: 1, row: 1, note: "ASP.NET Core" },
      { id: "hubs", label: "SignalR hubs", kind: "service", col: 1, row: 2, note: "Chat, alerts" },
      { id: "services", label: "Services", kind: "service", col: 2, row: 1.5, note: "Business logic" },
      { id: "jobs", label: "Hangfire", kind: "queue", col: 2, row: 3, note: "Contest jobs" },
      { id: "ai", label: "AI services", kind: "external", col: 2, row: 0, note: "Validate, score" },
      { id: "sql", label: "SQL Server", kind: "store", col: 3, row: 0 },
      { id: "mongo", label: "MongoDB", kind: "store", col: 3, row: 1 },
      { id: "elastic", label: "Elasticsearch", kind: "store", col: 3, row: 2 },
      { id: "files", label: "Supabase", kind: "store", col: 3, row: 3, note: "Media" },
    ],
    edges: [
      { from: "web", to: "api" },
      { from: "web", to: "hubs", dashed: true },
      { from: "api", to: "services" },
      { from: "hubs", to: "services" },
      { from: "jobs", to: "services", dashed: true },
      { from: "services", to: "ai" },
      { from: "services", to: "sql" },
      { from: "services", to: "mongo" },
      { from: "services", to: "elastic" },
      { from: "services", to: "files" },
    ],
  },

  outcomes: ["Graduation project at Cairo University, graded A+."],
  links: { github: "https://github.com/00Eslam00/Articlash" },
};

export default project;
