export const siteConfig = {
  brand: "ashenafi",
  fullName: "Ashenafi Messle",
  role: "Software Engineer · Full-Stack, Mobile & AI",
  location: "Ethiopia",
  availability: "Available for remote collaboration",
  email: "ashurack664@gmail.com",
  github: "https://github.com/ashenafi-messle",
  linkedin: "https://www.linkedin.com/in/ashenafi-messle/",
  // Replace with your portrait image placed in public/images/portrait.jpg
  portraitPath: "/images/Gemini_Generated_Image_8096d826949814f5.jpeg",
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Contact", href: "/contact" },
];

export const projectCategories = [
  "All Projects",
  "Web Applications",
  "Mobile Applications",
  "E-commerce",
  "Desktop Applications",
];

export const projects = [
  {
    slug: "ardab-market",
    number: "01",
    name: "Ardab Market",
    category: "E-commerce & Smart Delivery Marketplace",
    filterCategories: ["Web Applications", "Mobile Applications", "E-commerce"],
    description:
      "A city-based e-commerce and delivery marketplace designed to connect customers with products through a trusted company-managed delivery system.",
    overview:
      "Ardab Market brings local shopping and managed dispatch together into one cohesive platform. Built for web and mobile, it helps customers browse categories, place orders, and follow deliveries cleanly.",
    problem:
      "Local buyers and merchants often lack a reliable, city-wide storefront with dependable order fulfillment and transparent delivery coordination.",
    features: [
      "Category-based product discovery and search",
      "Shopping cart and streamlined checkout flow",
      "Company-managed delivery tracking and dispatch",
      "Relational backend built with PostgreSQL and Prisma",
    ],
    image: "/images/projects/5841569209974984677 (1).jpg",
    isCustomPreview: false,
    technologies: ["Next.js", "React Native", "Node.js", "PostgreSQL", "Prisma"],
    website: "",
    github: "",
    projectType: "Web & Mobile Marketplace",
    featured: true,
  },
  {
    slug: "erkab-edtech",
    number: "02",
    name: "Erkab EdTech",
    category: "Education & Training Management Platform",
    filterCategories: ["Web Applications", "Mobile Applications"],
    description:
      "A comprehensive education and training organization platform supporting program discovery, student applications, administration, educational content, and digital learning experiences.",
    overview:
      "Erkab EdTech provides both a public-facing website for learners to explore programs and apply, alongside management workflows for administrators and structured educational content delivery.",
    problem:
      "Training organizations frequently rely on scattered forms and manual follow-ups to manage cohorts, applications, and learning materials.",
    features: [
      "Training program discovery and structured details",
      "Online student application workflow",
      "Administrative content and cohort management",
      "Media handling with Cloudinary and PostgreSQL/Prisma backend",
    ],
    image: "/images/projects/photo_5855175666368712365_y.jpg",
    isCustomPreview: false,
    technologies: [
      "Next.js",
      "React Native",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Cloudinary",
    ],
    website: "https://erkabskill.com",
    github: "https://github.com/ashenafi-messle/Erkab",
    projectType: "EdTech Platform",
    featured: true,
  },
  {
    slug: "kings-taxi",
    number: "03",
    name: "Kings Taxi",
    category: "Mobility, Transportation & Tourism Platform",
    filterCategories: ["Web Applications", "Mobile Applications"],
    description:
      "A digital transportation and tourism platform connecting passengers and drivers with ride booking, mobility services, and tourism-related experiences.",
    overview:
      "Kings Taxi combines ride booking and mobility workflows with tourism-focused transportation services, giving passengers and drivers a clean digital experience.",
    problem:
      "Passengers and visitors need a straightforward way to request dependable transportation and coordinate tourism trips without friction.",
    features: [
      "Ride booking and passenger trip coordination",
      "Driver and service management API",
      "Mobility and tourism-focused service showcase",
      "Structured PostgreSQL data model with Prisma ORM",
    ],
    image: "/images/projects/Gemini_Generated_Image_9rs3pd9rs3pd9rs3.jpg",
    isCustomPreview: false,
    technologies: ["React Native", "Node.js", "Express.js", "PostgreSQL", "Prisma"],
    website: "https://kings-taxi-website.vercel.app",
    github: "",
    projectType: "Mobility & Tourism",
    featured: true,
  },
  {
    slug: "tewedaj-digital",
    number: "04",
    name: "Tewedaj Digital",
    category: "Digital Merchant Credit & Business Management",
    filterCategories: ["Web Applications"],
    description:
      "A digital platform designed to support small merchants by helping them manage customer credit transactions, track outstanding balances, and maintain records of products and customer debts.",
    overview:
      "Tewedaj Digital replaces error-prone paper notebooks with a clear digital credit ledger so merchants can monitor customer balances, products, and transaction history with confidence.",
    problem:
      "Small merchants who extend credit to customers often struggle to track outstanding debts, repayments, and product records accurately.",
    features: [
      "Customer credit transaction recording",
      "Outstanding balance and debt tracking",
      "Product and customer ledger records",
      "Clear business overview and transaction history",
    ],
    image: "/images/projects/tewedaj.png",
    isCustomPreview: false,
    // Keep editable — update with exact verified stack if desired
    technologies: [],
    website: "https://tewedajdigital.vercel.app",
    github: "",
    projectType: "Merchant Credit Platform",
    featured: false,
  },
  {
    slug: "uog-cafeteria-dining-system",
    number: "05",
    name: "UoG Cafeteria Dining System",
    category: "University Cafeteria & Inventory Management",
    filterCategories: ["Mobile Applications", "Web Applications"],
    description:
      "A university cafeteria management solution designed to manage student dining activities, cafeteria operations, stock inventory, and administrative workflows.",
    overview:
      "Built across Flutter mobile applications and web portals, the UoG Cafeteria Dining System streamlines daily dining operations, food distribution, and stock inventory monitoring.",
    problem:
      "Large university cafeterias face coordination challenges when tracking meal sessions, student dining access, and daily inventory levels manually.",
    features: [
      "Student dining workflow support",
      "Cafeteria administration web portal",
      "Stock inventory monitoring and tracking",
      "Food distribution management across meal sessions",
    ],
    image: "/images/projects/dining.png",
    isCustomPreview: false,
    technologies: ["Flutter", "Dart"],
    website: "",
    github: "",
    projectType: "Flutter Mobile & Web Portal",
    featured: false,
  },
  {
    slug: "wengis-touch",
    number: "06",
    name: "Wengis Touch",
    category: "Crochet & Handmade Products E-commerce",
    filterCategories: ["Web Applications", "E-commerce"],
    description:
      "An e-commerce platform dedicated to handmade crochet products, enabling customers to discover and explore creative handmade collections.",
    overview:
      "Wengis Touch showcases handcrafted crochet collections in a warm, inviting online storefront built to highlight product details and creative craftsmanship.",
    problem:
      "Independent makers of handmade goods need a dedicated digital storefront that presents their collections thoughtfully beyond social media feeds.",
    features: [
      "Handmade crochet product gallery",
      "Organized product collections and browsing",
      "Product detail presentation",
      "Responsive online shopping experience",
    ],
    image: "/images/projects/wengis.png",
    isCustomPreview: false,
    // Keep editable — update with exact verified stack if desired
    technologies: [],
    website: "https://wengis-touch.vercel.app",
    github: "",
    projectType: "Handmade E-commerce",
    featured: false,
  },
  {
    slug: "digital-queue-management-system",
    number: "07",
    name: "Digital Queue Management System",
    category: "Desktop Application & Queue Management",
    filterCategories: ["Desktop Applications"],
    description:
      "A Java desktop application developed to manage queue operations, organize customer service flow, and improve service-counter management.",
    overview:
      "The Digital Queue Management System is a JavaFX desktop application built to generate tickets, track waiting queue numbers, and coordinate service counters efficiently.",
    problem:
      "Walk-in service centers often experience disorganized waiting lines and unclear counter assignments without a structured queue tool.",
    features: [
      "Queue ticket generation and numbering",
      "Service-counter management dashboard",
      "Real-time waiting queue visualization",
      "Structured JavaFX desktop interface",
    ],
    image: "/images/projects/digital-queue.svg",
    isCustomPreview: true,
    technologies: ["Java", "JavaFX"],
    website: "",
    github: "",
    projectType: "JavaFX Desktop App",
    featured: false,
  },
];

export const services = [
  {
    id: "fullstack",
    title: "Full-Stack Development",
    description:
      "End-to-end web applications built with Next.js, React, and modern APIs — crafted for clarity, speed, and long-term maintainability.",
    icon: "Layers",
  },
  {
    id: "mobile",
    title: "Mobile Application Development",
    description:
      "Cross-platform iOS and Android apps with React Native and Expo that feel native, responsive, and effortless to use.",
    icon: "Smartphone",
  },
  {
    id: "backend",
    title: "Backend & Database Architecture",
    description:
      "Scalable Node.js and Express APIs backed by PostgreSQL and Prisma, with secure authentication and clean data modeling.",
    icon: "Database",
  },
  {
    id: "ai",
    title: "AI-Powered Software Development",
    description:
      "Practical LLM and AI integrations that automate workflows, augment user experiences, and turn ambitious ideas into working features.",
    icon: "Sparkles",
  },
];

export const featuredTech = [
  "Next.js",
  "React",
  "React Native",
  "Expo",
  "Node.js",
  "Express.js",
  "PostgreSQL",
  "Prisma ORM",
  "Docker",
  "LLM Integrations",
  "Prompt Engineering",
  "REST APIs",
];

export const skillGroups = [
  {
    title: "Frontend Development",
    description: "Responsive, accessible interfaces with modern web standards.",
    items: ["HTML5", "CSS3", "JavaScript", "React", "Next.js", "Bootstrap"],
  },
  {
    title: "Backend Development",
    description: "Reliable APIs, authentication, and server-side architecture.",
    items: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "Authentication",
      "JWT",
      "bcrypt",
    ],
  },
  {
    title: "Mobile Development",
    description: "Cross-platform mobile apps engineered for smooth everyday use.",
    items: ["React Native", "Expo", "Expo Router"],
  },
  {
    title: "Database & Infrastructure",
    description: "Structured data storage, ORM tooling, and cloud media delivery.",
    items: ["PostgreSQL", "Prisma ORM", "Neon", "Docker", "Cloudinary"],
  },
  {
    title: "AI & Developer Tools",
    description: "Intelligent integrations and dependable engineering workflows.",
    items: [
      "AI integrations",
      "LLM integrations",
      "Prompt Engineering",
      "Git",
      "GitHub",
      "Postman",
    ],
  },
];
