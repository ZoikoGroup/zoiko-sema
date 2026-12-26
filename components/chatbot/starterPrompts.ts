/**
 * Page-aware starter cards (ZS-CB-WF-001 Phase 7). Page context selects
 * which fixed "Recommended" pair to show — it never feeds page HTML, form
 * values, query parameters, or any other page state into the assistant
 * itself (WF-05). Falls back to the homepage set for any route not listed.
 *
 * A card either sends a fixed `prompt` to the assistant, or navigates to a
 * real, known `href` (never a model-chosen destination).
 */

export type StarterIcon =
  | "calendar"
  | "headset"
  | "doc"
  | "star"
  | "help"
  | "person"
  | "shield"
  | "sparkles"
  | "chat";

export interface StarterCard {
  title: string;
  subtitle: string;
  icon: StarterIcon;
  prompt?: string;
  href?: string;
}

export interface StarterSection {
  label: string;
  cards: StarterCard[];
}

const JOIN_MEETING: StarterCard = {
  title: "Join a meeting",
  subtitle: "Find or join a meeting",
  icon: "calendar",
  prompt: "How do I join a meeting?",
};
const FIX_AV: StarterCard = {
  title: "Fix audio or video",
  subtitle: "Troubleshoot devices",
  icon: "headset",
  prompt: "I can't hear anyone in my meeting. How do I fix audio or video?",
};

const RECOMMENDED: Record<string, StarterCard[]> = {
  "/": [JOIN_MEETING, FIX_AV],
  "/pricing": [
    { title: "Compare plans", subtitle: "Find the right fit", icon: "doc", prompt: "Compare the Zoiko Sema plans" },
    { title: "AI on plans", subtitle: "Which plans include AI", icon: "sparkles", prompt: "Which plan includes AI?" },
  ],
  "/ai-meetings": [
    { title: "AI summaries", subtitle: "How meeting summaries work", icon: "sparkles", prompt: "How do AI meeting summaries work?" },
    JOIN_MEETING,
  ],
  "/messaging": [
    { title: "Channels & spaces", subtitle: "Organise team chat", icon: "chat", prompt: "How do channels and spaces work?" },
    { title: "Search & files", subtitle: "Find messages and files", icon: "doc", prompt: "How do search and file sharing work?" },
  ],
  "/compliance": [
    { title: "Data protection", subtitle: "How data is protected", icon: "shield", prompt: "How does Zoiko Sema protect my data?" },
    { title: "Admin controls", subtitle: "Policies and permissions", icon: "person", prompt: "What admin controls are available?" },
  ],
  "/customer-support": [
    { title: "Account help", subtitle: "Sign-in and account", icon: "person", prompt: "I need help with my account" },
    FIX_AV,
  ],
  "/help-center": [
    { title: "Account help", subtitle: "Sign-in and account", icon: "person", prompt: "I need help with my account" },
    FIX_AV,
  ],
};

const EXPLORE: StarterCard[] = [
  { title: "Plans & pricing", subtitle: "Compare and learn", icon: "doc", prompt: "Tell me about plans and pricing" },
  { title: "Sema features", subtitle: "Discover capabilities", icon: "star", prompt: "What can Zoiko Sema do?" },
];

const CONTACT: StarterCard[] = [
  { title: "Get support", subtitle: "Open a support case", icon: "help", href: "/customer-support" },
  { title: "Talk to sales", subtitle: "Speak with a specialist", icon: "person", href: "/contact-sales" },
];

export function starterSectionsForPath(pathname: string): StarterSection[] {
  return [
    { label: "Recommended", cards: RECOMMENDED[pathname] ?? RECOMMENDED["/"] },
    { label: "Explore", cards: EXPLORE },
    { label: "Contact", cards: CONTACT },
  ];
}

/**
 * Sensitive surfaces where the wireframe requires the widget to stay
 * hidden unless separately approved (WF-10): payment entry, password
 * reset, MFA challenge, credential entry. This marketing site (checked
 * 2026-09-30) has only /login among these today — payment, password
 * reset and MFA all live on the separate meet.zoikosema.com app, outside
 * this repo. /login is kept here since it's real and does collect
 * credentials; the list is intentionally easy to extend if this site
 * ever grows its own checkout/reset/MFA pages.
 */
const EXCLUDED_PATH_PREFIXES = ["/login"];

export function isChatExcludedOnPath(pathname: string): boolean {
  return EXCLUDED_PATH_PREFIXES.some((p) => pathname.startsWith(p));
}
