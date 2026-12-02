import type { Project } from "@/types/project";

const project: Project = {
  slug: "order-management",
  title: "Distributed Order Management",
  category: "Architecture",
  summary:
    "Event-driven microservices that carry an order from placement to delivery, and undo it safely when a step fails.",
  description:
    "A microservices system on ASP.NET Core where RabbitMQ runs the order workflow, Kafka streams what happened, and every service owns its data. Built test-first, with each significant decision written down as an ADR.",
  year: "2026",
  role: "Architecture and backend implementation",
  featured: true,
  order: 1,
  illustration: "saga",

  technologies: [
    "ASP.NET Core",
    "RabbitMQ",
    "Kafka",
    "SQL Server",
    "Redis",
    "SignalR",
    "C#",
    ".NET 9",
    "REST APIs",
    "Entity Framework Core",
    "CQRS",
    "Clean Architecture",
    "SOLID Principles",
    "Microservices",
    "System Design",
    "MediatR",
    "YARP",
    "JWT",
    "ASP.NET Identity",
    "Docker",
    "Kubernetes",
    "GitHub Actions",
    "CI/CD",
    "Git",
    "Test-driven development",
    "Unit and integration testing",
  ],

  overview:
    "Placing an order starts a saga in the Ordering service. It asks Inventory to reserve stock, Payment to authorize, and Shipping to create a shipment, then follows the parcel until it is delivered while the customer watches it live. Clients reach everything through one YARP gateway, and each service keeps its own SQL Server schema.",
  challenge:
    "An order touches four services that can each be slow, down or run twice. The system has to avoid overselling stock, charging for an order that will never ship, or losing a message between a database commit and a broker publish.",
  solution:
    "An orchestrated saga drives the workflow with commands and replies, and runs compensations when a step fails or times out. A transactional outbox publishes every message, an inbox makes handling idempotent, and failures move through retry tiers into a dead-letter queue. Facts are streamed to Kafka keyed by order id, so each order's events stay in sequence and can be replayed.",

  features: [
    {
      title: "Saga with compensation",
      detail:
        "Reserve, authorize, ship, fulfil. A failure or timeout releases stock and refunds payment.",
    },
    {
      title: "Stock that never oversells",
      detail:
        "Optimistic concurrency with retries. A test fires 50 parallel reservations at 10 units and expects exactly 10 to succeed.",
    },
    {
      title: "Exactly-once effects",
      detail:
        "Handler, replies and inbox record commit in a single transaction.",
    },
    {
      title: "Idempotent order API",
      detail: "An Idempotency-Key header makes a repeated POST safe to send.",
    },
    {
      title: "Live order tracking",
      detail:
        "A SignalR hub sends a snapshot on connect, then pushes status changes and courier positions for that order.",
    },
    {
      title: "Courier simulation",
      detail:
        "Shipping moves each parcel along its route and streams its position to Kafka.",
    },
    {
      title: "Token rotation",
      detail:
        "RS256 access tokens verified through JWKS. Reusing a refresh token revokes the whole session.",
    },
  ],

  architecture: [
    {
      title: "Two brokers, two jobs",
      detail:
        "RabbitMQ carries workflow commands, where acknowledgement and dead-lettering matter. Kafka carries ordered, replayable facts.",
    },
    {
      title: "Structure sized to the service",
      detail:
        "Ordering and Inventory use full Clean Architecture. Catalog is vertical slices with a hybrid in-process and Redis cache.",
    },
    {
      title: "Enforced boundaries",
      detail:
        "Architecture tests fail the build when a layer breaks the dependency rule.",
    },
    {
      title: "Tracking that scales out",
      detail:
        "Tracking projects the Kafka streams and pushes to per-order groups. A Redis backplane carries updates between instances.",
    },
    {
      title: "Containerized services",
      detail: "Packaged with Docker and orchestrated with Kubernetes.",
    },
    {
      title: "Errors as results",
      detail:
        "Expected failures return typed results and RFC 9457 problem details. Exceptions are kept for bugs.",
    },
  ],

  diagram: {
    caption:
      "Solid lines are synchronous requests. Dashed lines are messages and event streams.",
    nodes: [
      { id: "client", label: "Client", kind: "client", col: 0, row: 1.5 },
      {
        id: "gateway",
        label: "Gateway",
        kind: "service",
        col: 1,
        row: 1.5,
        note: "YARP",
      },
      {
        id: "identity",
        label: "Identity",
        kind: "service",
        col: 2,
        row: 0,
        note: "JWT",
      },
      {
        id: "catalog",
        label: "Catalog",
        kind: "service",
        col: 2,
        row: 1,
        note: "Redis cache",
      },
      {
        id: "ordering",
        label: "Ordering",
        kind: "service",
        col: 2,
        row: 2,
        note: "Saga",
      },
      {
        id: "rabbit",
        label: "RabbitMQ",
        kind: "queue",
        col: 3,
        row: 1.5,
        note: "Commands",
      },
      {
        id: "kafka",
        label: "Kafka",
        kind: "queue",
        col: 3,
        row: 3,
        note: "Streams",
      },
      {
        id: "inventory",
        label: "Inventory",
        kind: "service",
        col: 4,
        row: 0.5,
      },
      { id: "payment", label: "Payment", kind: "service", col: 4, row: 1.5 },
      { id: "shipping", label: "Shipping", kind: "service", col: 4, row: 2.5 },
      {
        id: "tracking",
        label: "Tracking",
        kind: "service",
        col: 1,
        row: 3,
        note: "SignalR",
      },
    ],
    edges: [
      { from: "client", to: "gateway" },
      { from: "gateway", to: "identity" },
      { from: "gateway", to: "catalog" },
      { from: "gateway", to: "ordering" },
      { from: "ordering", to: "rabbit", dashed: true },
      { from: "rabbit", to: "inventory", dashed: true },
      { from: "rabbit", to: "payment", dashed: true },
      { from: "rabbit", to: "shipping", dashed: true },
      { from: "ordering", to: "kafka", dashed: true },
      { from: "kafka", to: "shipping", dashed: true },
      { from: "kafka", to: "tracking", dashed: true },
      { from: "tracking", to: "client", dashed: true },
    ],
  },

  outcomes: [
    "The order lifecycle works end to end, from placement to delivery, with cancellation and compensation.",
    "Customers follow an order live over SignalR, with a Redis backplane behind the hub.",
    "The services are containerized with Docker and run on Kubernetes.",
  ],
};

export default project;
