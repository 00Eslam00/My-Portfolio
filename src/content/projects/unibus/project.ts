import type { Project } from "@/types/project";

import cover from "./media/cover.webp";
import overview from "./media/01-manager-overview.webp";
import tenantUsers from "./media/02-tenant-users.webp";
import mobileSignIn from "./media/03-mobile-sign-in.webp";

const project: Project = {
  slug: "unibus",
  title: "UniBus",
  category: "Full Stack",
  summary:
    "University bus transportation where every university is an isolated tenant with its own fleet, lines and riders.",
  description:
    "A multi-tenant transportation system on .NET 9 and Clean Architecture. Managers set up universities, admins run the fleet, drivers run trips, and passengers book seats.",
  year: "2026",
  role: "Backend architecture and development",
  status: "In progress",
  featured: true,
  order: 4,

  technologies: [
    "ASP.NET Core",
    "SQL Server",
    "Clean Architecture",
    "CQRS",
    "Multi-Tenant Architecture",
    "Angular",
    "C#",
    ".NET 9",
    "REST APIs",
    "Entity Framework Core",
    "ASP.NET Identity",
    "JWT",
    "SOLID Principles",
    "Git",
  ],

  coverImage: cover,
  coverAlt: "UniBus sign-in screen with the headline: Run the campus bus network",
  gallery: [
    {
      src: overview,
      alt: "UniBus manager overview with entry points for tenants, admins and users",
      caption: "Manager overview",
    },
    {
      src: tenantUsers,
      alt: "UniBus tenant users screen, waiting for a tenant to be chosen",
      caption: "Users of one tenant",
    },
    {
      src: mobileSignIn,
      alt: "UniBus sign-in screen on a phone",
      caption: "Sign-in on mobile",
    },
  ],

  overview:
    "A tenant is a university. Each one owns its users, lines, stop points, buses, trips and bookings. Four roles share the system: a manager who creates tenants, admins who run one, drivers, and passengers who are either students or staff.",
  challenge:
    "Many universities share one database, so a single forgotten filter would leak another tenant's data. Seats are also limited and popular, so two passengers must not be able to book the last one at the same moment.",
  solution:
    "Tenancy is enforced below the features. A middleware resolves the tenant from the token and checks that the user still belongs to it, a global query filter scopes reads, and composite keys carry the tenant id. Seat counts are guarded by a row version, so concurrent bookings cannot both win.",

  features: [
    {
      title: "Role-aware API",
      detail: "Manager, admin, driver and passenger each get their own operations.",
    },
    { title: "Fleet and network", detail: "Buses, lines and ordered stop points per university." },
    { title: "Trips", detail: "Drivers start a trip and mark each stop as passed or missed." },
    { title: "Seat booking", detail: "Bookings are created and confirmed per trip and stop." },
    {
      title: "Hashed refresh tokens",
      detail: "Only a SHA-256 hash is stored, and each token works once.",
    },
    {
      title: "Angular workspace",
      detail: "Separate areas for managers, admins, drivers and passengers.",
    },
  ],

  architecture: [
    {
      title: "Fail closed",
      detail: "Without a resolved tenant, the global filter matches no tenant data.",
    },
    {
      title: "CQRS without a mediator",
      detail: "Command and query handlers are discovered and registered by scanning.",
    },
    {
      title: "Result over exceptions",
      detail: "Expected failures are typed values that map to HTTP status codes.",
    },
    {
      title: "Rules in the database",
      detail:
        "Unique constraints back one bus per driver and one event per trip stop, so they survive races.",
    },
  ],

  diagram: {
    caption: "Live location over SignalR is planned, shown dashed.",
    nodes: [
      { id: "spa", label: "Angular app", kind: "client", col: 0, row: 1 },
      { id: "api", label: "Web API", kind: "service", col: 1, row: 1, note: "Controllers" },
      { id: "tenant", label: "Tenant scope", kind: "service", col: 2, row: 0, note: "Middleware" },
      { id: "app", label: "Application", kind: "service", col: 2, row: 1, note: "CQRS handlers" },
      { id: "hub", label: "Live location", kind: "external", col: 2, row: 2, note: "Planned" },
      { id: "domain", label: "Domain", kind: "service", col: 3, row: 0.5 },
      { id: "infra", label: "Infrastructure", kind: "service", col: 3, row: 1.5, note: "EF Core" },
      { id: "sql", label: "SQL Server", kind: "store", col: 4, row: 1.5 },
    ],
    edges: [
      { from: "spa", to: "api" },
      { from: "api", to: "tenant" },
      { from: "api", to: "app" },
      { from: "api", to: "hub", dashed: true },
      { from: "app", to: "domain" },
      { from: "app", to: "infra" },
      { from: "infra", to: "sql" },
    ],
  },

  outcomes: [
    "Working: authentication, tenants, buses, lines, stops, starting trips and booking seats.",
    "Planned: live location and notifications over SignalR.",
  ],
};

export default project;
