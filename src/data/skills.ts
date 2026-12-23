/** Logos from Devicon (MIT). Skills without one show their tile instead. */
import csharp from "devicon/icons/csharp/csharp-original.svg?url";
import cplusplus from "devicon/icons/cplusplus/cplusplus-original.svg?url";
import python from "devicon/icons/python/python-original.svg?url";
import java from "devicon/icons/java/java-original.svg?url";
import typescript from "devicon/icons/typescript/typescript-original.svg?url";
import javascript from "devicon/icons/javascript/javascript-original.svg?url";
import dotnetcore from "devicon/icons/dotnetcore/dotnetcore-original.svg?url";
import dotnet from "devicon/icons/dot-net/dot-net-original.svg?url";
import entityframeworkcore from "devicon/icons/entityframeworkcore/entityframeworkcore-original.svg?url";
import jwt from "devicon/icons/jwt/jwt-original.svg?url";
import oauth from "devicon/icons/oauth/oauth-original.svg?url";
import nodejs from "devicon/icons/nodejs/nodejs-original.svg?url";
import microsoftsqlserver from "devicon/icons/microsoftsqlserver/microsoftsqlserver-original.svg?url";
import mongodb from "devicon/icons/mongodb/mongodb-original.svg?url";
import redis from "devicon/icons/redis/redis-original.svg?url";
import elasticsearch from "devicon/icons/elasticsearch/elasticsearch-original.svg?url";
import rabbitmq from "devicon/icons/rabbitmq/rabbitmq-original.svg?url";
import apachekafka from "devicon/icons/apachekafka/apachekafka-original.svg?url";
import docker from "devicon/icons/docker/docker-original.svg?url";
import kubernetes from "devicon/icons/kubernetes/kubernetes-original.svg?url";
import githubactions from "devicon/icons/githubactions/githubactions-original.svg?url";
import git from "devicon/icons/git/git-original.svg?url";
import azure from "devicon/icons/azure/azure-original.svg?url";
import postman from "devicon/icons/postman/postman-original.svg?url";
import react from "devicon/icons/react/react-original.svg?url";
import html5 from "devicon/icons/html5/html5-original.svg?url";
import css3 from "devicon/icons/css3/css3-original.svg?url";

/**
 * The stack as a periodic table. Sourced from the TECHNICAL SKILLS section of the résumé in
 * public/files/resume.pdf. Tiles are numbered in the order they appear here.
 */

export const SKILL_FAMILIES = [
  { id: "languages", label: "Languages" },
  { id: "backend", label: "Backend" },
  { id: "databases", label: "Databases" },
  { id: "architecture", label: "Architecture & messaging" },
  { id: "devops", label: "DevOps & tools" },
  { id: "frontend", label: "Frontend" },
  { id: "core", label: "Core practices" },
] as const;

export type SkillFamily = (typeof SKILL_FAMILIES)[number]["id"];

export interface SkillElement {
  /** One to three characters, shown large on the tile. */
  symbol: string;
  name: string;
  family: SkillFamily;
  /** URL of the technology's logo, shown in the detail panel. */
  logo?: string;
  /** Other spellings used in project and experience data, for the "Used in" list. */
  aliases?: string[];
}

export const elements: SkillElement[] = [
  { symbol: "C#", name: "C#", family: "languages", logo: csharp },
  { symbol: "C++", name: "C++", family: "languages", logo: cplusplus },
  { symbol: "Py", name: "Python", family: "languages", logo: python },
  { symbol: "Jv", name: "Java", family: "languages", logo: java },
  { symbol: "Ts", name: "TypeScript", family: "languages", logo: typescript },
  { symbol: "Js", name: "JavaScript", family: "languages", logo: javascript },

  { symbol: "As", name: "ASP.NET Core", family: "backend", logo: dotnetcore },
  { symbol: "Nt", name: ".NET", family: "backend", logo: dotnet, aliases: [".NET 8", ".NET 9"] },
  { symbol: "Ef", name: "Entity Framework Core", family: "backend", logo: entityframeworkcore, aliases: ["EF Core"] },
  { symbol: "Ra", name: "REST APIs", family: "backend", aliases: ["REST API"] },
  { symbol: "Sr", name: "SignalR", family: "backend" },
  { symbol: "Md", name: "MediatR", family: "backend" },
  { symbol: "Jw", name: "JWT", family: "backend", logo: jwt },
  { symbol: "Oa", name: "OAuth2", family: "backend", logo: oauth },
  { symbol: "Id", name: "ASP.NET Identity", family: "backend" },
  { symbol: "No", name: "Node.js", family: "backend", logo: nodejs },

  { symbol: "Sq", name: "SQL Server", family: "databases", logo: microsoftsqlserver },
  { symbol: "Mg", name: "MongoDB", family: "databases", logo: mongodb },
  { symbol: "Rd", name: "Redis", family: "databases", logo: redis },
  { symbol: "Es", name: "Elasticsearch", family: "databases", logo: elasticsearch },

  { symbol: "Ms", name: "Microservices", family: "architecture" },
  { symbol: "Cq", name: "CQRS", family: "architecture" },
  { symbol: "Ca", name: "Clean Architecture", family: "architecture" },
  { symbol: "Dd", name: "Domain-Driven Design", family: "architecture", aliases: ["DDD"] },
  { symbol: "Rq", name: "RabbitMQ", family: "architecture", logo: rabbitmq },
  { symbol: "Kf", name: "Kafka", family: "architecture", logo: apachekafka },

  { symbol: "Dk", name: "Docker", family: "devops", logo: docker, aliases: ["Docker Compose"] },
  { symbol: "K8", name: "Kubernetes", family: "devops", logo: kubernetes },
  { symbol: "Ga", name: "GitHub Actions", family: "devops", logo: githubactions, aliases: ["CI/CD"] },
  { symbol: "Gt", name: "Git", family: "devops", logo: git },
  { symbol: "Az", name: "Azure", family: "devops", logo: azure },
  { symbol: "Pm", name: "Postman", family: "devops", logo: postman },

  { symbol: "Re", name: "React", family: "frontend", logo: react },
  { symbol: "Ht", name: "HTML", family: "frontend", logo: html5 },
  { symbol: "Cs", name: "CSS", family: "frontend", logo: css3 },

  { symbol: "So", name: "SOLID", family: "core", aliases: ["SOLID Principles"] },
  { symbol: "Dp", name: "Design Patterns", family: "core" },
  { symbol: "Td", name: "Test-Driven Development", family: "core", aliases: ["TDD"] },
  { symbol: "Ut", name: "Unit & integration testing", family: "core" },
  { symbol: "Sd", name: "System Design", family: "core" },
];

export const familyLabel = (id: SkillFamily) =>
  SKILL_FAMILIES.find((family) => family.id === id)?.label ?? id;
