import type { Project } from "@/types/project";

import cover from "./media/cover.webp";
import dashboard from "./media/01-dashboard.webp";
import newOrder from "./media/02-new-order.webp";
import orderLive from "./media/03-order-live.webp";
import orderFailed from "./media/04-order-failed.webp";
import orders from "./media/05-orders.webp";
import inventory from "./media/06-inventory.webp";
import access from "./media/07-access.webp";
import mobileOrder from "./media/08-mobile-order.webp";

const project: Project = {
  slug: "order-management",
  title: "Distributed Order Management",
  category: "Architecture",
  summary:
    "Event-driven microservices that carry an order from placement to delivery, undo it safely when a step fails, and let customers watch it happen live.",
  description:
    "Seven ASP.NET Core services behind a YARP gateway, with RabbitMQ running the order workflow, Kafka streaming what happened, and a React console for customers, support and admins. Built test-first, traced end to end, and verified by system, chaos and load tests, with every significant decision recorded as an ADR.",
  year: "2026",
  role: "Architecture and full-stack implementation",
  featured: true,
  order: 1,

  technologies: [
    "ASP.NET Core",
    "RabbitMQ",
    "Kafka",
    "SQL Server",
    "Redis",
    "SignalR",
    "React",
    "TypeScript",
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
    "OpenTelemetry",
    "Prometheus",
    "Grafana",
    "Polly",
    "Docker",
    "GitHub Actions",
    "CI/CD",
    "Git",
    "Test-driven development",
    "Unit and integration testing",
    "k6",
  ],

  coverImage: cover,
  coverAlt:
    "OMS Console order page: an order marked Shipped, its progress, items, and the courier moving across a map of Cairo",
  gallery: [
    {
      src: dashboard,
      alt: "OMS Console overview in the dark theme, with order totals, a chart of orders placed, statuses and recent orders",
      caption: "Overview, dark theme",
    },
    {
      src: newOrder,
      alt: "Placing a new order: choosing products and quantities from the catalog, with a running total",
      caption: "Placing an order",
    },
    {
      src: orderLive,
      alt: "An order page updating live while stock is reserved and payment is authorized",
      caption: "An order updating live",
    },
    {
      src: orderFailed,
      alt: "A failed order explaining that the product was out of stock for the quantity requested",
      caption: "A failure explained: not enough stock",
    },
    {
      src: orders,
      alt: "The orders list, with each order's status and total",
      caption: "Orders",
    },
    {
      src: inventory,
      alt: "Inventory screen listing products with available, reserved and on-hand stock, and restock actions",
      caption: "Inventory and restocking",
    },
    {
      src: access,
      alt: "Access and roles screen for granting a user the support or admin role",
      caption: "Access and roles",
    },
    {
      src: mobileOrder,
      alt: "A delivered order on a phone, with its progress and items",
      caption: "Order page on mobile",
    },
  ],

  overview:
    "Placing an order starts a saga in the Ordering service. It asks Inventory to reserve stock, Payment to authorize, and Shipping to create a shipment, then follows the parcel until it is delivered. Customers follow every step live in the OMS Console, a React app that also gives support staff order lookup and admins the catalog, stock and roles. Everything goes through one YARP gateway, and each service keeps its own SQL Server database.",
  challenge:
    "An order touches four services that can each be slow, down or run twice. The system has to avoid overselling stock, charging for an order that will never ship, or losing a message between a database commit and a broker publish. It also has to keep taking orders when a broker or a service fails, and show the people involved what is happening.",
  solution:
    "An orchestrated saga drives the workflow with commands and replies, and runs compensations when a step fails or times out. A transactional outbox publishes every message, an inbox makes handling idempotent, and failures move through retry tiers into a dead-letter queue that an operator tool can replay. Facts stream to Kafka keyed by order id, so each order's events stay in sequence; a Tracking service projects them and pushes changes over SignalR. OpenTelemetry carries one trace per order across HTTP, RabbitMQ and Kafka.",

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
      detail: "Handler, replies and inbox record commit in a single transaction.",
    },
    {
      title: "Live order tracking",
      detail:
        "A snapshot on connect, then status changes and courier positions on a map, applied by event time so late or repeated updates are harmless.",
    },
    {
      title: "One console, three roles",
      detail:
        "Customers order and track, support looks up any order, admins manage products, stock and roles. The server enforces every rule.",
    },
    {
      title: "Resilient payments",
      detail:
        "Retry, circuit breaker and timeout around the card processor. Authorization is idempotent per order, so retries never charge twice.",
    },
    {
      title: "Token rotation",
      detail:
        "RS256 access tokens verified through JWKS. Reusing a refresh token revokes the whole session.",
    },
    {
      title: "Dead-letter replay",
      detail:
        "An operator CLI lists and replays dead letters from RabbitMQ and Kafka, without loops or double effects.",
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
        "Ordering and Inventory use full Clean Architecture with CQRS. Catalog is vertical slices with a hybrid in-process and Redis cache.",
    },
    {
      title: "One trace per order",
      detail:
        "The outbox stores the trace context, so a single trace follows an order through every service and broker. Metrics go to Prometheus and Grafana, logs to Seq.",
    },
    {
      title: "Broker outages degrade, not fail",
      detail:
        "Chaos tests showed readiness turning a RabbitMQ outage into an API outage. Broker checks now report Degraded, and the outbox keeps accepting orders.",
    },
    {
      title: "Hardened images, one way to run",
      detail:
        "Chiseled, non-root images run the whole system in Docker Compose. Kubernetes was tried, then removed: Compose covered every need at a fraction of the upkeep.",
    },
    {
      title: "Verified on every delivery",
      detail:
        "The pipeline publishes signed images with an SBOM, scans them with Trivy, then runs system, chaos and smoke tests against exactly those images.",
    },
  ],

  diagram: {
    caption:
      "Solid lines are synchronous requests. Dashed lines are messages, event streams and live pushes.",
    nodes: [
      { id: "console", label: "OMS Console", kind: "client", col: 0, row: 1.5 },
      { id: "gateway", label: "Gateway", kind: "service", col: 1, row: 1.5, note: "YARP" },
      { id: "identity", label: "Identity", kind: "service", col: 2, row: 0, note: "JWT" },
      { id: "catalog", label: "Catalog", kind: "service", col: 2, row: 1, note: "Redis cache" },
      { id: "ordering", label: "Ordering", kind: "service", col: 2, row: 2, note: "Saga" },
      { id: "rabbit", label: "RabbitMQ", kind: "queue", col: 3, row: 1.5, note: "Commands" },
      { id: "kafka", label: "Kafka", kind: "queue", col: 3, row: 3, note: "Streams" },
      { id: "inventory", label: "Inventory", kind: "service", col: 4, row: 0.5 },
      { id: "payment", label: "Payment", kind: "service", col: 4, row: 1.5, note: "Polly" },
      { id: "shipping", label: "Shipping", kind: "service", col: 4, row: 2.5 },
      { id: "tracking", label: "Tracking", kind: "service", col: 1, row: 3, note: "SignalR" },
    ],
    edges: [
      { from: "console", to: "gateway" },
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
      { from: "tracking", to: "console", dashed: true },
    ],
  },

  outcomes: [
    "Complete across all ten planned phases, from the ordering core to hardening.",
    "Five chaos experiments, from killed services to broker outages, end with no order lost, stuck or duplicated.",
    "In a two-minute local load test on Docker Desktop: 6,167 requests with no failures, p95 of 42 ms to place an order and 2.0 s from placement to shipped.",
    "Twenty architecture decision records, a C4 architecture document and an on-call runbook with a section for every alert.",
  ],
  links: { github: "https://github.com/00Eslam00/OrderManagement" },
};

export default project;
