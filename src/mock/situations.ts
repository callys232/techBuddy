/**
 * The homepage is organised around the visitor's situation, not our service
 * catalogue. Each entry is written in the customer's words first ("you say"),
 * then what we'd build and what changes for them. Prices are the same
 * "from" figures as src/mock/services.ts — keep them in step.
 */

export interface Situation {
  id: string;
  /** What the visitor would actually say, in their words. */
  quote: string;
  /** One-line label for the hero picker. */
  short: string;
  /** The real cost of the problem, so they recognise it. */
  pain: string;
  /** What we'd build, in plain language. */
  fix: string;
  /** What's different for them afterwards. */
  outcomes: string[];
  startingFrom: string;
  service: { label: string; href: string };
  tool: { label: string; href: string };
}

export const SITUATIONS: Situation[] = [
  {
    id: "idea",
    short: "I have an idea but no tech team",
    quote: "I have an idea, but no one to build it.",
    pain: "Hiring a full team costs months and millions before you know if anyone will pay. Freelancers vanish halfway through.",
    fix: "We scope the smallest version of your product that can earn money, build it in short sprints, and hand you everything when it's done.",
    outcomes: [
      "A live product real customers can use — not a slide deck",
      "A written scope and fixed price before any work starts",
      "Your code, your accounts, your documentation",
    ],
    startingFrom: "from ₦200k",
    service: { label: "Web & mobile builds", href: "/services/web-development" },
    tool: { label: "Scope your MVP free", href: "/tools/mvp-scope" },
  },
  {
    id: "manual",
    short: "My business runs on WhatsApp & spreadsheets",
    quote: "Everything runs on WhatsApp, Excel and my memory.",
    pain: "Orders get lost in chats, staff copy numbers between sheets, and you can't take a day off without things breaking.",
    fix: "We turn the way you already work into a simple system — an ordering bot on WhatsApp, a dashboard for your team, or both.",
    outcomes: [
      "Orders, stock and customers in one place",
      "Customers served on WhatsApp, where they already are",
      "Hours back every week for you and your staff",
    ],
    startingFrom: "from ₦250k",
    service: { label: "WhatsApp & internal tools", href: "/services/whatsapp-api" },
    tool: { label: "Design a WhatsApp bot free", href: "/tools/whatsapp-bot-builder" },
  },
  {
    id: "payments",
    short: "I need to take payments properly",
    quote: "Customers want to pay, and it's harder than it should be.",
    pain: "Failed transfers, manual confirmation screenshots and fees you can't explain all leak money and trust.",
    fix: "We connect Paystack, Flutterwave, Stripe or crypto to your product, with automatic confirmation and reconciliation.",
    outcomes: [
      "Card, transfer, USSD and international payments",
      "Payments confirmed automatically — no screenshots",
      "Clear records your accountant can actually use",
    ],
    startingFrom: "from ₦350k",
    service: { label: "Payments & fintech", href: "/services/fintech-payments" },
    tool: { label: "Compare gateway fees free", href: "/tools/fintech-fees-calculator" },
  },
  {
    id: "rescue",
    short: "My app is broken or my developer disappeared",
    quote: "My developer disappeared and the app keeps breaking.",
    pain: "Every outage costs you sales, and nobody can tell you what's actually wrong or how long it will take to fix.",
    fix: "We audit what you have, tell you plainly what's broken and what it costs to fix, then stabilise it and keep it running.",
    outcomes: [
      "A plain-English report on the state of your product",
      "The urgent fixes done first, in priority order",
      "Monitoring and a maintenance plan so it stays fixed",
    ],
    startingFrom: "from ₦200k",
    service: { label: "Tech audit & rescue", href: "/services/tech-audit" },
    tool: { label: "Scan your GitHub repo free", href: "/tools/repo-health-scan" },
  },
  {
    id: "automate",
    short: "My team is buried in repetitive work",
    quote: "My team spends all day on work a computer should do.",
    pain: "Copying data, answering the same questions and writing the same reports — it's slow, error-prone and expensive.",
    fix: "We find the repetitive tasks worth automating and build AI and automation that handles them, with a person kept in the loop.",
    outcomes: [
      "Routine questions answered instantly, day or night",
      "Documents, reports and data entry handled automatically",
      "Your people freed up for the work that needs them",
    ],
    startingFrom: "from ₦400k",
    service: { label: "AI & automation", href: "/services/ai-integration" },
    tool: { label: "Build vs buy calculator", href: "/tools/build-vs-buy" },
  },
  {
    id: "growth",
    short: "My website doesn't bring in customers",
    quote: "We have a website, but it doesn't bring in customers.",
    pain: "A slow, hard-to-find site quietly sends your visitors to competitors — and you never hear from them.",
    fix: "We rebuild or tune your site for speed and search, and make the next step obvious for every visitor.",
    outcomes: [
      "A fast site that works on any phone and any connection",
      "Found on Google by people looking for what you sell",
      "Clear calls to action that turn visitors into enquiries",
    ],
    startingFrom: "from ₦200k",
    service: { label: "Websites & SEO", href: "/services/seo-growth" },
    tool: { label: "Audit your website free", href: "/tools/free-audit" },
  },
];

/** How an engagement runs, written as what the client gets at each step. */
export const PROCESS_STEPS = [
  {
    title: "Tell us the problem",
    body: "A free strategy call or a short quote form. Bring the problem, not a spec — working out what to build is our job.",
    youGet: "A plain-English plan",
  },
  {
    title: "Agree a fixed scope",
    body: "We write down exactly what we'll build, what it costs and when each part lands. Nothing starts until you're happy with it.",
    youGet: "A written scope and price",
  },
  {
    title: "Watch it come together",
    body: "We build in two-week sprints on a live link you can click through every week. You pay per milestone, as work is delivered.",
    youGet: "A weekly demo",
  },
  {
    title: "Launch and hand over",
    body: "We launch, train your team and hand over the code, accounts and documentation — then stay on for support.",
    youGet: "Full ownership",
  },
];

/** Commitments every engagement includes. Mirrors the FAQ answers — change both together. */
export const PROMISES = [
  {
    title: "A fixed price, in writing",
    body: "You get a written scope and a fixed price before any work starts. If we underestimated the work, that's on us, not you.",
  },
  {
    title: "Changes priced before, never after",
    body: "Want something new mid-build? We price it and you approve it before we touch it. No surprise invoices at the end.",
  },
  {
    title: "See progress every week",
    body: "A live link from week one that you can open on your phone, so you never wait months to find out what you're paying for.",
  },
  {
    title: "Pay as work is delivered",
    body: "Milestone-based payments. You pay for finished work, not promises.",
  },
  {
    title: "You own everything",
    body: "Code, repositories, hosting accounts and documentation are yours at handover. No lock-in.",
  },
  {
    title: "Support after launch",
    body: "Every project includes a post-launch support period, with maintenance plans if you want us to stay on.",
  },
  {
    title: "A reply within 24 hours",
    body: "We're in Lagos, on your time zone. Message us on WhatsApp or the form and a real person replies within a working day.",
  },
  {
    title: "Straight talk on fit",
    body: "If we're not the right team for your project, we'll say so in our first reply and point you somewhere better.",
  },
];
