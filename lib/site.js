// Single source of truth for everything the page says.

export const PROFILE = {
  name: "Gabriel Carson",
  role: "Sales Engineer",
  company: "Nutanix",
  email: "gabecarson22@gmail.com",
  github: "https://github.com/gcarson1",
  linkedin: "https://www.linkedin.com/in/gabriel-carson-26b140259",
  resume: "/Gabriel Carson Resume.pdf",
  site: "https://resume-site-puce.vercel.app", // used for share links
  intro:
    "Sales Engineer at Nutanix. UTK Computer Science grad and former Azure cloud engineer at Oak Ridge National Laboratory. I turn distributed systems into something people can see: animated architecture explainers, cloud platforms in Terraform, and a real-time audio engine in Rust.",
};

// Clips in the hero timeline. Months are "YYYY-MM"; no `end` means still going,
// no `start` means it began before the axis does.
// `inside` puts the label in the clip (only for clips long enough to hold it).
export const TIMELINE_START = 2024;
export const TIMELINE = [
  {
    name: "Work",
    rows: [
      [
        { label: "Oak Ridge Lab", start: "2024-05", end: "2025-05", inside: true },
        { label: "Nutanix", start: "2025-06", inside: true },
      ],
    ],
  },
  {
    name: "School",
    rows: [[{ label: "B.S. Computer Science", end: "2025-12", inside: true }]],
  },
  {
    name: "Projects",
    rows: [
      [{ label: "ClassMate", start: "2024-02", end: "2024-05", project: "classmate" }],
      [{ label: "FLD / PCA", start: "2024-12", end: "2024-12", project: "fld-pca" }],
      [{ label: "SmartCart", start: "2025-01", end: "2025-06", project: "smartcart" }],
      [{ label: "Architecture Explorer", start: "2026-10", project: "ez-nutanix" }],
      [{ label: "Canary", start: "2026-10", end: "2026-11", project: "canary" }],
    ],
  },
];

export const EXPERIENCE = [
  {
    when: "June 2025 – now",
    title: "Sales Engineer",
    org: "Nutanix",
    points: [
      "Technical lead in the sales cycle: discovery, demos and architecture sessions for teams running apps, data and AI on the Nutanix Cloud Platform.",
      "Built the Nutanix Architecture Explorer, an interactive explainer I use in live customer presentations.",
    ],
  },
  {
    when: "Dec 2025",
    title: "B.S. Computer Science",
    org: "University of Tennessee, Knoxville",
    points: ["Tickle College of Engineering."],
  },
  {
    when: "May 2024 – May 2025",
    title: "Cloud Engineer Intern",
    org: "Oak Ridge National Laboratory",
    points: [
      "Automated secure VNet deployments of Azure Data Explorer, Synapse and Data Factory with OpenTofu/Terraform for a data platform built for multi-terabyte-per-second real-time ingest.",
      "Built PII classification and masking with Microsoft Purview and Azure Functions.",
      "Added natural-language querying for analytics with Azure AI Search.",
    ],
  },
  {
    when: "Fall 2024 – Spring 2025",
    title: "Senior Design Project Leader",
    org: "UTK × Capgemini",
    points: [
      "Led a team of CS and EE students building a full-stack web app over two semesters, reporting weekly to industry advisors at Capgemini.",
    ],
  },
];

export const SKILLS = [
  {
    group: "Cloud & infrastructure",
    items: ["Nutanix AOS / AHV", "Kubernetes", "Azure", "Terraform / OpenTofu", "Docker", "CI/CD"],
  },
  {
    group: "Languages",
    items: ["Python", "TypeScript", "Rust", "C / C++", "C#", "SQL", "Bash"],
  },
  {
    group: "Building",
    items: ["React / Next.js", "Preact + Vite", "Flask", "Node / Express", "PostgreSQL", "Playwright"],
  },
  {
    group: "Data & AI",
    items: ["RAG", "Azure AI Search", "OpenAI API", "Microsoft Purview", "NumPy / SciPy"],
  },
];

/** @typedef {{id:string,title:string,tagline:string,img?:string,fit?:'contain',bg?:string,live?:string,github?:string,tech:string[],summary:string,highlights:string[],featured?:boolean,year:string}} Project */

/** @type {Project[]} */
export const PROJECTS = [
  {
    id: "ez-nutanix",
    featured: true,
    year: "2026",
    title: "Nutanix Architecture Explorer",
    tagline: "Animated, interactive explainers of the Nutanix platform, built for live customer meetings.",
    img: "/projects/ez-nutanix-2x.png",
    live: "https://gcarson1.github.io/Ez-Nutanix/",
    github: "https://github.com/gcarson1/Ez-Nutanix",
    tech: ["TypeScript", "Preact", "Vite", "Vitest", "Playwright", "GitHub Actions"],
    summary:
      "The home page lays the platform out as a labeled stack, and every card opens a module with short looping animations that show how that part works: a node failing and the cluster healing itself, Kubernetes clusters scaling, ransomware being caught. The whole app builds to one HTML file with no network calls, so it runs offline, on locked-down customer networks and as an email attachment. Built with Alex Besaw.",
    highlights: [
      "26 modules, one consistent layout",
      "Single offline HTML file, under 2 MB",
      "Separate customer and presenter builds",
      "350+ unit tests and a Playwright smoke suite in CI",
    ],
  },
  {
    id: "canary",
    featured: true,
    year: "2026",
    title: "Canary",
    tagline: "A native macOS digital audio workstation, written from scratch in Rust.",
    img: "/projects/canary.png",
    github: "https://github.com/gcarson1/Canary",
    tech: ["Rust", "egui", "cpal", "CLAP / VST3 / AU", "symphonia", "Lock-free queues"],
    summary:
      "Canary splits a real-time audio thread from the UI and never lets the two block each other. The render loop allocates nothing and takes no locks; commands and meters cross over lock-free ring buffers, and removed nodes are dropped on a worker thread. On top of that engine sit plugin hosting, a piano roll, patterns, automation and a mixer with buses and sends.",
    highlights: [
      "Zero allocations on the audio thread",
      "Hosts CLAP, VST3 and Audio Unit plugins",
      "Plugin delay compensation and metering",
      "Piano roll, automation, mixer, export",
    ],
  },
  {
    id: "smartcart",
    featured: true,
    year: "2025",
    title: "SmartCart",
    tagline: "A GenAI shopping assistant that answers price, stock and aisle questions with RAG.",
    img: "/projects/smartcart.png",
    fit: "contain",
    bg: "#366cd9", // matches the screenshot so letterboxing is invisible
    github: "https://github.com/gcarson1/SmartCart",
    tech: ["Python / Flask", "PostgreSQL", "OpenAI Assistants", "Docker", "Azure App Service", "Key Vault"],
    summary:
      "Shoppers ask natural questions and get grounded answers on price, stock, aisle location and recipes. Chat endpoints call the OpenAI Assistants API with retrieval over inventory data. The app runs as containers on Azure App Service from Azure Container Registry, with secrets in Key Vault and GitHub Actions deploying every change.",
    highlights: [
      "Retrieval over live inventory data",
      "Multi-container deploy on Azure",
      "Secrets in Azure Key Vault",
      "CI/CD with GitHub Actions",
    ],
  },
  {
    id: "classmate",
    year: "2024",
    title: "ClassMate",
    tagline: "Reviews for classes, not professors, so students can plan a saner schedule.",
    img: "/projects/classmate.png",
    github: "https://github.com/gcarson1/ClassMate",
    tech: ["React", "Node / Express", "SQL", "Docker", "Render"],
    summary:
      "Students review courses on workload, assessment style and fit before enrolling. A Node.js and Express API handles fetching, submitting and updating reviews against a SQL database, with a Dockerized dev environment. Built by a team of four with weekly code reviews and sprints.",
    highlights: ["Team of four, agile sprints", "Express API with validation", "Deployed on Render"],
  },
  {
    id: "fld-pca",
    year: "2024",
    title: "FLD / PCA Clustering",
    tagline: "How classical dimensionality reduction changes clustering on image data.",
    img: "/projects/fld-pca.png",
    github: "https://github.com/gcarson1/FLD-PCA-and-Clustering-for-Image-Data",
    tech: ["NumPy", "SciPy", "Matplotlib", "PCA", "Fisher's LDA", "k-Means"],
    summary:
      "PCA keeps variance; Fisher's LDA keeps class separation. After projecting, the repo compares batch k-Means with an online winner-take-all variant, tracking convergence and stability. Everything is first-principles NumPy and SciPy.",
    highlights: ["PCA via eigendecomposition and SVD", "Batch vs online clustering", "Silhouette and k-NN evaluation"],
  },
];
