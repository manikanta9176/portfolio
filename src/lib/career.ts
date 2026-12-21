import { featured, projects } from "./profile";

export const portrait = "/art/manikanta.webp";

export const professionalSummary =
  "I build web applications with React, Next.js and TypeScript, from the interface and API to the deployment. My work spans CMS-backed products, developer tools and infrastructure dashboards.";

export const skills = [
  { area: "Frontend", tools: ["React", "Next.js", "TypeScript", "Vite"] },
  { area: "APIs and data", tools: ["GraphQL", "Spring Boot", "MongoDB", "Supabase"] },
  { area: "Content platforms", tools: ["Payload CMS", "Strapi", "Hasura"] },
  { area: "Deployment", tools: ["Docker", "Buildpacks", "Railpack", "Vercel"] },
];

export const selectedWork = [
  {
    ...featured[1],
    category: "Infrastructure dashboard",
    copy: "Explore service dependencies, review releases and search runtime logs from one workspace. The demo runs on sample infrastructure.",
  },
  {
    ...featured[0],
    category: "Multiplayer web app",
    copy: "A library of board and arcade games with local play, computer opponents, and peer-to-peer multiplayer using room codes.",
  },
];

export const developerTools = projects.slice(0, 2);
