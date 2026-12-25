/**
 * WhatsApp bot flows: a plain auto-reply menu, or one of four small games a
 * business can run on WhatsApp to bring customers back.
 *
 * Everything the simulator shows is something the WhatsApp Business API can
 * really send: text, up to 3 reply buttons, and images or GIFs. The games are
 * played for real here (real dice, real answers), never scripted.
 */

export type TemplateId = "menu" | "dice" | "trivia" | "word" | "wheel";

export interface BotOption {
  id: string;
  label: string;
  reply: string;
}

export type DiceRule = "six" | "five-plus" | "double" | "double-six" | "ten-plus";

export interface DiceGame {
  dice: 1 | 2;
  rule: DiceRule;
  /** Code the winner shows or types at checkout. Set by the business. */
  rewardCode: string;
  winMessage: string;
  loseMessage: string;
}

export interface TriviaQuestion {
  id: string;
  q: string;
  answers: [string, string, string];
  correct: 0 | 1 | 2;
}

export interface TriviaGame {
  questions: TriviaQuestion[];
  /** Correct answers needed to win. */
  passMark: number;
  rewardCode: string;
}

export interface WordGame {
  /** Five letters, A–Z. */
  secret: string;
  rewardCode: string;
}

export interface WheelPrize {
  id: string;
  label: string;
  /** Relative chance, 1–10. */
  weight: number;
  /** Whether landing here is a win (shows the code). */
  win: boolean;
}

export interface WheelGame {
  prizes: WheelPrize[];
  rewardCode: string;
}

export interface BotFlow {
  template: TemplateId;
  businessName: string;
  welcomeMessage: string;
  options: BotOption[];
  fallbackMessage: string;
  dice: DiceGame;
  trivia: TriviaGame;
  word: WordGame;
  wheel: WheelGame;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const TEMPLATES: { id: TemplateId; name: string; tag: string; blurb: string; welcome: string }[] = [
  { id: "menu", name: "Auto-reply menu", tag: "Business", blurb: "Answer the usual questions instantly: services, prices, hours, a human.",
    welcome: "Hi! Welcome to {business}. How can we help?" },
  { id: "dice", name: "Lucky dice", tag: "Game", blurb: "Customers roll for a discount. You choose the odds and the reward.",
    welcome: "Welcome to {business}! 🎲 Roll the dice for a chance to win a discount." },
  { id: "trivia", name: "Quick quiz", tag: "Game", blurb: "A 3–5 question quiz about your brand or products. Pass it, get a reward.",
    welcome: "Welcome to the {business} quiz! Answer 3 quick questions to win a treat." },
  { id: "word", name: "Word of the day", tag: "Game", blurb: "Guess the 5-letter word in 6 tries, Wordle-style. A reason to come back daily.",
    welcome: "Welcome to {business}'s word of the day! Guess the 5-letter word in 6 tries. Type your first guess." },
  { id: "wheel", name: "Spin to win", tag: "Game", blurb: "A prize wheel. You set the prizes and how likely each one is.",
    welcome: "Welcome to {business}! 🎡 Spin the wheel to see what you win today." },
];

export const DEFAULT_BOT_FLOW: BotFlow = {
  template: "menu",
  businessName: "",
  welcomeMessage: TEMPLATES[0].welcome,
  options: [
    { id: uid(), label: "Our services", reply: "We offer web development, mobile apps and WhatsApp automation. Ask us anything!" },
    { id: uid(), label: "Prices", reply: "Websites start from ₦200k. Tell us what you need and we'll send a fixed quote." },
    { id: uid(), label: "Talk to a human", reply: "Sure, someone from the team will reply here shortly." },
  ],
  fallbackMessage: "Sorry, I didn't catch that. Tap one of the buttons, or type menu.",
  dice: {
    dice: 2,
    rule: "double",
    rewardCode: "LUCKY10",
    winMessage: "You rolled a double! 🎉 Here's 10% off your next order.",
    loseMessage: "No luck this time. Come back tomorrow for another roll!",
  },
  trivia: {
    questions: [
      { id: uid(), q: "Which city are we based in?", answers: ["Abuja", "Lagos", "Port Harcourt"], correct: 1 },
      { id: uid(), q: "How fast do we deliver in town?", answers: ["Same day", "In a week", "In a month"], correct: 0 },
      { id: uid(), q: "Which of these do we NOT sell?", answers: ["Cakes", "Cupcakes", "Car tyres"], correct: 2 },
    ],
    passMark: 2,
    rewardCode: "QUIZ500",
  },
  word: { secret: "BREAD", rewardCode: "WORD5" },
  wheel: {
    prizes: [
      { id: uid(), label: "10% off", weight: 3, win: true },
      { id: uid(), label: "Free delivery", weight: 3, win: true },
      { id: uid(), label: "No prize", weight: 5, win: false },
      { id: uid(), label: "Free cupcake", weight: 1, win: true },
    ],
    rewardCode: "SPIN-WIN",
  },
};

/* ── Game rules (pure, so they're easy to trust and test) ────────────────── */

export const DICE_RULES: { id: DiceRule; label: string; dice: 1 | 2; odds: number }[] = [
  { id: "six", label: "Roll a 6", dice: 1, odds: 1 / 6 },
  { id: "five-plus", label: "Roll a 5 or 6", dice: 1, odds: 2 / 6 },
  { id: "double", label: "Roll a double (any pair)", dice: 2, odds: 6 / 36 },
  { id: "ten-plus", label: "Total of 10 or more", dice: 2, odds: 6 / 36 },
  { id: "double-six", label: "Double six", dice: 2, odds: 1 / 36 },
];

export const rollDie = () => 1 + Math.floor(Math.random() * 6);

export function diceWins(rule: DiceRule, faces: number[]): boolean {
  const [a, b = 0] = faces;
  switch (rule) {
    case "six": return a === 6;
    case "five-plus": return a >= 5;
    case "double": return faces.length === 2 && a === b;
    case "double-six": return a === 6 && b === 6;
    case "ten-plus": return a + b >= 10;
  }
}

export type TileState = "hit" | "near" | "miss";

/** Wordle scoring, handling repeated letters correctly. */
export function scoreGuess(guess: string, secret: string): TileState[] {
  const g = guess.toUpperCase().split("");
  const s = secret.toUpperCase().split("");
  const out: TileState[] = g.map(() => "miss");
  const left: Record<string, number> = {};
  g.forEach((ch, i) => {
    if (ch === s[i]) out[i] = "hit";
    else left[s[i]] = (left[s[i]] ?? 0) + 1;
  });
  g.forEach((ch, i) => {
    if (out[i] !== "hit" && left[ch]) {
      out[i] = "near";
      left[ch]--;
    }
  });
  return out;
}

/** Index of a prize, chosen by weight. */
export function spinWheel(prizes: WheelPrize[]): number {
  const total = prizes.reduce((s, p) => s + Math.max(0, p.weight), 0);
  let r = Math.random() * total;
  for (let i = 0; i < prizes.length; i++) {
    r -= Math.max(0, prizes[i].weight);
    if (r < 0) return i;
  }
  return prizes.length - 1;
}

export const pctText = (p: number) => `${Math.round(p * 100)}%`;
