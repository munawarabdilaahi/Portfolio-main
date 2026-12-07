import React from 'react';
import {
  SiLaravel,
  SiPhp,
  SiReact,
  SiTypescript,
  SiMysql,
  SiJavascript,
  SiTailwindcss,
  SiRedux,
  SiGit,
  SiGithub,
  SiDocker,
  SiPostman,
  SiVite,
  SiVercel,
  SiNodedotjs,
  SiExpress,
  SiVuedotjs,
  SiNextdotjs,
  SiCplusplus,
  SiOpenjdk,
  SiComposer,
  SiCloudflare
} from 'react-icons/si';
import { Terminal, Database, Server, Layout, Wrench, Shield, Code2, Layers } from 'lucide-react';

export interface TechItem {
  name: string;
  iconName: string;
  color?: string;
  description?: string;
}

export interface SkillDetail {
  name: string;
  scope: string;
  patterns: string;
}

export interface SkillCategory {
  title: string;
  description: string;
  iconName: string;
  skills: SkillDetail[];
}

// Priority order: 1. Laravel, 2. PHP, 3. React, 4. TypeScript, 5. MySQL, 6. JavaScript, 7. Tailwind CSS
export const primaryTechnologies = [
  { name: "Laravel", icon: SiLaravel, color: "#FF2D20", role: "Backend Framework" },
  { name: "PHP", icon: SiPhp, color: "#777BB4", role: "Backend Language" },
  { name: "React", icon: SiReact, color: "#61DAFB", role: "Frontend UI Library" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6", role: "Type-Safe JavaScript" },
  { name: "MySQL", icon: SiMysql, color: "#4479A1", role: "Relational Database" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E", role: "Core Web Language" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4", role: "Modern CSS System" },
];

export const skillCategories: SkillCategory[] = [
  {
    title: "Backend Engineering & APIs",
    description: "Building robust, scalable server-side systems with PHP & Laravel.",
    iconName: "Server",
    skills: [
      {
        name: "Laravel & PHP",
        scope: "MVC Architecture, Service Providers, Eloquent ORM, Routing",
        patterns: "Developing substantial production-grade applications with clean controllers and service patterns"
      },
      {
        name: "REST API Development",
        scope: "API Resources, JSON responses, status codes, endpoint design",
        patterns: "Building structured, versioned REST endpoints consumed by client applications"
      },
      {
        name: "Authentication & Authorization",
        scope: "Sanctum/Breeze, Role-based access control, Policies & Gates",
        patterns: "Secure session management, bearer tokens, and granular permission enforcement"
      },
      {
        name: "Middleware & Request Validation",
        scope: "Form Requests, custom validation rules, request filtering",
        patterns: "Defensive input sanitation, rate limiting, and structured validation error responses"
      }
    ]
  },
  {
    title: "Database Architecture",
    description: "Relational database modeling, query optimization, and structured SQL.",
    iconName: "Database",
    skills: [
      {
        name: "MySQL & SQL",
        scope: "Relational schemas, indexing, primary & foreign keys",
        patterns: "Normalized relational schemas with strict data integrity constraints"
      },
      {
        name: "Tables & Relationships",
        scope: "One-to-Many, Many-to-Many, Pivot tables, Eloquent relations",
        patterns: "Entity relationship design, eager loading to prevent N+1 query bottlenecks"
      },
      {
        name: "Queries & Joins",
        scope: "Complex SELECT queries, INNER/LEFT joins, aggregation, grouping",
        patterns: "Optimized database querying and structured data aggregation"
      }
    ]
  },
  {
    title: "Frontend Engineering",
    description: "Creating accessible, reactive, and responsive component architectures.",
    iconName: "Layout",
    skills: [
      {
        name: "React.js (v18+) & TypeScript",
        scope: "Custom hooks, component hierarchy, strict typing, code splitting",
        patterns: "Scalable client applications with zero-error type safety and modular components"
      },
      {
        name: "State Management & Routing",
        scope: "Context API, Redux Toolkit, React Router v6",
        patterns: "Deterministic global state flows, protected routes, and persistent client stores"
      },
      {
        name: "Tailwind CSS & Semantic HTML",
        scope: "Design tokens, responsive layouts, dark mode, WCAG accessibility",
        patterns: "Mobile-first styling with accessible landmarks, keyboard navigation, and contrast compliance"
      }
    ]
  },
  {
    title: "Development Tools & Workflow",
    description: "Modern developer workflow tools for building, testing, and deployment.",
    iconName: "Wrench",
    skills: [
      {
        name: "Git & Version Control",
        scope: "Branching workflows, semantic commits, GitHub collaboration",
        patterns: "Structured version control, pull requests, and multi-branch maintenance"
      },
      {
        name: "Package Managers & Tooling",
        scope: "Composer, npm, Bun, Vite (SWC)",
        patterns: "Modern dependency synchronization, fast build bundling, and environment scripts"
      },
      {
        name: "API Testing & Containers",
        scope: "Postman, Docker, Terminal / Command Line",
        patterns: "Automated API request testing, containerized local environments, and CLI workflows"
      },
      {
        name: "Cloud & Deployment",
        scope: "Vercel, Cloudflare, Production builds",
        patterns: "Automated edge deployments, DNS routing, and CDN asset delivery"
      }
    ]
  }
];

export const additionalTechnologies = [
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Express.js", icon: SiExpress, color: "#E2E8F0" },
  { name: "Next.js", icon: SiNextdotjs, color: "#E2E8F0" },
  { name: "Vue.js", icon: SiVuedotjs, color: "#4FC08D" },
  { name: "Java", icon: SiOpenjdk, color: "#ED8B00" },
  { name: "C++", icon: SiCplusplus, color: "#00599C" },
];
