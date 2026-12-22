export type BotOptionEffect =
  | "none"
  | "dice-1"
  | "dice-2"
  | "confetti"
  | "scratch"
  | "wordle"
  | "alert";

export interface BotOption {
  id: string;
  label: string;
  reply: string;
  /** Interactive animation/effect played in the live simulator when tapped */
  effect?: BotOptionEffect;
  /** Optional media banner asset displayed inside the bot reply bubble */
  asset?: string;
}

export interface BotFlow {
  businessName: string;
  welcomeMessage: string;
  welcomeAsset?: string;
  options: BotOption[];
  fallbackMessage: string;
  notificationsEnabled: boolean;
  notificationChannels?: {
    whatsapp: boolean;
    email: boolean;
  };
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const DEFAULT_BOT_FLOW: BotFlow = {
  businessName: "",
  welcomeMessage: "Hi! Welcome to {business}. Tap an option below to get started:",
  welcomeAsset: "/images/portfolio/whatsapp-commerce.jpg",
  options: [
    { id: uid(), label: "Our services", reply: "We offer web development, mobile apps, WhatsApp automation, and Paystack/Flutterwave payments.", effect: "none" },
    { id: uid(), label: "Get an instant quote", reply: "Great! Tell us a bit about your project and we'll send your estimate within 24 hours.", effect: "confetti" },
    { id: uid(), label: "Talk to a human", reply: "Sure — an engineer has been notified! Chat directly here: https://wa.me/2347070994391", effect: "alert" },
  ],
  fallbackMessage: "Sorry, I didn't understand that. Reply with a number from the menu above.",
  notificationsEnabled: true,
  notificationChannels: {
    whatsapp: true,
    email: true,
  },
};

export interface BotTemplate {
  id: string;
  name: string;
  icon: string;
  banner: string;
  category: "Business" | "Free Game" | "Paid Game";
  isPaid: boolean;
  tag: string;
  description: string;
  flow: BotFlow;
}

export const BOT_TEMPLATES: BotTemplate[] = [
  {
    id: "standard-business",
    name: "Business & Services",
    icon: "💼",
    banner: "/images/portfolio/whatsapp-commerce.jpg",
    category: "Business",
    isPaid: false,
    tag: "Free Standard",
    description: "Classic multi-option welcome menu with quotes, automated payment links, and instant human routing.",
    flow: DEFAULT_BOT_FLOW,
  },
  {
    id: "lucky-dice",
    name: "Lucky Dice Roll & Win",
    icon: "🎲",
    banner: "/images/games/lucky-dice-banner.svg",
    category: "Free Game",
    isPaid: false,
    tag: "Free Game",
    description: "Interactive rolling dice game with live randomized rolls, clatter audio, confetti pops, and promo vouchers.",
    flow: {
      businessName: "Lucky Dice & Rewards 🎲",
      welcomeAsset: "/images/games/lucky-dice-banner.svg",
      welcomeMessage: "🎲 Welcome to *{business}*!\n\nRoll the virtual dice to win instant discounts on your next project. Tap an action below:",
      options: [
        { id: uid(), label: "Roll 1 Die (Instant 10% Off)", reply: "🎲 *Rolled a {roll}!* 🎉 Congratulations! Your 10% discount promo code is: *LUCKY10*. Valid for 48 hours.", effect: "dice-1" },
        { id: uid(), label: "Roll Double Dice (Jackpot ₦10,000 Off)", reply: "🎲🎲 *Rolled {roll}! JACKPOT!* 🏆 You unlocked ₦10,000 off any web/mobile project. Use voucher code: *JACKPOT66*.", effect: "dice-2" },
        { id: uid(), label: "Claim My Prize with an Engineer", reply: "👨‍💻 An engineer has been notified! Send your winning voucher to claim your discount: https://wa.me/2347070994391", effect: "alert" },
      ],
      fallbackMessage: "Tap 1 or 2 to roll the dice, or 3 to speak with an engineer!",
      notificationsEnabled: true,
      notificationChannels: { whatsapp: true, email: true },
    },
  },
  {
    id: "trivia-challenge",
    name: "Trivia Quiz Challenge",
    icon: "🧠",
    banner: "/images/games/whatsapp-game-engine.svg",
    category: "Free Game",
    isPaid: false,
    tag: "Free Game",
    description: "Daily interactive quiz with automated scoring, celebratory confetti pops, and viral friend challenges.",
    flow: {
      businessName: "Daily Tech Trivia 🧠",
      welcomeAsset: "/images/games/whatsapp-game-engine.svg",
      welcomeMessage: "🎮 Welcome to *{business}*!\n\nTest your knowledge, earn points, and climb the leaderboard! Tap an answer below:",
      options: [
        { id: uid(), label: "What does HTTP stand for?", reply: "✅ Correct! *HyperText Transfer Protocol*. You earned +10 points! Tap option 4 to see the leaderboard.", effect: "confetti" },
        { id: uid(), label: "Which port does HTTPS default to?", reply: "🎯 Spot on! *Port 443*. Secure SSL encryption enabled. +10 points!", effect: "confetti" },
        { id: uid(), label: "Who created Linux in 1991?", reply: "🐧 Bingo! *Linus Torvalds*. Open-source mastermind! +10 points!", effect: "confetti" },
        { id: uid(), label: "🏆 View Leaderboard & Score", reply: "👑 *Today's Top Scorers:*\n1. Caleb J. — 30 pts\n2. Sarah M. — 20 pts\n3. You — 30 pts! 🎉\n\nShare this bot with friends to challenge them!", effect: "confetti" },
      ],
      fallbackMessage: "Reply with a number (1-4) to pick your trivia answer or check your score!",
      notificationsEnabled: true,
      notificationChannels: { whatsapp: true, email: true },
    },
  },
  {
    id: "whatsapp-wordle",
    name: "WhatsApp Wordle Challenge",
    icon: "🟩",
    banner: "/images/games/whatsapp-game-engine.svg",
    category: "Paid Game",
    isPaid: true,
    tag: "Paid Layer",
    description: "Viral 5-letter word puzzle directly on WhatsApp with 3D flipping tiles (🟩🟨⬛) and daily streaks.",
    flow: {
      businessName: "WhatsApp Wordle 🟩",
      welcomeAsset: "/images/games/whatsapp-game-engine.svg",
      welcomeMessage: "🟩 Welcome to *{business}*!\n\nGuess the secret 5-letter tech word in 6 attempts. Tap an attempt below:",
      options: [
        { id: uid(), label: "Attempt 1: Guess 'REACT'", reply: "• 'R' is in the exact right spot!\n• 'E' is in the word but wrong spot.\n• 5 attempts remaining!", effect: "wordle" },
        { id: uid(), label: "Attempt 2: Guess 'RESET'", reply: "🎉 *SOLVED IN 2 ATTEMPTS!* 🏆\nWord was: *RESET*\n\nYour streak: 7 days 🔥 Share your grid with friends!", effect: "wordle" },
        { id: uid(), label: "View Today's Leaderboard", reply: "📊 *Today's Global Top Players:*\n🥇 Alex K. (2 tries)\n🥈 Caleb J. (2 tries)\n🥉 Chidi E. (3 tries)\n\nNew puzzle refreshes at midnight UTC!", effect: "confetti" },
      ],
      fallbackMessage: "Send your 5-letter guess or tap 3 to view the leaderboard!",
      notificationsEnabled: true,
      notificationChannels: { whatsapp: true, email: true },
    },
  },
  {
    id: "airtime-giveaway",
    name: "Airtime Scratch & Win",
    icon: "🎟️",
    banner: "/images/games/lucky-dice-banner.svg",
    category: "Paid Game",
    isPaid: true,
    tag: "Paid Layer",
    description: "Interactive foil scratch-card reveal where players uncover instant single-use airtime PINs.",
    flow: {
      businessName: "Airtime Scratch & Win 🎟️",
      welcomeAsset: "/images/games/lucky-dice-banner.svg",
      welcomeMessage: "🎁 Welcome to *{business}*!\n\nScratch a card below to reveal an instant ₦1,000 Airtime PIN!",
      options: [
        { id: uid(), label: "Scratch MTN Voucher Card", reply: "🎉 *MTN Nigeria (₦1,000)* unlocked!\nStatus: Single-Use Claimed ✅", effect: "scratch" },
        { id: uid(), label: "Scratch Airtel Voucher Card", reply: "🎉 *Airtel Nigeria (₦1,000)* unlocked!\nStatus: Single-Use Claimed ✅", effect: "scratch" },
        { id: uid(), label: "Confirm Redemption on WhatsApp", reply: "📲 Click below to confirm your voucher with our support desk: https://wa.me/2347070994391", effect: "alert" },
      ],
      fallbackMessage: "Tap 1 or 2 to scratch a card, or 3 to chat with customer support!",
      notificationsEnabled: true,
      notificationChannels: { whatsapp: true, email: true },
    },
  },
  {
    id: "cyber-rpg",
    name: "Cyberpunk Quest RPG",
    icon: "⚔️",
    banner: "/images/portfolio/saas-dashboard.jpg",
    category: "Paid Game",
    isPaid: true,
    tag: "Paid Layer",
    description: "Branching choose-your-own-adventure interactive story game with hacker quests and alert triggers.",
    flow: {
      businessName: "Neo-Lagos Cyber Quest ⚔️",
      welcomeAsset: "/images/portfolio/saas-dashboard.jpg",
      welcomeMessage: "🌃 Welcome to *{business}*!\n\nYou are an ethical hacker in Neo-Lagos. An urgent terminal alert flashes: 'CRITICAL INTRUSION IN MAINFRAME'. What is your move?",
      options: [
        { id: uid(), label: "Trace Intrusion IP", reply: "🔍 *Tracing...* Packet routed through an offshore proxy. You locate the server! Tap option 2 to counter-attack.", effect: "alert" },
        { id: uid(), label: "Deploy Zero-Day Countermeasure", reply: "⚡ *Countermeasure fired!* Tunnel collapsed. Recovered 2.4 GB of encrypted credentials! (+150 XP, Level 3 Secured 🛡️)", effect: "confetti" },
        { id: uid(), label: "Call HQ Emergency Backup", reply: "📞 Dispatch contacted. Cybersecurity reinforcement deployed to protect your cloud infrastructure!", effect: "alert" },
      ],
      fallbackMessage: "Your terminal is waiting for instructions. Tap 1, 2, or 3 to make your choice!",
      notificationsEnabled: true,
      notificationChannels: { whatsapp: true, email: true },
    },
  },
];
