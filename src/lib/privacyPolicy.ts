/**
 * Builds a plain-English privacy policy for a Nigerian business, aligned with
 * the Nigeria Data Protection Act 2023 (NDPA) and the Nigeria Data Protection
 * Commission's General Application and Implementation Directive (GAID 2025).
 *
 * It's a starting template, not legal advice: the page says so, and the
 * policy itself tells the owner to have it reviewed.
 */

export const DATA_TYPES = [
  { id: "contact", label: "Names, phone numbers and email addresses", text: "your name, phone number and email address" },
  { id: "address", label: "Delivery or home addresses", text: "your delivery or home address" },
  { id: "payment", label: "Payments (through a payment provider)", text: "payment details, which are handled by our payment providers; we don't store your full card details" },
  { id: "account", label: "Account logins", text: "your account username and password (stored encrypted)" },
  { id: "usage", label: "How people use the site or app", text: "information about how you use our website or app, such as pages visited, device type and IP address" },
  { id: "location", label: "Location", text: "your approximate or precise location, when you allow it" },
  { id: "identity", label: "ID numbers (BVN, NIN, passport)", text: "identity numbers such as your BVN, NIN or passport number, where the law requires us to verify who you are" },
  { id: "cv", label: "CVs and job applications", text: "CVs, work history and other details you send when applying for a job" },
  { id: "health", label: "Health information", text: "health information you choose to share with us" },
] as const;

export const PURPOSES = [
  { id: "orders", label: "Deliver orders or services", text: "to provide the products and services you ask for, including delivery", basis: "to perform our contract with you" },
  { id: "support", label: "Customer support", text: "to answer your questions and handle complaints", basis: "to perform our contract with you, or our legitimate interest in serving customers well" },
  { id: "accounts", label: "Run customer accounts", text: "to create and manage your account", basis: "to perform our contract with you" },
  { id: "marketing", label: "Marketing messages", text: "to send you offers and news by email, SMS or WhatsApp", basis: "your consent, which you can withdraw at any time" },
  { id: "analytics", label: "Improve the site with analytics", text: "to understand how our website or app is used so we can improve it", basis: "our legitimate interest, or your consent where cookies require it" },
  { id: "fraud", label: "Prevent fraud", text: "to keep our services secure and prevent fraud", basis: "our legitimate interest and our legal obligations" },
  { id: "legal", label: "Meet legal and tax duties", text: "to keep records the law requires, such as tax and accounting records", basis: "our legal obligations" },
  { id: "hiring", label: "Hiring", text: "to assess job applications", basis: "steps you ask us to take before a contract, or our legitimate interest" },
] as const;

export const SERVICES = [
  { id: "paystack", label: "Paystack", text: "Paystack (payments)", abroad: false },
  { id: "flutterwave", label: "Flutterwave", text: "Flutterwave (payments)", abroad: false },
  { id: "google", label: "Google Analytics / Workspace", text: "Google (analytics, email and documents)", abroad: true },
  { id: "meta", label: "Meta (WhatsApp, Facebook, Instagram)", text: "Meta (WhatsApp Business, Facebook and Instagram)", abroad: true },
  { id: "email", label: "An email marketing tool", text: "our email marketing provider", abroad: true },
  { id: "hosting", label: "Cloud hosting (AWS, Vercel, etc.)", text: "our cloud hosting providers", abroad: true },
  { id: "logistics", label: "Delivery or logistics partners", text: "delivery and logistics partners", abroad: false },
  { id: "accounting", label: "Accountants and auditors", text: "our accountants, auditors and legal advisers", abroad: false },
] as const;

export interface PolicyInput {
  business: string;
  website: string;
  email: string;
  address: string;
  dpo: string;
  data: string[];
  purposes: string[];
  services: string[];
  cookies: boolean;
  children: boolean;
  retentionYears: number;
}

export interface PolicySection { heading: string; paragraphs: string[]; bullets?: string[] }

const pickText = <T extends { id: string; text: string }>(list: readonly T[], ids: string[]) => list.filter((x) => ids.includes(x.id));

export function buildPolicy(input: PolicyInput, today: string): PolicySection[] {
  const name = input.business.trim() || "[Business name]";
  const site = input.website.trim() || "[website]";
  const email = input.email.trim() || "[contact email]";
  const data = pickText(DATA_TYPES, input.data);
  const purposes = PURPOSES.filter((p) => input.purposes.includes(p.id));
  const services = SERVICES.filter((s) => input.services.includes(s.id));
  const abroad = services.some((s) => s.abroad);
  const sensitive = input.data.includes("health") || input.data.includes("identity");
  const years = Math.min(Math.max(Math.round(input.retentionYears) || 0, 1), 20);

  const sections: PolicySection[] = [
    {
      heading: "Privacy policy",
      paragraphs: [
        `Last updated: ${today}.`,
        `This policy explains how ${name} ("we", "us") collects and uses your personal data when you use ${site} or our services, and the rights you have under the Nigeria Data Protection Act 2023.`,
      ],
    },
    {
      heading: "Who we are",
      paragraphs: [
        `${name} is the data controller for the personal data described here.${input.address.trim() ? ` Our address is ${input.address.trim()}.` : ""} You can contact us about privacy at ${email}.`,
        ...(input.dpo.trim() ? [`Our Data Protection Officer is ${input.dpo.trim()}, reachable at the same address.`] : []),
      ],
    },
    {
      heading: "What we collect",
      paragraphs: [data.length ? "Depending on how you use our services, we may collect:" : "We collect only the information you give us when you contact us."],
      bullets: data.map((d) => d.text),
    },
  ];

  if (sensitive) {
    sections.push({
      heading: "Sensitive data",
      paragraphs: ["Some information, such as health details or identity numbers, needs extra protection. We collect it only when we need it and the law allows it, usually with your explicit consent, and we limit who in our team can see it."],
    });
  }

  sections.push(
    {
      heading: "Why we use it, and our legal basis",
      paragraphs: [purposes.length ? "We use your personal data only for these purposes:" : "We use your personal data to respond to you and provide our services."],
      bullets: purposes.map((p) => `${p.text[0].toUpperCase()}${p.text.slice(1)}. Legal basis: ${p.basis}.`),
    },
    {
      heading: "Who we share it with",
      paragraphs: [
        "We don't sell your personal data. We share it only with service providers who help us run our business, under contracts that require them to protect it, or when the law requires us to.",
      ],
      bullets: services.map((s) => s.text),
    },
  );

  if (abroad) {
    sections.push({
      heading: "Transfers outside Nigeria",
      paragraphs: ["Some of our providers store data outside Nigeria. When that happens, we make sure the transfer is allowed under the Nigeria Data Protection Act, for example because the country offers adequate protection or because the provider has agreed to contractual safeguards."],
    });
  }

  if (input.cookies) {
    sections.push({
      heading: "Cookies",
      paragraphs: ["Our website uses cookies: small files stored on your device. Essential cookies make the site work. We use analytics or marketing cookies only with your consent, and you can change your choice at any time in your browser settings or our cookie banner."],
    });
  }

  sections.push({
    heading: "How long we keep it",
    paragraphs: [`We keep personal data only as long as we need it for the purposes above, and for no more than ${years} year${years === 1 ? "" : "s"} after our last interaction with you, unless the law requires us to keep it longer (for example, tax records). After that we delete it or make it anonymous.`],
  });

  sections.push(
    {
      heading: "How we protect it",
      paragraphs: ["We use reasonable technical and organisational measures to protect your data, including access controls, encryption where appropriate, and training for staff who handle it. If a breach is likely to put your rights at risk, we'll report it to the Nigeria Data Protection Commission within 72 hours of becoming aware of it, and tell you without delay if the risk to you is high."],
    },
    {
      heading: "Your rights",
      paragraphs: [`Under the Nigeria Data Protection Act you have the right to:`],
      bullets: [
        "be told how your data is used (this policy)",
        "get a copy of the personal data we hold about you",
        "have inaccurate data corrected",
        "have your data deleted when we no longer have a good reason to keep it",
        "ask us to restrict how we use your data",
        "receive your data in a common format, or have it sent to another organisation",
        "object to our use of your data, including for direct marketing",
        "withdraw your consent at any time, without affecting what we did before",
        "not be subject to decisions made only by automated means that significantly affect you",
      ],
    },
    {
      heading: "How to use your rights or complain",
      paragraphs: [
        `Email ${email}. We may ask you to confirm who you are before acting on a request, and we'll respond without undue delay. Using your rights is free.`,
        "If you're unhappy with how we've handled your data, you can complain to the Nigeria Data Protection Commission (ndpc.gov.ng).",
      ],
    },
  );

  if (input.children) {
    sections.push({
      heading: "Children",
      paragraphs: ["We take extra care with data about anyone under 18. Where we need it, we ask for consent from a parent or guardian and check their age where we reasonably can."],
    });
  } else {
    sections.push({
      heading: "Children",
      paragraphs: ["Our services aren't meant for people under 18, and we don't knowingly collect their data. If you believe a child has given us data, contact us and we'll delete it."],
    });
  }

  sections.push({
    heading: "Changes to this policy",
    paragraphs: ["We'll update this policy when our practices change and show the new date at the top. If the changes are significant, we'll tell you before they take effect."],
  });

  return sections;
}

export function policyToText(sections: PolicySection[], markdown: boolean): string {
  return sections
    .map((s, i) => {
      const head = markdown ? `${i === 0 ? "#" : "##"} ${s.heading}` : s.heading.toUpperCase();
      const body = [...s.paragraphs, ...(s.bullets ?? []).map((b) => `${markdown ? "-" : "•"} ${b}`)].join("\n\n");
      return `${head}\n\n${body}`;
    })
    .join("\n\n");
}
