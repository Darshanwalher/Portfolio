import { projects } from "./projects";

// All copy for the About page lives here, so the component stays purely visual.
export const about = {
  hero: {
    label: "about / 00",
    title: "Hey, I'm Darshan Walher.",
    intro:
      "A Computer Engineering student building things at the intersection of technology, creativity and problem-solving.",
    meta: [
      { label: "studying", value: "Computer Engineering" },
      { label: "focus", value: "Full-stack and AI products" },
      { label: "currently", value: "Building my next side project" },
    ],
  },

  story: {
    label: "01 / the story",
    text: "Over the past few years, I've been exploring software development, from interactive web experiences to full-stack applications and AI-powered solutions. I enjoy turning ideas into real products, writing code that solves meaningful problems, and creating experiences that are as thoughtful on the inside as they are on the outside.",
    note: `Across ${projects.length} projects, from marketplaces to AI platforms and cloud tooling, the goal has stayed the same.`,
  },

  drive: {
    label: "02 / what drives me",
    title: "Curiosity is the engine.",
    text: "What drives me is curiosity: the desire to understand how things work, explore new technologies, and constantly push myself to build something better than before. For me, development isn't just about writing code; it's about bringing ideas to life.",
    habitsLabel: "how it shows up",
    habits: [
      {
        title: "Finish the whole thing",
        text: "From schema to deployment, I like owning a feature end to end, so nothing gets lost in a hand-off.",
      },
      {
        title: "Put AI where it earns its place",
        text: "Agents, RAG and MCP, used when they make a product better rather than merely newer.",
      },
      {
        title: "Sweat the details",
        text: "Atomic stock rollbacks, themes that load without a flash, eased motion: the small things people never see but always feel.",
      },
    ],
  },

  // The year columns are built from src/data/projects.js automatically.
  journey: {
    label: "03 / the journey",
    title: "From first models to full platforms.",
    now: {
      title: "Now",
      text: "Studying Computer Engineering, solving DSA problems and building the next side project.",
    },
    descriptions: {
      2025: "Machine learning and data apps in Python.",
      2026: "Full platforms, AI agents and cloud infrastructure.",
    },
  },

  toolkit: {
    label: "04 / toolkit",
    title: "The tools I reach for.",
    groups: [
      {
        name: "front end",
        items: ["React 19", "Next.js 16", "Redux Toolkit", "Tailwind CSS v4", "GSAP", "Framer Motion"],
      },
      {
        name: "back end",
        items: ["Node.js", "Express 5", "MongoDB", "PostgreSQL", "Prisma", "Redis"],
      },
      {
        name: "ai",
        items: ["Google Gemini", "LangChain", "LangGraph", "Pinecone", "Model Context Protocol", "Mistral AI"],
      },
      {
        name: "cloud",
        items: ["AWS EKS and S3", "Kubernetes", "Docker", "RabbitMQ", "Render", "Vercel"],
      },
    ],
  },

  funFact: {
    label: "05 / fun fact",
    title: "When I'm not coding, you'll probably find me…",
    items: [
      { tag: "dsa", text: "Solving DSA problems" },
      { tag: "motion", text: "Experimenting with animations" },
      { tag: "side project", text: "Working on the next one" },
    ],
  },

  contact: {
    label: "06 / say hello",
    title: "Let's build something worth remembering.",
    text: "I'm always excited about new challenges, learning something unfamiliar, and collaborating with people who love building things that matter.",
    email: "darshanwalher21@gmail.com", // TODO: add your email. The email link and Say hello button appear once this is set.
    links: [
      { label: "GitHub", href: "https://github.com/Darshanwalher" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/darshanwalher" }, // TODO: add your LinkedIn URL
    ],
  },
};