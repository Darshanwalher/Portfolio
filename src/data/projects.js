export const projects = [
  {
    id: 1,
    slug: "snitch",
    number: "01",
    title: "Snitch",
    subtitle: "Streetwear Marketplace",
    category: "Full-Stack Web App",
    year: "2026",
    role: "Full-Stack Development, UI Design",
    description: "A streetwear marketplace where every size and colour has its own story: stock, price and images.",
    longDescription: "Streetwear is never just a T-shirt. It comes in a size, a colour and a drop you don't want to miss. Snitch was imagined as a shared marketplace where sellers could bring their apparel and buyers could explore it through a dark, editorial storefront.\n\nA seller lists a piece with all its size and colour variants. A buyer searches, filters and finds the one, then adds it to the cart or goes straight to Buy Now and pays through Razorpay. The story ends well on both sides: the buyer gets a confirmation and the seller gets an itemised alert.\n\nBehind the curtain, React 19 talks to an Express 5 and MongoDB API. Stock is deducted atomically, and if any item fails, the whole deduction is rolled back. Payment signatures are verified on the server, while JWT cookies, Google OAuth, OTP recovery and rate limiting stand guard over every account.",
    coverImage: "/projects/snitch/cover.webp",
    heroImage: "/projects/snitch/hero.webp",
    gallery: [
      "/projects/snitch/gallery-1-home.webp",
      "/projects/snitch/gallery-2-checkout.webp",
      "/projects/snitch/gallery-3-products.webp",
      "/projects/snitch/gallery-4-variants.webp",
    ],
    tags: [
      "React",
      "Node.js",
      "MongoDB",
      "Razorpay"
    ],
    stack: [
      "React 19",
      "Redux Toolkit",
      "Tailwind CSS",
      "Express 5",
      "MongoDB",
      "Razorpay"
    ],
    liveUrl: "https://snitch-trend.onrender.com",
    githubUrl: "https://github.com/Darshanwalher/Snitch"
  },
  {
    id: 2,
    slug: "dionysus",
    number: "02",
    title: "Dionysus",
    subtitle: "AI Codebase Intelligence",
    category: "AI Developer Platform",
    year: "2026",
    role: "Full-Stack Development (Team of Four)",
    description: "Connect a GitHub repository and watch an unfamiliar codebase turn into a map you can talk to.",
    longDescription: "Joining a large codebase can feel like landing in a new city at night, with no map and no one to ask. Our team of four set out to build that map.\n\nThe journey begins when you connect a repository. You can walk through its architecture, read a wiki that writes itself, and ask questions that come back with citations pointing to the code. Stuck in a team discussion? Call @dionysus into the chat.\n\nBeneath the streets, the code is chunked and embedded into Pinecone, and Gemini answers through a RAG pipeline. AssemblyAI turns meeting audio into action items, WebSockets bring the rooms to life, and dependency views raise a flag when imports run in circles.",
    coverImage: "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "AI",
      "RAG",
      "React",
      "Node.js"
    ],
    stack: [
      "React 19",
      "Node.js",
      "Express",
      "MongoDB",
      "Google Gemini",
      "Pinecone",
      "WebSocket",
      "React Flow"
    ],
    liveUrl: "",
    githubUrl: "https://github.com/Darshanwalher/dionysus",
    team: [
      "Darshan Walher",
      "Fiza Shaikh",
      "Omkar Pande",
      "Tanaya Mote"
    ]
  },
  {
    id: 3,
    slug: "fuzzie",
    number: "03",
    title: "Fuzzie",
    subtitle: "Workflow Automation",
    category: "SaaS Web App",
    year: "2026",
    role: "Full-Stack Development, UI Design",
    description: "Drag, connect, publish: a no-code canvas that moves work between your apps.",
    longDescription: "Copy this, paste that, notify the team, repeat. Fuzzie began with a wish to hand those chores between Google Drive, Slack, Discord and Notion to a workflow, without writing any code.\n\nYou start with a blank canvas. Drag in a trigger, add the actions, and draw the lines between them. Set up each step, give it a test run, and when it behaves, publish it.\n\nUnder the canvas, a React Flow editor makes sure the connections follow the rules. Clerk handles sign-in and syncs users to PostgreSQL through a webhook, Prisma 7 looks after the data, and OAuth links your Slack, Discord and Notion accounts.",
    coverImage: "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "Next.js",
      "Automation",
      "TypeScript",
      "PostgreSQL"
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "PostgreSQL",
      "Prisma 7",
      "Clerk",
      "React Flow"
    ],
    liveUrl: "",
    githubUrl: "https://github.com/Darshanwalher/Fuzzie"
  },
  {
    id: 4,
    slug: "ai-resume-builder",
    number: "04",
    title: "AI Resume Builder",
    subtitle: "Guided Resume Wizard",
    category: "AI Web App",
    year: "2026",
    role: "Full-Stack Development, UI Design",
    description: "From a blank page to an ATS-scored resume in eight guided steps.",
    longDescription: "Few things are as intimidating as a blank page with your own name at the top. AI Resume Builder turns that big task into small, friendly steps, with AI there to help you find the words.\n\nAn eight-step wizard walks beside you and auto-saves as you go. Gemini drafts your descriptions and summary, suggests skills and returns an ATS score. When your story reads right, pick one of three templates and export it to PDF.\n\nBehind the wizard are Next.js 16 and MongoDB, JWT sessions in HttpOnly cookies and bcrypt-hashed passwords. A true A4 preview prints through the browser, all inside a fully custom light and dark interface.",
    coverImage: "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "Next.js",
      "AI",
      "Gemini",
      "MongoDB"
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS",
      "MongoDB",
      "Google Gemini",
      "JWT"
    ],
    liveUrl: "https://resume-builder-chi-flame.vercel.app/",
    githubUrl: "https://github.com/Darshanwalher/resume_builder"
  },
  {
    id: 5,
    slug: "tiny-cats",
    number: "05",
    title: "Tiny Cats",
    subtitle: "Breed Recommendation & MCP",
    category: "AI Backend Service",
    year: "2026",
    role: "Backend Development",
    description: "Finding the right cat for your lifestyle, for people and AI clients alike.",
    longDescription: "Every home has its own rhythm, and not every cat dances to it. Tiny Cats was built to match cat breeds to the way people actually live, and to let AI clients ask for the same advice.\n\nMaybe you have children, or a cosy apartment. Filter the breeds to suit, or request a consultation and meet your top five, each with a match score, pros and cons.\n\nBehind the matchmaking, an Express 5 and MongoDB API works with Gemini 2.5 Flash. A separate MCP server offers the recommendation tools with Zod-validated schemas, and the backend can also call on it as an MCP client.",
    coverImage: "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "MCP",
      "TypeScript",
      "Gemini",
      "Express"
    ],
    stack: [
      "TypeScript",
      "Express 5",
      "MongoDB",
      "Google Gemini",
      "Model Context Protocol"
    ],
    liveUrl: "",
    githubUrl: "https://github.com/Darshanwalher/tiny_cats"
  },
  {
    id: 6,
    slug: "ai-code-reviewer",
    number: "06",
    title: "AI Code Reviewer",
    subtitle: "Senior-Level Code Reviews",
    category: "AI Web App",
    year: "2026",
    role: "Full-Stack Development",
    description: "Paste your code and get the kind of review a senior engineer would write.",
    longDescription: "You've written the code. It runs. But a quiet voice asks, \"Would a senior engineer approve?\" AI Code Reviewer puts that second opinion just one paste away.\n\nDrop your code into the left pane. On the right, the review unfolds: the problem, the issues, a recommended fix and the improvements it brings.\n\nBehind the panes, React 19 and Express call Google Gemini, instructed to review like an engineer with seven years of experience who watches for security flaws, performance and clean design. A single Render app serves it all.",
    coverImage: "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "React",
      "AI",
      "Gemini",
      "Node.js"
    ],
    stack: [
      "React 19",
      "Vite",
      "Express",
      "Google Gemini"
    ],
    liveUrl: "https://code-reviewer-1-n39t.onrender.com",
    githubUrl: "https://github.com/Darshanwalher/Code_Reviewer"
  },
  {
    id: 7,
    slug: "codespaces",
    number: "07",
    title: "CodeSpaces",
    subtitle: "AI-Powered Cloud IDE",
    category: "Cloud Platform",
    year: "2026",
    role: "Full-Stack Development, Cloud Infrastructure",
    description: "A coding workspace in the cloud, with a live preview, real terminal and AI agent.",
    longDescription: "Imagine opening a browser and finding a workshop already waiting for you: your own isolated React workspace, with an AI teammate at the bench.\n\nEvery sandbox comes with a live preview and a real terminal. Ask the agent for help and it reads and edits your frontend files, streaming its progress so you can follow along.\n\nBehind the workshop door, each sandbox is a multi-container Kubernetes pod on AWS EKS, with files synced to S3. LangGraph and Mistral Large drive the agent, Redis expiry tidies away idle sandboxes, and RabbitMQ delivers the login emails.",
    coverImage: "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "React",
      "Kubernetes",
      "AWS",
      "LangGraph"
    ],
    stack: [
      "React 19",
      "Node.js",
      "Kubernetes (EKS)",
      "Docker",
      "AWS S3",
      "Redis",
      "RabbitMQ",
      "LangGraph"
    ],
    liveUrl: "",
    githubUrl: "https://github.com/Darshanwalher/Backend/tree/master/Capstone"
  },
  {
    id: 8,
    slug: "taskflow",
    number: "08",
    title: "TaskFlow",
    subtitle: "Installable Todo App",
    category: "Progressive Web App",
    year: "2026",
    role: "Front-End Development, UI Design",
    description: "A task manager that installs like an app and keeps working offline.",
    longDescription: "The train enters a tunnel, the signal drops, and you still need to know what's next. TaskFlow was made on a simple belief: your to-do list should be there even when your connection is not.\n\nSet priorities and due dates, break big jobs into subtasks and pin what matters most. When the list grows, search or filter your way to the right task.\n\nUnder the hood are React 19 and Radix UI. Your data lives in localStorage with JSON backup, and a Workbox service worker keeps the app going offline.",
    coverImage: "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "React",
      "PWA",
      "Tailwind CSS",
      "Vite"
    ],
    stack: [
      "React 19",
      "Vite",
      "Tailwind CSS",
      "Workbox"
    ],
    liveUrl: "https://pwa-progressive-web-app.vercel.app/",
    githubUrl: "https://github.com/Darshanwalher/PWA---Progressive-Web-App."
  },
  {
    id: 9,
    slug: "spotify-recommender",
    number: "09",
    title: "Spotify Recommender",
    subtitle: "Music Recommendation System",
    category: "Machine Learning Web App",
    year: "2025",
    role: "Machine Learning, App Development",
    description: "Pick one song you love and discover others that sound like it.",
    longDescription: "You know the moment: a song ends and you wish the next one felt just like it. Spotify Recommender starts with one track you love and follows where it leads.\n\nChoose your song and discover up to 10 similar ones, complete with cover art, artist details and previews where available.\n\nBehind the music, a K-Nearest Neighbors model compares danceability, energy, tempo and other audio features, while the Spotify Web API fills in the details.",
    coverImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "Python",
      "Streamlit",
      "Machine Learning",
      "Spotify API"
    ],
    stack: [
      "Python",
      "Streamlit",
      "Scikit-learn",
      "Pandas",
      "Spotify API"
    ],
    liveUrl: "https://spotify-song-recommendation-system.onrender.com",
    githubUrl: "https://github.com/Darshanwalher/song_recommendation_system"
  },
  {
    id: 10,
    slug: "whatsapp-chat-analyzer",
    number: "10",
    title: "WhatsApp Chat Analyzer",
    subtitle: "Chat Insights Dashboard",
    category: "Data Analytics Web App",
    year: "2025",
    role: "Data Analysis, App Development",
    description: "Every group chat has a story. This dashboard reads it back to you.",
    longDescription: "Somewhere between the good mornings, the inside jokes and the late-night debates, every chat keeps a diary. It just looks like a wall of text.\n\nUpload a .txt or .zip export and the story appears: timelines, the liveliest people and busiest days, favourite emojis, word clouds, streaks and the mood of the conversation.\n\nBehind the pages, regular expressions parse the messages, even the multi-line ones, into Pandas, and TextBlob scores the sentiment.",
    coverImage: "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "Python",
      "Streamlit",
      "Pandas",
      "NLP"
    ],
    stack: [
      "Python",
      "Streamlit",
      "Pandas",
      "TextBlob"
    ],
    liveUrl: "https://whatsapp-data-insights.onrender.com/",
    githubUrl: "https://github.com/Darshanwalher/whatsapp-data-insights"
  },
  {
    id: 11,
    slug: "ai-battle-arena",
    number: "11",
    title: "AI Battle Arena",
    subtitle: "Head-to-Head Model Comparison",
    category: "AI Web App",
    year: "2026",
    role: "Full-Stack Development, UI Design",
    description: "Two models, one coding problem, and an AI judge to call the winner.",
    longDescription: "One coding problem. Two contenders. One judge. Instead of guessing which model would solve it better, AI Battle Arena puts them side by side and lets them show you.\n\nSubmit your challenge and watch Mistral and Cohere step up with their answers. Then Gemini delivers the verdict, with scores out of 10 and the reasoning behind them.\n\nBackstage, both models run in parallel, Zod validates the verdict and Socket.IO streams each stage of the match. A LangGraph pipeline is also available over REST.",
    coverImage: "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "AI",
      "LangGraph",
      "TypeScript",
      "Socket.IO"
    ],
    stack: [
      "React 19",
      "TypeScript",
      "Express 5",
      "Socket.IO",
      "LangGraph",
      "Google Gemini",
      "Mistral AI",
      "Cohere"
    ],
    liveUrl: "",
    githubUrl: "https://github.com/Darshanwalher/Backend/tree/master/AI_Battale_arena"
  },
  {
    id: 12,
    slug: "perplexity-clone",
    number: "12",
    title: "Perplexity Clone",
    subtitle: "AI Answer Engine",
    category: "AI Web App",
    year: "2026",
    role: "Full-Stack Development, UI Design",
    description: "Ask a question, and the agent searches the web when it needs fresh answers.",
    longDescription: "Curiosity rarely stops at one question, and some answers are too fresh for a model to already know. This Perplexity-inspired chat was built to go and look.\n\nAsk something, follow the thread wherever it leads, and come back to it later. Each saved conversation gets its own short title, on desktop or mobile.\n\nBehind the conversation, a LangChain agent on Gemini calls Tavily when it needs current information, Mistral writes the titles, and accounts are secured with Gmail verification and JWT cookie sessions.",
    coverImage: "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
    heroImage: "https://images.unsplash.com/photo-1453060113865-968cea1ad53a?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1503252947848-7338d3f92f31?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1482062364825-616fd23b8fc1?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1639507986194-48ef61205b61?auto=format&fit=crop&w=1600&q=80"
    ],
    tags: [
      "AI Agent",
      "React",
      "Node.js",
      "MongoDB"
    ],
    stack: [
      "React 19",
      "Express 5",
      "MongoDB",
      "LangChain",
      "Google Gemini",
      "Tavily"
    ],
    liveUrl: "https://perolexity.onrender.com",
    githubUrl: "https://github.com/Darshanwalher/Backend/tree/master/perplexity"
  }
];