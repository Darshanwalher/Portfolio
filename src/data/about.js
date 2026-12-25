import { projects } from "./projects";

// All copy for the About page lives here, so the component stays purely visual.
export const about = {
  hero: {
    label: "about / 00",
    title: "Hey, I'm Darshan Walher.",
    intro:
      "Full-Stack Engineer and AI Developer who designs, secures and ships products from the first idea to the cloud.",
    meta: [
      { label: "studying", value: "B.E. Computer Engineering, 2027" },
      { label: "focus", value: "Full-stack and AI engineering" },
      { label: "currently", value: "Building my next side project" },
    ],
  },

  story: {
    label: "01 / the story",
    text: "I’m a Full-Stack Engineer and AI Developer pursuing a B.E. in Computer Engineering, graduating in 2027. I work with microservices architecture, LangGraph-based AI agents and cloud-native deployment on AWS, and I have independently designed, secured and shipped distributed applications using React, Node.js, Docker and Kubernetes.",
    note: `Across ${projects.length} projects and 300+ problems solved on LeetCode, the goal has stayed the same: turn ideas into products that are as thoughtful on the inside as they are on the outside.`,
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

  experience: {
    label: "03 / experience",
    company: "Purple AI Lab Corporation",
    role: "AI/ML Intern",
    place: "Remote",
    period: "Nov. 2025–Jan. 2026",
    stats: [
      { value: "50+", label: "application endpoints" },
      { value: "92%", label: "validation accuracy" },
    ],
    points: [
      "Built an AI-based vulnerability detection system as the sole engineer, collecting and labeling traffic data from 50+ application endpoints.",
      "Trained and compared Random Forest, Logistic Regression and XGBoost classifiers, deploying the best model at 92% validation accuracy.",
      "Documented vulnerability findings in structured reports and presented results to the founding team after each 2-week Agile sprint.",
    ],
  },

  // The year columns are built from src/data/projects.js automatically.
  journey: {
    label: "04 / the journey",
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
    label: "05 / toolkit",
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
    label: "06 / fun fact",
    title: "When I'm not coding, you'll probably find me…",
    items: [
      { tag: "dsa", text: "Solving DSA problems" },
      { tag: "motion", text: "Experimenting with animations" },
      { tag: "side project", text: "Working on the next one" },
    ],
  },

  contact: {
    label: "07 / say hello",
    title: "Let's build something worth remembering.",
    text: "I'm always excited about new challenges, learning something unfamiliar, and collaborating with people who love building things that matter.",
    email: "darshanwalher21@gmail.com",
    links: [
      { label: "GitHub", href: "https://github.com/Darshanwalher" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/darshanwalher" },
    ],
  },
};