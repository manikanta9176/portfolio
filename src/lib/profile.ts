export const siteConfig = {
  name: "Manikanta Potnuru",
  role: "Senior Full-Stack Developer",
  city: "Hyderabad, India",
  url: "https://manikanta.net",
  email: "manikantapotnuru9176@gmail.com",
  github: "https://github.com/manikanta9176",
  linkedin: "https://www.linkedin.com/in/manikantapotnuru/",
  description:
    "Manikanta Potnuru, senior full-stack developer in Hyderabad. Explore my games, developer tools and deployment dashboards built with React, Next.js and TypeScript.",
};

export const featured = [
  {
    name: "PlayDeck",
    image: "playdeck",
    alt: "PlayDeck game library with a preview of Nine Men’s Morris",
    repo: "boardcraft",
    url: "https://boardcraft-nu.vercel.app/",
    copy: "A game room for 17 board, arcade and daily games. Play against the computer, share a screen or invite a friend with a room code.",
    stack: "React, TypeScript, WebRTC",
  },
  {
    name: "Uivaro Terrace",
    image: "terrace",
    alt: "Terrace workspace showing infrastructure projects and releases",
    repo: "uivaro-terrace",
    url: "https://uivaro-terrace.vercel.app/",
    copy: "A dashboard for exploring how services connect, reviewing deployments and searching runtime logs. The live demo uses sample infrastructure.",
    stack: "Next.js, Vite, dFlow",
  },
];

export const appDemos = [
  {
    name: "QueuePing",
    slug: "queueping",
    description: "Track your place in line or call the next visitor from the staff desk.",
  },
  {
    name: "FixLoop",
    slug: "fixloop",
    description: "Report a building issue, assign the repair and confirm the fix.",
  },
  {
    name: "KeepReceipt",
    slug: "keepreceipt",
    description: "Keep purchases, receipts, warranty dates and service records in one archive.",
  },
  {
    name: "BorrowCircle",
    slug: "borrowcircle",
    description: "Lend items to neighbors and manage requests, pickups and returns.",
  },
  {
    name: "PantryFirst",
    slug: "pantryfirst",
    description: "See which groceries to use first and find meals you can make with them.",
  },
  {
    name: "AccessMap",
    slug: "accessmap",
    description: "Compare accessible entrances and paths, then suggest or review updates.",
  },
];

type Project = {
  name: string;
  category: string;
  description: string;
  repos: string[];
  demo?: string;
};

export const projects: Project[] = [
  {
    name: "Riskline",
    category: "Code review",
    description:
      "Paste a Git diff to see what could break and which checks to run before merging. The review runs in your browser.",
    repos: ["riskline"],
    demo: "https://riskline-ten.vercel.app/",
  },
  {
    name: "Devbench",
    category: "Developer tools",
    description:
      "I put the tools I reach for while debugging in one tab. Format JSON, compare text, convert timestamps and inspect JWTs without uploading anything.",
    repos: ["devbench"],
    demo: "https://devbench-xi.vercel.app/",
  },
  {
    name: "Shiplog",
    category: "Work journal",
    description:
      "A daily record of what shipped. Entries stay in the browser, and a day’s notes can be copied as Markdown for a team update.",
    repos: ["shiplog"],
    demo: "https://shiplog-ochre.vercel.app/",
  },
  {
    name: "Devnow",
    category: "Team communication",
    description:
      "A shareable page for what you’re working on. The URL carries the status, link and last update time, so there’s no account to set up.",
    repos: ["devnow"],
    demo: "https://devnow-sigma.vercel.app/",
  },
  {
    name: "Jev Dino Runner",
    category: "Game AI",
    description:
      "I gave a decision model three moves in a running game. It uses a short physics forecast to choose when to jump, duck or keep running.",
    repos: ["jev-dino-runner"],
  },
  {
    name: "dFlow builder experiments",
    category: "Deployment",
    description:
      "Three small test apps for checking how build and start commands behave with Buildpacks, Dockerfiles and Railpack.",
    repos: [
      "dflow-builder-commands-buildpacks-test",
      "dflow-builder-commands-dockerfile-test",
      "dflow-builder-commands-railpack-test",
    ],
  },
  {
    name: "ContentQL",
    category: "Content management",
    description:
      "React and TypeScript work on the interfaces that connect a website to a headless CMS.",
    repos: ["contentql", "pin-hcms"],
  },
  {
    name: "Data-backed prototypes",
    category: "Full-stack development",
    description:
      "A table interface and a pair of small task apps I built to explore how Supabase, Convex and Strapi handle data in a React application.",
    repos: ["supabase-tables", "todo-using-convex", "todo-using-strapi"],
  },
  {
    name: "Traffic sign detection",
    category: "Machine learning",
    description:
      "An early computer vision project. I built a convolutional neural network in Python to identify traffic signs in images.",
    repos: ["traffic-sign-detection"],
  },
];

export const timeline = [
  {
    period: "2023 – Present",
    role: "Full Stack Developer",
    place: "Analytica Enterprise Solutions",
    location: "Hyderabad",
    description:
      "I build React and Next.js applications, connect them to Payload CMS, Strapi and Hasura, and work on how they get deployed.",
  },
  {
    period: "2022 – 2023",
    role: "Software Engineer Intern",
    place: "Revidd / Inflolabs",
    location: "Visakhapatnam",
    description:
      "I built APIs and fixed bugs across Java and Spring Boot microservices using GraphQL and MongoDB.",
  },
  {
    period: "2019 – 2023",
    role: "B.Tech in Computer Science and Engineering",
    place: "GMR Institute of Technology",
    location: "Rajam",
    description:
      "I studied data structures, databases and machine learning, built image classifiers and reached a peak CodeChef rating of 1551.",
  },
];
