# Munawar Abdullahi Hussein — Full-Stack Developer Portfolio

A fast, accessible, and responsive personal portfolio showcasing modern full-stack web engineering across **React**, **TypeScript**, **PHP**, **Laravel**, and **MySQL**. Built with a performance-first mindset, clean architectural boundaries, zero TypeScript compile errors, and comprehensive WCAG accessibility support.

[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Private-slate.svg)](#license)

---

## Overview

- **Live URL**: [https://injo.so](https://injo.so)
- **Role**: Full-Stack Developer
- **Specialization**: React 18, TypeScript, PHP, Laravel, and MySQL
- **Location**: Mogadishu, Somalia (UTC+3) — Available for Global Remote and Relocation
- **Contact**: [munawarclaahi@gmail.com](mailto:munawarclaahi@gmail.com) | [+252 613697169](tel:+252613697169)

---

## Key Features

- **End-to-End Modern Architecture**: Modular component system using React 18 with route-level code splitting (`React.lazy` + `Suspense`) and an application-level `ErrorBoundary` for fault tolerance.
- **Full-Stack Competencies**: Clear documentation and presentation of core technologies:
  - **Frontend**: React 18, TypeScript, JavaScript (ES6+), Tailwind CSS, Context API, Redux Toolkit, React Router v6.
  - **Backend**: PHP, Laravel (MVC architecture, RESTful API endpoints, request validation, authentication & authorization).
  - **Database**: MySQL (relational modeling, entity relationships, query optimization, joins).
- **Asset Optimization**: High-efficiency WebP image pipeline reducing total asset payload from 7.45 MB to ~534 KB (>93% bandwidth savings).
- **SEO & Social Sharing Ready**: Dynamic per-route metadata injection (`PageMeta`), Schema.org JSON-LD (`Person`, `WebSite`, `WebPage` subtypes, `BreadcrumbList`), canonical URLs (`https://injo.so/`), Open Graph card (`/og-image.png`), Twitter Card support, and semantic HTML5.

---

## SEO & Rendering Architecture

- **Client-Side Rendering (Vite + React 18)**: The home route (`/`) is eagerly loaded to eliminate landing-page `Suspense` layout shift (CLS) and accelerate LCP, while secondary routes remain lazy-loaded with `React.lazy`.
- **Metadata & Canonicals (`PageMeta.tsx`)**: Dynamically synchronizes `<title>`, `<meta name="description">`, Open Graph/Twitter tags, `rel="canonical"`, and route-specific JSON-LD on navigation. Unknown routes (`*`) emit `noindex, nofollow` and strip canonical/OG URL tags to avoid soft-404 indexing conflicts.
- **Static Sitemap & Robots**: `public/sitemap.xml` and `public/robots.txt` are maintained statically for the 5 fixed canonical routes (`/`, `/about`, `/projects`, `/skills`, `/contact`), avoiding unnecessary build-time crawler plugins.
- **Prerendering Decision**: Because Googlebot executes JS and all 5 routes are indexed in Google Search Console, migrating to SSR/Next.js is unnecessary. If per-route social unfurling for non-JS scrapers becomes a priority, static per-route HTML shells or edge meta injection can be layered on without changing the React app.
- **Strict Accessibility (WCAG)**: Keyboard skip-to-content navigation (`#main-content`), `:focus-visible` outlines, accessible touch targets (>= 44x44px), ARIA landmarks, and complete `prefers-reduced-motion` fallbacks.
- **Responsive Design System**: Cohesive HSL-based dark mode tokens defined in CSS and integrated with Tailwind CSS utility classes across mobile, tablet, and desktop viewports.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Runtime** | React 18.3.1, TypeScript 5.8.3, React Router DOM 6.30.1 |
| **Styling & Design Tokens** | Tailwind CSS 3.4.17, PostCSS 8.5.6, Autoprefixer 10.4.21 |
| **Build & Tooling** | Vite 5.4.19 with `@vitejs/plugin-react-swc` (SWC compiler) |
| **Icons & Media** | Lucide React, React Icons (Simple Icons) |
| **Code Quality** | ESLint 9.32 with modern flat config and React Hooks rules |
| **Deployment Target** | Vercel Edge Network |

---

## Project Structure

```
Portfolio-main/
├── dist/                     # Optimized production build artifacts
├── docs/                     # Comprehensive intelligence & audit reports
│   └── portfolio-audit/
│       ├── PORTFOLIO_AUDIT.md
│       ├── PORTFOLIO_PROFILE.json
│       └── PORTFOLIO_SUMMARY.md
├── public/                   # Static public assets
│   ├── favicon.svg           # Site favicon
│   ├── og-image.png          # 1200x630 Open Graph social share image
│   ├── placeholder.svg       # Fallback visual asset
│   ├── robots.txt            # Search engine crawler instructions
│   └── sitemap.xml           # XML sitemap with canonical routes
├── src/
│   ├── assets/               # Optimized WebP assets and screenshots
│   ├── components/           # Shared UI and utility components
│   │   ├── Footer.tsx        # Global footer with quick links & social profiles
│   │   ├── Navigation.tsx    # Responsive header with mobile drawer & blur
│   │   ├── PageMeta.tsx      # Dynamic per-route document title & SEO tags
│   │   ├── PageTransition.tsx# View transition wrapper
│   │   ├── ScrollToTop.tsx   # Viewport scroll reset on route change
│   │   └── TypingEffect.tsx  # Dynamic hero role animation
│   ├── data/                 # Centralized single source of truth
│   │   ├── projects.ts       # Project definitions, links, and tags
│   │   └── skills.ts         # Primary, backend, and auxiliary skills
│   ├── lib/
│   │   └── utils.ts          # Class merging utility (clsx + twMerge)
│   ├── pages/                # Lazy-loaded route views
│   │   ├── About.tsx         # Background, education, goals, values, languages
│   │   ├── Contact.tsx       # Message draft form, copyable channels, socials
│   │   ├── Home.tsx          # Hero value proposition, workflow, featured work
│   │   ├── NotFound.tsx      # Branded 404 error page
│   │   ├── Projects.tsx      # Case studies and additional implementations
│   │   └── Skills.tsx        # In-depth full-stack skill domain breakdowns
│   ├── App.tsx               # App entry point, routes, ErrorBoundary
│   ├── index.css             # HSL color system tokens & keyframe animations
│   └── main.tsx              # React DOM mounting
├── package.json              # Dependencies and development scripts
├── tailwind.config.ts        # Tailwind configuration & container scales
├── tsconfig.json             # TypeScript configuration
└── vite.config.ts            # Vite bundler configuration & path aliases
```

---

## Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or later (v20+ recommended)
- **Package Manager**: `npm` (or `bun` / `pnpm`)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/munawarabdilaahi/Portfolio-main.git
   cd Portfolio-main
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   The application will start on `http://localhost:8080/`.

---

## Development Commands

| Command | Action |
|---|---|
| `npm run dev` | Starts Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | Runs TypeScript compilation (`tsc`) and bundles optimized production assets with Vite. |
| `npm run lint` | Runs ESLint across all TypeScript and React source files. |
| `npm run preview`| Spins up a local server to preview the production build output. |

---

## Verification & Quality Assurance

- **Type Check**:
  ```bash
  npx tsc --noEmit
  ```
  *Result*: `0 errors` under strict TypeScript rules.

- **Linting**:
  ```bash
  npm run lint
  ```
  *Result*: `0 errors, 0 warnings`.

- **Production Build**:
  ```bash
  npm run build
  ```
  *Result*: Clean compilation in ~50s.

---

## Showcased Projects

1. **Som Travel** — Tourism & Travel Booking Platform (*React, TypeScript, Tailwind CSS, Context API, Local Storage*) — [Live Demo](https://somalia-travel-ejtd.vercel.app/) | [Code](https://github.com/munawarabdilaahi/Somalia-Travel)
2. **BizPro** — Business Management & Workflow Platform (*React, TypeScript, Drag & Drop API, Local Storage, Chakra UI*) — [Live Demo](https://practice-nine-gilt.vercel.app/) | [Code](https://github.com/munawarabdilaahi/practice)
3. **Dhismo Homes** — Real Estate & Property Discovery Hub (*React, OpenWeather API, Chart.js, Geolocation, Tailwind CSS*) — [Live Demo](https://dhisma-homes.vercel.app) | [Code](https://github.com/munawarabdilaahi/dhisma-homes)
4. **FlowPilot** — Visual Automation & Workflow Interface (*JavaScript, HTML5, CSS3, DOM Manipulation*) — [Live Demo](https://flow-pilot-project-ydqf.vercel.app) | [Code](https://github.com/munawarabdilaahi/FlowPilot-project)
5. **E-Commerce Store** — Online Recipe & Culinary Retail Experience (*React, Redux Toolkit, Spoonacular API, Styled Components*) — [Live Demo](https://e-commerce-pi-wheat-55.vercel.app/) | [Code](https://github.com/munawarabdilaahi/e-commerce)

*(Note: Currently developing a substantial backend application built with **Laravel & MySQL**, featuring clean MVC architecture, RESTful API endpoints, and authentication, which is approaching production readiness).*

---

## Deployment

The application is configured for continuous automated deployment on **Vercel**:

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Framework Preset**: `Vite`

For custom domain setup on Vercel:
1. Connect the repository to your Vercel team account.
2. Under Project Settings → Domains, bind `injo.so`.
3. Configure DNS records (CNAME or A records) with your registrar / Cloudflare.

---

## License

Personal portfolio repository — [Munawar Abdullahi Hussein](https://injo.so). All rights reserved.
