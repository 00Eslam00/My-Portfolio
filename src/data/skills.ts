import type { LucideIcon } from "lucide-react";
import {
  AppWindow,
  Container,
  Database,
  Network,
  Server,
  ShieldCheck,
} from "lucide-react";

export interface SkillGroup {
  title: string;
  icon: LucideIcon;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "Backend development",
    icon: Server,
    skills: [
      "C#",
      "ASP.NET Core",
      ".NET",
      "REST APIs",
      "CQRS",
      "Entity Framework Core",
      "Clean Architecture",
      "SOLID Principles",
    ],
  },
  {
    title: "Databases and storage",
    icon: Database,
    skills: ["SQL Server", "MongoDB", "Redis", "Elasticsearch"],
  },
  {
    title: "Real-time and architecture",
    icon: Network,
    skills: [
      "SignalR",
      "RabbitMQ",
      "Kafka",
      "Microservices",
      "Multi-Tenant Architecture",
      "System Design",
    ],
  },
  {
    title: "Security and testing",
    icon: ShieldCheck,
    skills: [
      "JWT",
      "OAuth2",
      "ASP.NET Identity",
      "Unit and integration testing",
      "Test-driven development",
    ],
  },
  {
    title: "DevOps and tools",
    icon: Container,
    skills: ["Docker", "Kubernetes", "Git", "GitHub Actions", "CI/CD", "Azure"],
  },
  {
    title: "Frontend",
    icon: AppWindow,
    skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS"],
  },
];
