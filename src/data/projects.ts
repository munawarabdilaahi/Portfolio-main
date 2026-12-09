import traival from '../assets/traival.webp';
import Bizpro from '../assets/Bizpro.webp';
import Dhismahomes from '../assets/Dhismahomes.webp';
import flowPilot from '../assets/flowpilot.webp';
import ecommerce from '../assets/ecommerce.webp';

export interface Project {
  id: number;
  title: string;
  category: string;
  role: string;
  description: string;
  outcome?: string;
  image: string;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  type: 'Frontend' | 'Integration' | 'Client Application';
}

export const projects: Project[] = [
  {
    id: 1,
    title: "Som Travel",
    category: "Tourism & Booking Platform",
    role: "Lead Frontend Developer",
    description: "A travel discovery and booking platform showcasing destination packages across Somalia with intuitive search, category filters, and an accessible mobile-first interface.",
    outcome: "Delivered interactive multi-destination search and state management using React Context API.",
    image: traival,
    technologies: ["React", "TypeScript", "Tailwind CSS", "Context API", "Local Storage"],
    githubUrl: "https://github.com/munawarabdilaahi/Somalia-Travel",
    liveUrl: "https://somalia-travel-ejtd.vercel.app/",
    featured: true,
    type: "Client Application"
  },
  {
    id: 2,
    title: "BizPro",
    category: "Business Solutions SaaS",
    role: "Frontend Developer & UI Designer",
    description: "An all-in-one business growth platform for consulting, creative services, and marketing strategy with drag-and-drop workspace capabilities and persistent client-side storage.",
    outcome: "Designed interactive drag-and-drop board with persistent localStorage state.",
    image: Bizpro,
    technologies: ["React", "TypeScript", "Drag & Drop API", "Local Storage", "Chakra UI"],
    githubUrl: "https://github.com/munawarabdilaahi/practice",
    liveUrl: "https://practice-nine-gilt.vercel.app/",
    featured: true,
    type: "Client Application"
  },
  {
    id: 3,
    title: "Dhismo Homes",
    category: "PropTech & Data Visuals",
    role: "Frontend Developer",
    description: "A modern real estate application featuring live weather conditions via OpenWeather API, geolocation-assisted listings, and visual price analytics with Chart.js.",
    outcome: "Integrated live weather and geolocation APIs with responsive Chart.js data visualizations.",
    image: Dhismahomes,
    technologies: ["React", "OpenWeather API", "Chart.js", "Geolocation", "Tailwind CSS"],
    githubUrl: "https://github.com/munawarabdilaahi/dhisma-homes",
    liveUrl: "https://dhisma-homes.vercel.app",
    featured: true,
    type: "Integration"
  },
  {
    id: 4,
    title: "FlowPilot",
    category: "Automation & Workflows",
    role: "Frontend Developer",
    description: "A no-code workflow automation interface allowing users to visually structure task routing, send notifications, and monitor operational pipelines.",
    outcome: "Built accessible interactive UI for rapid workflow stage construction.",
    image: flowPilot,
    technologies: ["JavaScript", "HTML5", "CSS3", "DOM Manipulation"],
    githubUrl: "https://github.com/munawarabdilaahi/FlowPilot-project",
    liveUrl: "https://flow-pilot-project-ydqf.vercel.app",
    featured: false,
    type: "Frontend"
  },
  {
    id: 5,
    title: "E-Commerce Store",
    category: "Retail & Culinary Products",
    role: "Frontend Developer",
    description: "A modern online shopping experience featuring dynamic recipe & ingredient catalog search powered by Spoonacular API, Redux cart management, and custom styled components.",
    outcome: "Implemented full Redux state cycle for cart management and external API catalog search.",
    image: ecommerce,
    technologies: ["React", "Redux Toolkit", "Spoonacular API", "Styled Components"],
    githubUrl: "https://github.com/munawarabdilaahi/e-commerce",
    liveUrl: "https://e-commerce-pi-wheat-55.vercel.app/",
    featured: false,
    type: "Integration"
  }
];

export const featuredProjects = projects.filter(p => p.featured);
export const otherProjects = projects.filter(p => !p.featured);
