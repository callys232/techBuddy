import type { ArtMotif, ArtPalette } from "@/components/art/GeoArt";

/**
 * Page content for every free tool: header copy, how the numbers are worked
 * out, FAQs (also emitted as FAQPage structured data) and related tools.
 *
 * Rule for this file: say only what is true. Methodology notes describe what
 * the tool actually does — no invented datasets, client counts or endorsements.
 */

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolPage {
  slug: string;
  /** Short name used in breadcrumbs, related cards and share text. */
  name: string;
  eyebrow: string;
  title: string;
  lead: string;
  /** Up to three quick facts shown as chips under the lead. */
  chips: string[];
  art: { motif: ArtMotif; palette: ArtPalette; label: string };
  method: string;
  /** Month the content and any rates were last checked. */
  updated: string;
  faqs: ToolFaq[];
  related: string[];
  category: "BusinessApplication" | "FinanceApplication" | "DeveloperApplication" | "UtilitiesApplication";
  /** Career tools live under Talent, not the main tools hub. */
  audience?: "career";
}

const UPDATED = "December 2026";

export const TOOL_PAGES: Record<string, ToolPage> = {
  "cost-estimator": {
    slug: "cost-estimator",
    name: "Cost Estimator",
    eyebrow: "Free tool · Planning",
    title: "How much will your build cost?",
    lead: "Pick what you're building, tick the features you need and choose a timeline. You'll see a Naira range straight away — no sign-up.",
    chips: ["About 2 minutes", "Instant Naira range", "No sign-up"],
    art: { motif: "estimate", palette: "electric", label: "₦ cost range" },
    method:
      "Each project type starts from the same ranges as our Pricing page. Every feature adds its typical cost, and the timeline you pick applies a rush premium or a longer-lead discount. It's a planning range, not a quote: design complexity, integrations and content can move the final price, which we fix in writing after a free call.",
    updated: UPDATED,
    faqs: [
      { q: "How accurate is this estimate?", a: "It's a range for planning and budgeting. Most projects land inside it, but your exact price depends on details like design, integrations and content. After a free call we give you a fixed price in writing." },
      { q: "Why is a mobile app more expensive than a website?", a: "Apps need two platforms (iOS and Android), app store submission, offline handling and push notifications. Building with one shared codebase keeps the cost down, but it's still more work than a website." },
      { q: "Can I pay in instalments?", a: "Yes. Every project is split into milestones and you pay as each one is delivered, never the whole amount upfront." },
    ],
    related: ["mvp-scope", "timeline-estimator", "build-vs-buy"],
    category: "BusinessApplication",
  },
  "timeline-estimator": {
    slug: "timeline-estimator",
    name: "Timeline Estimator",
    eyebrow: "Free tool · Planning",
    title: "How long will your build take?",
    lead: "Answer five questions about scope, design and your team. You get a phase-by-phase plan and three possible launch dates.",
    chips: ["About 3 minutes", "Phase-by-phase plan", "No sign-up"],
    art: { motif: "growth", palette: "sky", label: "Weeks to launch" },
    method:
      "A rule-based estimate. Each project type has typical phase lengths, and your answers add or remove time for the most common causes of overruns: unfinished designs, slow feedback and complex integrations. A formal quote includes contract milestone dates.",
    updated: UPDATED,
    faqs: [
      { q: "What usually makes projects run late?", a: "Missing designs or content, slow feedback rounds and third-party approvals (like payment provider onboarding). The estimator adds time for each one you tell it about." },
      { q: "Can you build faster?", a: "Often, by cutting scope rather than rushing. A smaller first version that launches sooner is usually better than a big one that launches late." },
      { q: "Do you commit to dates?", a: "Yes. Once scope is agreed, milestone dates go into the contract and you see progress every week." },
    ],
    related: ["cost-estimator", "mvp-scope", "stack-picker"],
    category: "BusinessApplication",
  },
  "stack-picker": {
    slug: "stack-picker",
    name: "Stack Picker",
    eyebrow: "Free tool · Planning",
    title: "What's the right tech stack for your product?",
    lead: "Four questions, one recommendation: hosting, database, sign-in and payments, with the reasoning behind each choice.",
    chips: ["About 1 minute", "4 questions", "No sign-up"],
    art: { motif: "quarters", palette: "violet", label: "Your tech stack" },
    method:
      "Recommendations come from a fixed set of production stacks our engineers use, matched to your answers about product type, scale, team and budget. They favour well-supported, affordable tools that work well on African networks and payment rails.",
    updated: UPDATED,
    faqs: [
      { q: "Is there one best stack?", a: "No. The right stack depends on what you're building, who will maintain it and your budget. The recommendation explains the trade-offs so you can decide." },
      { q: "Will I be locked in?", a: "We recommend mainstream, open tools so any competent developer can pick up the code later. You own every account and line of code." },
      { q: "Can you work with a stack I already have?", a: "Yes. We regularly take over existing projects and improve them rather than rewriting from scratch." },
    ],
    related: ["cost-estimator", "repo-health-scan", "timeline-estimator"],
    category: "DeveloperApplication",
  },
  "ndpr-checker": {
    slug: "ndpr-checker",
    name: "Data Protection Checker",
    eyebrow: "Free tool · Compliance",
    title: "Does your product meet Nigeria's data protection law?",
    lead: "Sixteen plain-English questions based on the Nigeria Data Protection Act 2023 (which replaced the NDPR). You get a score, your gaps and what to fix first.",
    chips: ["About 8 minutes", "16 questions", "No sign-up"],
    art: { motif: "rescue", palette: "forest", label: "Privacy score" },
    method:
      "Questions are based on the Nigeria Data Protection Act 2023 and the Nigeria Data Protection Commission's General Application and Implementation Directive (GAID) 2025, in force since September 2025. Each answer is weighted by how serious the gap is. This is a self-assessment for education, not legal advice; for a formal audit or filing, use a licensed Data Protection Compliance Organisation (DPCO).",
    updated: UPDATED,
    faqs: [
      { q: "Does the law apply to my business?", a: "If you collect or process personal data about people in Nigeria (names, phone numbers, emails, payment details), the Nigeria Data Protection Act almost certainly applies, whatever your size." },
      { q: "What happened to the NDPR?", a: "The Nigeria Data Protection Act 2023 replaced the NDPR 2019 as the main law, and the Nigeria Data Protection Commission (NDPC) took over from NITDA as the regulator. The NDPC's GAID 2025 sets out how the Act applies in practice." },
      { q: "Is this legal advice?", a: "No. It's a self-check to show where you stand. For a formal audit or an NDPC filing, work with a licensed DPCO." },
      { q: "Can you fix the gaps in my product?", a: "We can handle the technical side — consent flows, data deletion, access controls and secure storage — and work alongside your legal adviser on the paperwork." },
    ],
    related: ["free-audit", "premium-audit", "repo-health-scan"],
    category: "BusinessApplication",
  },
  "mvp-scope": {
    slug: "mvp-scope",
    name: "MVP Scope Generator",
    eyebrow: "Free tool · For founders",
    title: "What should your first version include?",
    lead: "Most founders build too much first time. Answer eight questions and get a prioritised list: what to build now, what can wait and what to skip.",
    chips: ["About 5 minutes", "8 questions", "No sign-up"],
    art: { motif: "stack", palette: "electric", label: "Phase 1 list" },
    method:
      "Recommendations come from hand-written rules, not an AI model. The rules reflect what slows real builds down in African markets — payment onboarding, patchy connectivity and multi-person sign-offs — and push everything non-essential to a later phase.",
    updated: UPDATED,
    faqs: [
      { q: "What is an MVP, really?", a: "The smallest version of your product that real customers can use and pay for, so you can learn what they actually want before spending more." },
      { q: "How small is too small?", a: "If it can't deliver the one core promise to a real user, it's too small. Everything else can wait for version two." },
      { q: "Can I price my scope?", a: "Yes — use 'Price this scope' on your result to open the cost estimator with your answers already filled in." },
    ],
    related: ["cost-estimator", "timeline-estimator", "pmf-score"],
    category: "BusinessApplication",
  },
  "build-vs-buy": {
    slug: "build-vs-buy",
    name: "Build vs Buy",
    eyebrow: "Free tool · Planning",
    title: "Should you build it, or buy a ready-made tool?",
    lead: "Compare three years of costs for a custom build against an off-the-shelf tool, with the break-even point and a clear recommendation.",
    chips: ["About 3 minutes", "3-year comparison", "No sign-up"],
    art: { motif: "quarters", palette: "jam", label: "3-year cost" },
    method:
      "Build costs use our published pricing ranges. Ready-made tool costs use typical public pricing for popular options in each category. Maintenance is set at 15% of the build cost per year. Your answers about customisation, team size and how long you'll use it decide the recommendation.",
    updated: UPDATED,
    faqs: [
      { q: "When does buying make more sense?", a: "When a ready-made tool does 80% of what you need, you have few users, or you need it working this week. Building pays off when the tool is core to how you make money." },
      { q: "Why include maintenance?", a: "Software needs updates, security fixes and hosting. Leaving it out makes building look cheaper than it is." },
      { q: "Can you customise a ready-made tool instead?", a: "Often, yes. Connecting or extending an existing tool can be the cheapest route, and we'll tell you if that's the case." },
    ],
    related: ["cost-estimator", "stack-picker", "mvp-scope"],
    category: "BusinessApplication",
  },
  "pmf-score": {
    slug: "pmf-score",
    name: "PMF Score",
    eyebrow: "Free tool · For founders",
    title: "Do you have product-market fit?",
    lead: "Ten honest questions on retention, growth, engagement and revenue. You get a score, the gaps holding you back and the one thing to do this week.",
    chips: ["About 4 minutes", "10 questions", "No sign-up"],
    art: { motif: "orbit", palette: "violet", label: "PMF score" },
    method:
      "Questions are adapted from Sean Ellis's product-market fit survey and widely used retention benchmarks. It's a self-assessment, not a survey of your users, so treat the score as a direction — the gaps and the suggested action are the useful part.",
    updated: UPDATED,
    faqs: [
      { q: "What's the Sean Ellis test?", a: "Ask your users how they'd feel if they could no longer use your product. If 40% or more say 'very disappointed', that's a strong sign of product-market fit." },
      { q: "Is a low score bad news?", a: "No — it's useful news. It tells you where to focus before spending more on marketing or new features." },
      { q: "Should I build more features to improve my score?", a: "Usually not. Most gaps are fixed by talking to users and improving the core experience, not by adding features." },
    ],
    related: ["mvp-scope", "business-plan-generator", "build-vs-buy"],
    category: "BusinessApplication",
  },
  "hire-rate-calculator": {
    slug: "hire-rate-calculator",
    name: "Hire Rate Calculator",
    eyebrow: "Free tool · Hiring",
    title: "What should you budget to hire in Nigeria?",
    lead: "Pick a role and seniority to see a realistic monthly range for the Lagos and Abuja market — a starting point for a job post or offer.",
    chips: ["About 15 seconds", "7 roles × 3 levels", "No sign-up"],
    art: { motif: "growth", palette: "forest", label: "Pay rates" },
    method:
      "A general market estimate for 2026, not a formal salary survey. Real offers vary with company stage, exact skills and whether the role is remote for a foreign employer, which usually pays more.",
    updated: UPDATED,
    faqs: [
      { q: "Are these gross or net figures?", a: "Treat them as gross monthly ranges before tax and pension deductions." },
      { q: "Why do remote roles pay more?", a: "Foreign employers often benchmark against their home market, so they can pay above local rates and still save money." },
      { q: "Hiring or outsourcing — which is cheaper?", a: "For ongoing work, hiring is usually cheaper long term. For a defined project, a team that's ready on day one is often cheaper overall. Our Build vs Buy calculator helps you compare." },
    ],
    related: ["build-vs-buy", "cost-estimator", "timeline-estimator"],
    category: "BusinessApplication",
  },
  "invoice-generator": {
    slug: "invoice-generator",
    name: "Invoice Generator",
    eyebrow: "Free tool · Getting paid",
    title: "Make a professional invoice in a minute.",
    lead: "Add your details and line items and download a clean PDF invoice. VAT-ready, multi-currency, no sign-up.",
    chips: ["About 1 minute", "PDF download", "No sign-up"],
    art: { motif: "pay", palette: "sun", label: "PDF invoice" },
    method:
      "Totals, VAT and discounts are calculated in your browser as you type. The PDF is generated from exactly what you entered; we don't keep a copy of your invoice.",
    updated: UPDATED,
    faqs: [
      { q: "Do I need an account?", a: "No. Fill it in, download the PDF and you're done." },
      { q: "Can I add VAT?", a: "Yes. Set the VAT rate and it's added to the total automatically." },
      { q: "Can customers pay straight from the invoice?", a: "Not from this free tool. We build invoicing with Paystack or Flutterwave payment links if you need it built into your own system." },
    ],
    related: ["fintech-fees-calculator", "qr-code-generator", "business-plan-generator"],
    category: "FinanceApplication",
  },
  "fintech-fees-calculator": {
    slug: "fintech-fees-calculator",
    name: "Paystack vs Flutterwave",
    eyebrow: "Free tool · Payments",
    title: "Paystack or Flutterwave: which costs you less?",
    lead: "The headline rates look alike, but flat fees, caps and free thresholds differ. Enter your amounts to see the real per-payment and monthly difference.",
    chips: ["About 30 seconds", "Local + international cards", "No sign-up"],
    art: { motif: "compare", palette: "forest", label: "Fee per sale" },
    method:
      "Uses each provider's publicly listed local and international card rates, including flat fees and caps. Providers change pricing without much notice, so confirm current rates on paystack.com and flutterwave.com before you decide.",
    updated: UPDATED,
    faqs: [
      { q: "Which is cheaper, Paystack or Flutterwave?", a: "It depends on your typical payment size and how many international cards you take. Enter your own numbers above to see the difference for your business." },
      { q: "Can I use both?", a: "Yes. Some businesses route payments through whichever provider is cheaper or more reliable at the time. We can build that switching for you." },
      { q: "Are there other costs?", a: "Possibly: transfer fees, chargebacks and currency conversion. The calculator covers card payment fees only." },
    ],
    related: ["invoice-generator", "cost-estimator", "downtime-cost-calculator"],
    category: "FinanceApplication",
  },
  "whatsapp-bot-builder": {
    slug: "whatsapp-bot-builder",
    name: "WhatsApp Bot Builder",
    eyebrow: "Free tool · Customers",
    title: "Design a WhatsApp bot, or a game that brings customers back.",
    lead: "Build an auto-reply menu, or run lucky dice, a quiz, a word of the day or a prize wheel. Play it in a live WhatsApp preview, then we put it live for you.",
    chips: ["5 templates", "Playable preview", "No sign-up"],
    art: { motif: "chat", palette: "forest", label: "Auto-reply menu" },
    method:
      "The preview runs in your browser and plays for real: real dice rolls, right and wrong answers, a scored word game. It only uses what the WhatsApp Business API can send (text, up to 3 reply buttons, images and GIFs), so what you see is what customers get. Nothing is sent to WhatsApp until you ask us to set it up.",
    updated: UPDATED,
    faqs: [
      { q: "Do I need the WhatsApp Business API?", a: "For automated menus that handle many customers at once, yes. The free WhatsApp Business app only supports simple greeting and away messages." },
      { q: "Can the games really run on WhatsApp?", a: "Yes. Each game uses reply buttons, typed answers, and images or GIFs, all of which WhatsApp supports. When it goes live we add one play per person per day and unique codes, so rewards can't be farmed." },
      { q: "Can the bot take payments?", a: "Yes. A bot can send a Paystack or Flutterwave payment link and confirm the order once it's paid." },
      { q: "What does it cost to run?", a: "Meta charges per conversation, plus hosting. We'll estimate this for your expected message volume before you commit." },
    ],
    related: ["qr-code-generator", "cost-estimator", "fintech-fees-calculator"],
    category: "BusinessApplication",
  },
  "qr-code-generator": {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    eyebrow: "Free tool · Getting found",
    title: "Make a QR code for anything.",
    lead: "Links, WiFi, WhatsApp chats, contact cards and more. Generate it instantly and download a PNG or SVG.",
    chips: ["Instant", "PNG or SVG", "No sign-up"],
    art: { motif: "quarters", palette: "sun", label: "Scan-ready QR" },
    method:
      "Codes are generated in your browser. They're static, so they never expire and don't route through our servers.",
    updated: UPDATED,
    faqs: [
      { q: "Do these QR codes expire?", a: "No. They're static codes that point straight to your content, so they work for as long as that content exists." },
      { q: "PNG or SVG?", a: "PNG for screens and social media; SVG for printing, because it stays sharp at any size." },
      { q: "Can I track scans?", a: "Not with static codes. Tracking needs a redirect link — something we can build into your website." },
    ],
    related: ["whatsapp-bot-builder", "invoice-generator", "name-generator"],
    category: "UtilitiesApplication",
  },
  "name-generator": {
    slug: "name-generator",
    name: "Name Generator",
    eyebrow: "Free tool · Starting out",
    title: "Find a name for your business.",
    lead: "Describe what you're building and get 12 name ideas with taglines, plus a quick domain availability check.",
    chips: ["About 30 seconds", "12 ideas", "No sign-up"],
    art: { motif: "orbit", palette: "jam", label: "Name ideas" },
    method:
      "Ideas are written by an AI model from your description. Domain checks are a quick lookup, not a guarantee — confirm with a registrar, and check CAC and trademark records before you commit.",
    updated: UPDATED,
    faqs: [
      { q: "Is the name free to use?", a: "Not necessarily. Check the CAC business name search and trademark records before registering or printing anything." },
      { q: "Is the domain really available?", a: "The check is a quick lookup. Confirm with a domain registrar before you buy." },
      { q: "What makes a good business name?", a: "Easy to say, easy to spell when heard, and not too close to a competitor's name." },
    ],
    related: ["business-plan-generator", "qr-code-generator", "mvp-scope"],
    category: "BusinessApplication",
  },
  "business-plan-generator": {
    slug: "business-plan-generator",
    name: "Business Plan Generator",
    eyebrow: "Premium tool · Starting out",
    title: "Turn your idea into a business plan.",
    lead: "Describe your idea and get a structured plan: the market, business model and go-to-market strategy, ready to edit and share.",
    chips: ["About 1 minute", "PDF download", "Premium"],
    art: { motif: "stack", palette: "sun", label: "Business plan" },
    method:
      "Plans are drafted by an AI model from what you describe. Treat it as a strong first draft: check the market figures and adjust the numbers to your own research before showing investors.",
    updated: UPDATED,
    faqs: [
      { q: "Is it ready to send to investors?", a: "It's a solid first draft. Check every figure and add your own research and traction before sharing it." },
      { q: "Why does it cost points?", a: "AI generation costs us money each time it runs. Points keep it affordable without a subscription." },
      { q: "Can you help build the product in the plan?", a: "Yes — start with a free quote or our MVP Scope Generator." },
    ],
    related: ["pmf-score", "name-generator", "mvp-scope"],
    category: "BusinessApplication",
  },
  "free-audit": {
    slug: "free-audit",
    name: "Free Website Audit",
    eyebrow: "Free · Instant",
    title: "Check your website in 10 seconds.",
    lead: "Enter your address. See what's hurting your site's security, Google ranking and speed, in plain English, with how to fix each one.",
    chips: ["About 10 seconds", "Google speed score", "No sign-up"],
    art: { motif: "rescue", palette: "jam", label: "Site check-up" },
    method:
      "Your homepage is fetched and about 25 checks run on it: HTTPS and the SSL certificate, security headers, title, description, link previews, headings, sitemap, broken links, image sizes and mobile setup. Speed comes from Google's PageSpeed Insights, including real Chrome-user data where Google has it. Each check is weighted by how much it matters, so a missing sitemap counts for less than having no HTTPS.",
    updated: UPDATED,
    faqs: [
      { q: "Is it really free?", a: "Yes. No sign-up and no email needed to see your results." },
      { q: "What can't an automated check see?", a: "Design, copy, how easy it is to buy or contact you, and your code. For that, ask for the free engineer review under your results." },
      { q: "Why is my score different from other tools?", a: "Every checker weighs things differently. We weight by impact on a small business: trust, Google and phone users first." },
      { q: "Do you need access to my site?", a: "No. Only public pages are checked, the same way a visitor or Google sees them." },
    ],
    related: ["premium-audit", "downtime-cost-calculator", "ndpr-checker"],
    category: "DeveloperApplication",
  },
  "premium-audit": {
    slug: "premium-audit",
    name: "Premium Audit",
    eyebrow: "Premium tool · Checking",
    title: "Your whole site checked, as a PDF you can hand over.",
    lead: "Everything in the free check, plus five more of your pages and a branded PDF with a fix list in priority order, ready to send to your developer.",
    chips: ["About 1 minute", "6 pages checked", "PDF fix list"],
    art: { motif: "automate", palette: "sky", label: "PDF fix list" },
    method:
      "The same weighted checks as the free audit run on your homepage, then up to five linked pages are checked for titles, descriptions, headings, mobile setup, weight and errors. The PDF lists every issue by priority with a plain-English fix.",
    updated: UPDATED,
    faqs: [
      { q: "How is this different from the free audit?", a: "The free audit checks your homepage and shows results on screen. Premium checks five more pages and gives you a branded PDF fix list you can share." },
      { q: "Do you need access to my site?", a: "No. Only public pages are checked." },
      { q: "Why does it cost points?", a: "Checking several pages and generating the report costs us money each time. Points keep it pay-as-you-go." },
    ],
    related: ["free-audit", "ndpr-checker", "repo-health-scan"],
    category: "DeveloperApplication",
  },
  "repo-health-scan": {
    slug: "repo-health-scan",
    name: "Repo Health Scan",
    eyebrow: "Free tool · Checking",
    title: "Is that GitHub repo still looked after?",
    lead: "Before you build on someone else's code, check it's still maintained, not archived or deprecated, properly licensed and not buried in unresolved issues.",
    chips: ["About 10 seconds", "Public repos", "No sign-up"],
    art: { motif: "automate", palette: "violet", label: "Repo score" },
    method:
      "A weighted score from how recently the repo was updated, whether it has a licence, and its open-issue backlog (pull requests excluded) relative to its popularity, read live from the public GitHub API. Archived repos are capped at 20 and repos whose README or description says they're deprecated at 35. It does not check security vulnerabilities, dependencies or code quality.",
    updated: UPDATED,
    faqs: [
      { q: "Does a high score mean the code is safe?", a: "No. It means the project looks maintained and usable. It doesn't check for security vulnerabilities, risky dependencies or code quality. For that, run `npm audit` (or your language's equivalent), check GitHub's security tab, or ask us for a code review." },
      { q: "Why does the licence matter?", a: "Without a licence you have no clear right to use the code in your product." },
      { q: "Can it scan private repos?", a: "No, only public ones. For private code, our engineers can review it under NDA." },
    ],
    related: ["stack-picker", "free-audit", "premium-audit"],
    category: "DeveloperApplication",
  },
  "downtime-cost-calculator": {
    slug: "downtime-cost-calculator",
    name: "Downtime Cost Calculator",
    eyebrow: "Free tool · Reliability",
    title: "What does an hour of downtime cost you?",
    lead: "\"We should have better uptime\" is easy to say and hard to prioritise — until you see the number. Work it out here.",
    chips: ["About 1 minute", "Revenue + team cost", "No sign-up"],
    art: { motif: "rescue", palette: "sky", label: "₦ lost per hour" },
    method:
      "Your monthly revenue is turned into an hourly figure, adjusted for how much your business depends on being online, plus your team's cost while things are down. It's a model, not a measurement of your systems.",
    updated: UPDATED,
    faqs: [
      { q: "Is lost revenue the only cost?", a: "No. Staff time, refunds, support load and lost trust all add up. The calculator includes team cost; trust is harder to put a number on." },
      { q: "How much downtime is normal?", a: "A well-run small product should be up more than 99.9% of the time — under about 45 minutes of downtime a month." },
      { q: "How do I reduce downtime?", a: "Monitoring that alerts you first, automatic backups and safer releases. Our DevOps service sets all three up." },
    ],
    related: ["free-audit", "premium-audit", "fintech-fees-calculator"],
    category: "BusinessApplication",
  },
  "resume-maker": {
    slug: "resume-maker",
    name: "Resume Maker",
    eyebrow: "Free tool · For your career",
    title: "Build a clean resume, free.",
    lead: "Fill in your details, pick a template and download a professional PDF. No watermarks.",
    chips: ["About 10 minutes", "PDF download", "No watermark"],
    art: { motif: "stack", palette: "sky", label: "CV in minutes" },
    method:
      "Your resume is built in your browser from what you type. Optional AI suggestions help tighten your wording; you decide what to keep.",
    updated: UPDATED,
    faqs: [
      { q: "Is it really free?", a: "Yes, including the PDF download, with no watermark." },
      { q: "Will it pass applicant tracking systems?", a: "The templates use simple, readable layouts that tracking systems handle well." },
      { q: "Are you hiring engineers?", a: "We match engineers to paid client projects. You can apply on our Talent page." },
    ],
    related: ["cover-letter-generator", "hire-rate-calculator"],
    category: "UtilitiesApplication",
    audience: "career",
  },
  "cover-letter-generator": {
    slug: "cover-letter-generator",
    name: "Cover Letter Generator",
    eyebrow: "Free tool · For your career",
    title: "Write a cover letter that fits the job.",
    lead: "Tell us the role and your strengths, and get a tailored cover letter to edit and send.",
    chips: ["About 1 minute", "PDF download", "Edit before sending"],
    art: { motif: "chat", palette: "violet", label: "Tailored letter" },
    method:
      "Letters are drafted by an AI model from the role and strengths you describe. Always edit the draft so it sounds like you and every claim is true.",
    updated: UPDATED,
    faqs: [
      { q: "Can I send it as it is?", a: "Edit it first. Add a specific detail about the company and make sure it sounds like you." },
      { q: "How long should a cover letter be?", a: "Three or four short paragraphs — under a page." },
      { q: "Are you hiring engineers?", a: "We match engineers to paid client projects. You can apply on our Talent page." },
    ],
    related: ["resume-maker", "hire-rate-calculator"],
    category: "UtilitiesApplication",
    audience: "career",
  },
};

export function getToolPage(slug: string): ToolPage {
  const page = TOOL_PAGES[slug];
  if (!page) throw new Error(`No tool page content for "${slug}"`);
  return page;
}
