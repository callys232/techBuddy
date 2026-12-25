export interface Project {
  image: string;
  name: string;
  description: string;
  tags: string[];
  stack: string[];
  liveUrl: string;
  caseStudy: boolean;
  category: string;
  result: string;
  highlight: string;
  client: string;
  /** True for every entry right now — these are concept builds showing our
   *  design/engineering approach, not completed client engagements. Flip to
   *  false only for a project that actually shipped for a real client. */
  illustrative: boolean;
}

export interface PortfolioTab {
  id: string;
  label: string;
}

export const PORTFOLIO_TABS: PortfolioTab[] = [
  { id: "all",       label: "All" },
  { id: "web",       label: "Web App" },
  { id: "mobile",    label: "Mobile" },
  { id: "saas",      label: "SaaS" },
  { id: "fintech",   label: "Fintech" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "internal",  label: "Internal Tools" },
];

export const ALL_PROJECTS: Project[] = [
  {
    image: "/placeholder.png",
    name: "FinTrack Pro",
    description:
      "Personal finance and investment tracker built for young Lagos professionals. Real-time portfolio tracking, automated savings goals, and Paystack-powered instant transfers between banks.",
    tags: ["Fintech", "Mobile"],
    stack: ["React Native", "Supabase", "Paystack", "Expo"],
    liveUrl: "#",
    caseStudy: true,
    category: "fintech",
    result: "Help users save automatically and see every account in one place",
    highlight: "Built to handle bank-grade transaction volume",
    client: "Concept brief: personal finance app for young professionals",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "AgriMarket",
    description:
      "B2B marketplace connecting smallholder farmers across 12 Nigerian states directly to bulk buyers. Eliminates 3–4 middlemen layers, with real-time price discovery and logistics integration.",
    tags: ["E-commerce", "Web"],
    stack: ["Next.js", "Sanity", "Flutterwave", "Google Maps"],
    liveUrl: "#",
    caseStudy: true,
    category: "ecommerce",
    result: "Cut the middlemen between farmers and bulk buyers",
    highlight: "Built for farmers on basic phones and patchy data",
    client: "Concept brief: B2B agricultural marketplace",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "LogiSync",
    description:
      "Fleet management SaaS for mid-size Nigerian logistics companies. Real-time vehicle tracking, driver performance scoring, fuel consumption analytics, and automated dispatch scheduling.",
    tags: ["SaaS", "Internal"],
    stack: ["Next.js", "PostgreSQL", "Docker", "Redis", "Mapbox"],
    liveUrl: "#",
    caseStudy: true,
    category: "saas",
    result: "Lower fuel costs and late deliveries for fleet operators",
    highlight: "Built to track a whole fleet live on one map",
    client: "Concept brief: fleet management for logistics companies",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "HealthPay",
    description:
      "End-to-end health insurance claims processing platform. Digitised claim submission, automated eligibility verification, and a provider portal for 40+ partner hospitals across Nigeria.",
    tags: ["Fintech", "Web"],
    stack: ["React", "Node.js", "Paystack", "Supabase"],
    liveUrl: "#",
    caseStudy: true,
    category: "fintech",
    result: "Take insurance claims from weeks to hours",
    highlight: "Built for always-on uptime with automatic failover",
    client: "Concept brief: claims platform for an HMO",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "SchoolKit",
    description:
      "All-in-one school management platform: admissions workflows, school fees collection, grade books, parent communication, and a mobile app for parents to track their children's progress.",
    tags: ["SaaS", "Web"],
    stack: ["Next.js", "Supabase", "Clerk", "Resend"],
    liveUrl: "#",
    caseStudy: false,
    category: "saas",
    result: "Get school fees, grades and parent updates out of paper and WhatsApp",
    highlight: "Built to collect fees by card, transfer or USSD",
    client: "Concept brief: school management platform",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "DispatchNG",
    description:
      "Last-mile delivery management mobile app for e-commerce businesses. Rider assignment, live order tracking, proof-of-delivery capture, and merchant dashboard with automated settlements.",
    tags: ["Mobile", "Internal"],
    stack: ["React Native", "Firebase", "Google Maps", "Flutterwave"],
    liveUrl: "#",
    caseStudy: true,
    category: "mobile",
    result: "Make every delivery trackable from pickup to doorstep",
    highlight: "Built to work offline for riders on the road",
    client: "Concept brief: last-mile delivery app",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "TalentPool",
    description:
      "Applicant tracking system and talent marketplace for Nigerian SMEs. Custom job boards, CV parsing, interview scheduling, offer management, and an anonymised candidate pool for passive hiring.",
    tags: ["SaaS", "HR Tech"],
    stack: ["Next.js", "PostgreSQL", "Resend", "Supabase"],
    liveUrl: "#",
    caseStudy: true,
    category: "saas",
    result: "Shorten the time from job post to first interview",
    highlight: "Built to parse CVs and schedule interviews automatically",
    client: "Concept brief: hiring platform for SMEs",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "GrowthDesk",
    description:
      "Business intelligence dashboard for multi-branch retail chains. Inventory tracking, POS integration, sales heatmaps by location, and automated low-stock alerts with supplier re-order workflows.",
    tags: ["Internal", "Analytics"],
    stack: ["Next.js", "Python", "Supabase", "Recharts"],
    liveUrl: "#",
    caseStudy: true,
    category: "internal",
    result: "Spot stockouts before they cost sales",
    highlight: "Built to pull sales from every branch's POS",
    client: "Concept brief: retail analytics dashboard",
    illustrative: true,
  },
  {
    image: "/placeholder.png",
    name: "PayLeaf",
    description:
      "Corporate expense management and virtual card platform. Finance teams issue virtual Naira cards to employees, set spend limits per category, and auto-reconcile with accounting software.",
    tags: ["Fintech", "Mobile"],
    stack: ["React Native", "Node.js", "Paystack", "PostgreSQL"],
    liveUrl: "#",
    caseStudy: true,
    category: "fintech",
    result: "Give finance teams control of every naira staff spend",
    highlight: "Built to issue a virtual card in minutes",
    client: "Concept brief: corporate expense platform",
    illustrative: true,
  },
];

/** Home page showcase — top 3 projects */
export const FEATURED_PROJECTS: Project[] = ALL_PROJECTS.slice(0, 3);
