"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, AudioLines, Bell, Boxes, BriefcaseBusiness, Building2, Calendar, CalendarCheck,
  ChartColumnIncreasing, CircleCheck, Clapperboard, ClipboardCheck, CodeXml, Cpu, Crown, Database,
  DatabaseBackup, Download, FileSearch, FileText, Folder, Globe, GraduationCap, Headset, Heart, IdCard, Landmark, Laptop,
  Layers, LayoutGrid, List, ListChecks, ListVideo, LockKeyhole, Mail, MessageCircle, MessageSquareText, Monitor,
  Network, NotebookPen, Phone, Plug, Podcast, Search, Settings, ShieldCheck, ShieldUser, SlidersHorizontal,
  Sparkle, SquareCheck, SquarePen, SquarePlus, Store, User, UserLock, Users, UsersRound, Video, type LucideIcon,
} from "lucide-react";
import MeetingMockup from "@/components/home/MeetingMockup";

/* ---------------- Nav data ---------------- */

type NavChild = { label: string; href: string; desc?: string };
type NavItem = { title: string; url: string; children?: NavChild[] };

type MegaColumn = { label: string; items: { label: string; href: string; icon: LucideIcon }[] };

/* Products mega menu — also feeds the mobile accordion */
const productColumns: MegaColumn[] = [
  {
    label: "Communicate",
    items: [
      { label: "Meetings", href: "/video-meetings", icon: Video },
      { label: "Messaging", href: "/messaging", icon: MessageCircle },
      { label: "Audio & Video Calls", href: "/audio-calls", icon: Phone },
      { label: "Channels & Spaces", href: "/channels-spaces", icon: Users },
      { label: "Meeting Clips", href: "/meeting-to-summary", icon: Clapperboard },
    ],
  },
  {
    label: "Collaborate",
    items: [
      { label: "Whiteboards", href: "/team-collaboration", icon: SquarePen },
      { label: "Sema Docs", href: "/documents", icon: FileText },
      { label: "Sema Notes", href: "/sema-notes", icon: NotebookPen },
      { label: "Files & Sharing", href: "/files", icon: Folder },
      { label: "Sema Search", href: "/search", icon: Search },
    ],
  },
  {
    label: "Organize & Execute",
    items: [
      { label: "Sema Mail", href: "/sema-mail", icon: Mail },
      { label: "Sema Calendar", href: "/calendar", icon: Calendar },
      { label: "Tasks & Decisions", href: "/tasks", icon: SquareCheck },
      { label: "Follow-Ups", href: "/client-call-follow-up", icon: Bell },
    ],
  },
];

const productFeatured = {
  title: "One connected workspace.",
  image: "/navbar/products-team-laptop.webp",
  imageAlt: "Three colleagues smiling at a laptop together",
  ctaText: "Explore all products",
  ctaHref: "/products",
};

/* Sema AI mega menu — also feeds the mobile accordion */
const semaAiColumns: MegaColumn[] = [
  {
    label: "AI Intelligence",
    items: [
      { label: "Sema AI Overview", href: "/sema-ai", icon: Layers },
      { label: "AI Meeting Summaries", href: "/ai-meetings", icon: ListVideo },
      { label: "AI Transcription", href: "/meeting-to-summary", icon: AudioLines },
      { label: "AI Notes & Search", href: "/sema-notes", icon: Search },
      { label: "Sema Agent", href: "/sema-ai", icon: Sparkle },
    ],
  },
  {
    label: "Agentic Collaboration",
    items: [
      { label: "Meeting Steward", href: "/meeting-to-work", icon: CalendarCheck },
      { label: "Live AI Studio", href: "/sema-ai", icon: Podcast },
      { label: "Action Items & Follow-Ups", href: "/client-call-follow-up", icon: SquareCheck },
      { label: "Action Review Queue", href: "/tasks", icon: List },
      { label: "Work Graph", href: "/workforce-truth", icon: Network },
    ],
  },
  {
    label: "Responsible AI",
    items: [
      { label: "AI Governance", href: "/responsive-ai", icon: ShieldCheck },
      { label: "AI Privacy & Security", href: "/privacy-data-protection", icon: LockKeyhole },
      { label: "Human Oversight", href: "/responsive-ai", icon: Users },
      { label: "AI Availability & Plan Eligibility", href: "/pricing", icon: Layers },
    ],
  },
];

const semaAiFeatured = {
  title: "From intelligence to action.",
  ctaText: "Discover Sema AI",
  ctaHref: "/sema-ai",
};

/* Solutions mega menu — also feeds the mobile accordion */
const solutionColumns: MegaColumn[] = [
  {
    label: "By Organization",
    items: [
      { label: "Individuals", href: "/individual-productivity", icon: User },
      { label: "Freelancers & Consultants", href: "/freelancer-workflows", icon: UsersRound },
      { label: "Small Businesses", href: "/business-communication", icon: Store },
      { label: "Growing Teams", href: "/Personal-to-team", icon: UsersRound },
      { label: "Large Enterprises", href: "/enterprise", icon: Building2 },
      { label: "Nonprofits & Associations", href: "/solutions", icon: Heart },
    ],
  },
  {
    label: "By Industry",
    items: [
      { label: "Education", href: "/education", icon: GraduationCap },
      { label: "Healthcare", href: "/healthcare", icon: SquarePlus },
      { label: "Financial Services", href: "/financial-services", icon: Database },
      { label: "Professional Services", href: "/solutions", icon: BriefcaseBusiness },
      { label: "Technology", href: "/solutions", icon: Cpu },
      { label: "Government & Public Sector", href: "/government", icon: Landmark },
    ],
  },
  {
    label: "By Department",
    items: [
      { label: "Executive Leadership", href: "/department-solutions", icon: Crown },
      { label: "Sales & Marketing", href: "/marketing", icon: ChartColumnIncreasing },
      { label: "Human Resources", href: "/department-solutions", icon: UsersRound },
      { label: "Customer Service", href: "/customer-support", icon: Headset },
      { label: "IT & Operations", href: "/department-solutions", icon: Layers },
      { label: "Project Management", href: "/project-management", icon: ClipboardCheck },
    ],
  },
  {
    label: "By Use Case",
    items: [
      { label: "Hybrid & Remote Work", href: "/use-cases/remote-hybrid-work", icon: Laptop },
      { label: "Team Collaboration", href: "/team-collaboration", icon: UsersRound },
      { label: "Client Communication", href: "/client-call-follow-up", icon: MessageSquareText },
      { label: "Meeting-to-Action Workflows", href: "/meeting-to-work", icon: CircleCheck },
      { label: "Decision Tracking", href: "/team-decision-tracking", icon: ListChecks },
      { label: "Regulated Communication", href: "/regulated-workflows", icon: ShieldCheck },
    ],
  },
];

/* Integrations mega menu — also feeds the mobile accordion */
const zoikoEcosystem: { label: string; desc: string; href: string; icon: LucideIcon }[] = [
  { label: "ZoikoTime", desc: "Workforce intelligence", href: "/zoikotime", icon: Calendar },
  { label: "Zoiko Mail", desc: "Business correspondence", href: "https://zoikomail.com/", icon: Mail },
  { label: "ZoikoiD", desc: "Identity & trust", href: "/zoiko-group", icon: IdCard },
  { label: "Zoiko Local", desc: "Business telephony", href: "/zoiko-group", icon: Phone },
];

const integrationColumns: MegaColumn[] = [
  {
    label: "Apps & Developers",
    items: [
      { label: "Integrations Directory", href: "/integration-scalability", icon: LayoutGrid },
      { label: "Calendar Integrations", href: "/calendar", icon: Calendar },
      { label: "Identity Integrations", href: "/zoikotime-integrations", icon: UserLock },
      { label: "Developer Documentation", href: "/developer-docs", icon: CodeXml },
      { label: "API Integrations", href: "/developer-docs#api-families", icon: Layers },
      { label: "Custom Integrations", href: "/contact-sales", icon: SlidersHorizontal },
    ],
  },
];

const integrationsFeatured = {
  title: "Connect the tools you work with.",
  image: "/navbar/integrations-team-laptop.webp",
  imageAlt: "Two colleagues smiling at a laptop together",
  ctaText: "Explore integrations",
  ctaHref: "/integration-scalability",
};

/* Enterprise mega menu — also feeds the mobile accordion */
const enterpriseColumns: MegaColumn[] = [
  {
    label: "Enterprise Platform",
    items: [
      { label: "Enterprise Overview", href: "/enterprise", icon: Layers },
      { label: "Business Administration", href: "/teams-and-groups", icon: BriefcaseBusiness },
      { label: "Admin Console", href: "/admin-console", icon: Monitor },
      { label: "Identity & Access Management", href: "/security-compliance", icon: ShieldUser },
      { label: "Deployment & Onboarding", href: "/contact-sales", icon: Boxes },
      { label: "Sema Tracker", href: "/insights-analytics", icon: ChartColumnIncreasing },
    ],
  },
  {
    label: "Security & Governance",
    items: [
      { label: "Security & Trust Center", href: "/trust-center", icon: ShieldCheck },
      { label: "Data Privacy", href: "/privacy-data-protection", icon: Database },
      { label: "AI Governance", href: "/responsive-ai", icon: Cpu },
      { label: "Audit & Reporting", href: "/compliance-audit", icon: FileSearch },
      { label: "Data Retention", href: "/privacy", icon: DatabaseBackup },
      { label: "Data Residency", href: "/trust-center", icon: Globe },
    ],
  },
  {
    label: "Enterprise Services",
    items: [
      { label: "Enterprise Support", href: "/customer-support", icon: Headset },
      { label: "Implementation Services", href: "/contact-sales", icon: Settings },
      { label: "Integration Services", href: "/integration-scalability", icon: Plug },
      { label: "Procurement & Licensing", href: "/contact-sales", icon: FileText },
      { label: "Volume Pricing", href: "/pricing", icon: Layers },
    ],
  },
];

const enterpriseFeatured = {
  title: "Built for organizations that need control.",
  image: "/navbar/enterprise-meeting.webp",
  imageAlt: "Four colleagues in business dress talking around a meeting table",
  ctaText: "Request a Demo",
  ctaHref: "/get-a-demo",
};

const menuItems: NavItem[] = [
  {
    title: "Products",
    url: "/products",
    children: productColumns.flatMap((col) => col.items.map(({ label, href }) => ({ label, href }))),
  },
  {
    title: "Sema AI",
    url: "/sema-ai",
    children: semaAiColumns.flatMap((col) => col.items.map(({ label, href }) => ({ label, href }))),
  },
  {
    title: "Solutions",
    url: "/solutions",
    children: solutionColumns.flatMap((col) => col.items.map(({ label, href }) => ({ label, href }))),
  },
  {
    title: "Enterprise",
    url: "/enterprise",
    children: enterpriseColumns.flatMap((col) => col.items.map(({ label, href }) => ({ label, href }))),
  },
  {
    title: "Integrations",
    url: "/integration-scalability",
    children: [
      ...zoikoEcosystem.map(({ label, href }) => ({ label, href })),
      ...integrationColumns.flatMap((col) => col.items.map(({ label, href }) => ({ label, href }))),
    ],
  },
  {
    title: "Resources",
    url: "/resources",
    children: [
      { label: "Blog", href: "/blog", desc: "Insights, updates, and best practices from the Zoiko Sema team." },
      { label: "Guides & Tutorials", href: "/guides-and-tutorials", desc: "Step-by-step guides to help your team succeed." },
      { label: "Webinars & Events", href: "/webinars", desc: "Live sessions, recordings, and on-demand content." },
      { label: "White Papers", href: "/resources/white-papers", desc: "In-depth research and industry reports." },
      { label: "Help Center", href: "/help-center", desc: "Get answers to common questions and issues." },
      { label: "Community", href: "/community", desc: "Connect with other Sema users and experts." },
      { label: "API & Developer Docs", href: "/developer-docs", desc: "Integrate Sema with your tools and workflows." },
      { label: "Status & Uptime", href: "/status", desc: "Real-time system status and performance." },
      { label: "About Zoiko Sema", href: "/about", desc: "Our mission, vision, and the Zoiko Group." },
      { label: "Newsroom", href: "/newsroom", desc: "Press releases, media kit, and announcements." },
      { label: "Careers", href: "/careers", desc: "Join us and help build the future." },
      { label: "Partners", href: "/partners", desc: "Work with Zoiko Sema as a partner." },
    ],
  },
  { title: "Pricing", url: "/pricing" },
  {
    title: "Sema Meet",
    url: "/sema-meet",
    children: [
      { label: "Join a Meeting", href: "/join-a-meeting", desc: "Enter a meeting link, code, or invite to join instantly." },
      { label: "Start a Meeting", href: "/sema-meet/start", desc: "Launch an instant meeting from your workspace." },
      { label: "Schedule a Meeting", href: "/sema-meet/schedule", desc: "Create a meeting with calendar, guests, and policy controls." },
      // { label: "Download Apps", href: "/download", desc: "Get Sema for desktop, iOS, and Android." },
      { label: "Sema Meet Overview", href: "/sema-meet-overview", desc: "Learn how Sema meetings work." },
    ],
  },
];

/* ---------------- Top utility bar data ---------------- */

type UtilityLink = { label: string; href: string; icon?: LucideIcon };

/* Also listed at the bottom of the mobile menu */
const utilityLinksLeft: UtilityLink[] = [
  { label: "Security & Trust", href: "/trust-center" },
  { label: "Help Center", href: "/help-center" },
  { label: "Download", href: "/download", icon: Download },
];

const utilityLinksRight: UtilityLink[] = [
  { label: "Join a Meeting", href: "/join-a-meeting" },
  { label: "Host a Meeting", href: "/sema-meet/start" },
];

const signInLink: UtilityLink = { label: "Sign In", href: "https://meet.zoikosema.com/login" };

/* ---------------- Resources mega menu data ---------------- */

type ResourceLink = {
  title: string;
  desc: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeTone?: "new" | "popular";
};

type ResourceColumn = {
  label: string;
  items: ResourceLink[];
};

const resourceIcon = (children: React.ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const resourceColumns: ResourceColumn[] = [
  {
    label: "Learn",
    items: [
      {
        title: "Blog",
        desc: "Insights, updates, and best practices from the Zoiko Sema team.",
        href: "/blog",
        icon: resourceIcon(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></>),
      },
      {
        title: "Guides & Tutorials",
        desc: "Step-by-step guides to help your team succeed.",
        href: "/guides-and-tutorials",
        icon: resourceIcon(<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
      },
      {
        title: "Webinars & Events",
        desc: "Live sessions, recordings, and on-demand content.",
        href: "/webinars",
        icon: resourceIcon(<><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></>),
      },
      {
        title: "White Papers",
        desc: "In-depth research and industry reports.",
        href: "/resources/white-papers",
        icon: resourceIcon(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>),
      },
    ],
  },
  {
    label: "Tools & Support",
    items: [
      {
        title: "Help Center",
        desc: "Get answers to common questions and issues.",
        href: "/help-center",
        icon: resourceIcon(<><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>),
      },
      {
        title: "Community",
        desc: "Connect with other Sema users and experts.",
        href: "/community",
        badge: "NEW",
        badgeTone: "new",
        icon: resourceIcon(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
      },
      {
        title: "API & Developer Docs",
        desc: "Integrate Sema with your tools and workflows.",
        href: "/developer-docs",
        icon: resourceIcon(<><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></>),
      },
      {
        title: "Status & Uptime",
        desc: "Real-time system status and performance.",
        href: "/status",
        icon: resourceIcon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />),
      },
    ],
  },
  {
    label: "Company",
    items: [
      {
        title: "About Zoiko Sema",
        desc: "Our mission, vision, and the Zoiko Group.",
        href: "/about",
        icon: resourceIcon(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>),
      },
      {
        title: "Newsroom",
        desc: "Press releases, media kit, and announcements.",
        href: "/newsroom",
        icon: resourceIcon(<><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>),
      },
      {
        title: "Careers",
        desc: "Join us and help build the future.",
        href: "/careers",
        icon: resourceIcon(<><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /><line x1="2" y1="13" x2="22" y2="13" /></>),
      },
      {
        title: "Partners",
        desc: "Work with Zoiko Sema as a partner.",
        href: "/partners",
        badge: "POPULAR",
        badgeTone: "popular",
        icon: resourceIcon(<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>),
      },
    ],
  },
];

const resourcesFeatured = {
  eyebrow: "Resource highlight",
  title: "Everything you need to succeed with Sema.",
  desc: "Explore curated resources, expert insights, and practical tools for your team.",
  // TODO: swap in the real image URL/path here (e.g. "/Images/resources-featured.webp")
  image: "/Images/products-featured.png",
  ctaText: "Explore all resources",
  ctaHref: "/resources",
  secondaryText: "Download resource library",
  secondaryHref: "/resources/downloads",
};

/* ---------------- Sema Meet mega menu data ---------------- */

type SemaMeetLink = {
  title: string;
  desc: string;
  href: string;
  icon: React.ReactNode;
};

const semaMeetIcon = (children: React.ReactNode) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const semaMeetLinks: SemaMeetLink[] = [
  {
    title: "Join a Meeting",
    desc: "Enter a meeting link, code, or invite to join instantly.",
    href: "/join-a-meeting",
    icon: semaMeetIcon(<><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></>),
  },
  {
    title: "Start a Meeting",
    desc: "Launch an instant meeting from your workspace.",
    href: "/sema-meet/start",
    icon: semaMeetIcon(<><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></>),
  },
  {
    title: "Schedule a Meeting",
    desc: "Create a meeting with calendar, guests, and policy controls.",
    href: "/schedule-a-meet",
    icon: semaMeetIcon(<><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>),
  },
  // {
  //   title: "Download Apps",
  //   desc: "Get Sema for desktop, iOS, and Android.",
  //   href: "/download",
  //   icon: semaMeetIcon(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>),
  // },
];

const semaMeetOverview = {
  title: "Sema Meet Overview",
  desc: "Learn how Sema meetings work.",
  href: "/sema-meet-overview",
};

const semaMeetFeatured = {
  eyebrow: "Meet better, together",
  title: "Secure meetings. Smarter collaboration.",
  desc: "HD video, clear audio, AI summaries, and enterprise-grade security—built for modern teams.",
  // TODO: swap in the real image URL/path here (e.g. "/Images/sema-meet-featured.webp")
  image: "/Images/products-featured.png",
  ctaText: "Open Sema Meet",
  ctaHref: "https://meet.zoikosema.com/login",
};

/* ---------------- Workspace grid popup data ---------------- */

type WorkspaceCard = {
  title: string;
  desc: string;
  href: string;
  icon: React.ReactNode;
  iconBg: string;
};

type WorkspaceGroup = {
  label: string;
  icon: React.ReactNode;
  items: WorkspaceCard[];
};

const iconWrap = (children: React.ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const workspaceGroups: WorkspaceGroup[] = [
  {
    label: "Communicate",
    icon: iconWrap(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />),
    items: [
      {
        title: "Meetings",
        desc: "Video meetings and screen sharing",
        href: "/video-meetings",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></>),
      },
      {
        title: "Messaging",
        desc: "Chat, channels and team conversations",
        href: "/messaging",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />),
      },
      {
        title: "Calls",
        desc: "High-quality voice and audio calls",
        href: "/audio-calls",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />),
      },
    ],
  },
  {
    label: "Intelligence",
    icon: iconWrap(<path d="M12 2l1.8 5.6L19 9l-5.2 1.4L12 16l-1.8-5.6L5 9l5.2-1.4z" />),
    items: [
      {
        title: "Sema AI",
        desc: "AI assistant for smarter work and answers",
        href: "/sema-ai",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<path d="M12 2l1.8 5.6L19 9l-5.2 1.4L12 16l-1.8-5.6L5 9l5.2-1.4z" />),
      },
      {
        title: "AI Meeting Summaries",
        desc: "Instant summaries, decisions, insights",
        href: "/ai-meetings",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>),
      },
      {
        title: "Sema Notes",
        desc: "Capture, organise and share notes",
        href: "/sema-notes",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></>),
      },
    ],
  },
  {
    label: "Govern",
    icon: iconWrap(<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />),
    items: [
      {
        title: "Admin Console",
        desc: "Manage users, settings and workspace",
        href: "/admin-console",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />),
      },
      {
        title: "Confidential Mode",
        desc: "Secure conversations and data protection",
        href: "/confidential-mode",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>),
      },
      {
        title: "Security Center",
        desc: "Security, compliance and audit controls",
        href: "/security-center",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 12 11 14 15 10" /></>),
      },
    ],
  },
  {
    label: "Connect",
    icon: iconWrap(<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>),
    items: [
      {
        title: "ZoikoTime",
        desc: "Workforce assurance and time intelligence",
        href: "https://zoikotime.com/",
        iconBg: "bg-emerald-50 text-emerald-600",
        icon: <span className="text-[11px] font-bold">Zt</span>,
      },
      {
        title: "Integrations",
        desc: "Connect your favourite tools and apps",
        href: "/integration-scalability",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>),
      },
      {
        title: "API & Developers",
        desc: "Build, extend and integrate with Sema",
        href: "/developer-docs",
        iconBg: "bg-brand-light text-brand",
        icon: iconWrap(<polyline points="16 18 22 12 16 6 8 6 2 12 8 18 16 18" />),
      },
    ],
  },
];

/* ---------------- Component ---------------- */

function UtilityBarLink({ label, href, icon: Icon }: UtilityLink) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 transition-colors hover:text-brand">
      {label}
      {Icon && <Icon size={18} strokeWidth={1.8} aria-hidden="true" />}
    </Link>
  );
}

function MegaMenuColumns({
  columns,
  rowClass,
  columnClass,
  onNavigate,
}: {
  columns: MegaColumn[];
  rowClass: string;
  columnClass: string;
  onNavigate: () => void;
}) {
  return columns.map((col) => (
    <div key={col.label} className={`border-r border-[#dcdff0] pr-1 ${columnClass}`}>
      <p className="mb-2 text-[14px] font-bold uppercase text-[#2b2a80]">{col.label}</p>
      <ul>
        {col.items.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <Link
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-[15px] text-[15px] font-medium leading-[1.35] transition-colors hover:text-brand ${rowClass}`}
            >
              <Icon size={26} strokeWidth={1.5} className="flex-shrink-0 text-[#3457e8]" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}

export default function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [openMobileAccordion, setOpenMobileAccordion] = useState<string | null>(null);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const gridBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!workspaceOpen) return;

    const handleClick = (e: MouseEvent) => {
      if (
        workspaceRef.current &&
        !workspaceRef.current.contains(e.target as Node) &&
        gridBtnRef.current &&
        !gridBtnRef.current.contains(e.target as Node)
      ) {
        setWorkspaceOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWorkspaceOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [workspaceOpen]);

  useEffect(() => {
    if (workspaceOpen && window.innerWidth < 768) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [workspaceOpen]);

  return (
    <>
      <style>{`
        @keyframes navDropdownIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .nav-dropdown { animation: navDropdownIn .18s ease forwards; }

        @keyframes wsPopIn {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .ws-panel-enter { animation: wsPopIn .22s cubic-bezier(.22,1,.36,1) forwards; transform-origin: top right; }

        @keyframes wsOverlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .ws-overlay-enter { animation: wsOverlayIn .2s ease forwards; }

        @keyframes wsCardStagger {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ws-card { opacity: 0; animation: wsCardStagger .35s ease forwards; }

        .ws-card-link {
          transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease, background-color .22s ease;
        }
        .ws-card-link:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(59,95,221,0.12);
          border-color: color-mix(in srgb, var(--brand) 30%, transparent);
          background-color: #fafbff;
        }

        .grid-btn-dot { transition: background-color .2s ease; }

        @keyframes mobileMenuIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .mobile-menu-enter { animation: mobileMenuIn .22s ease forwards; }

        @media (prefers-reduced-motion: reduce) {
          .nav-dropdown, .ws-panel-enter, .ws-overlay-enter, .ws-card, .mobile-menu-enter {
            animation: none !important; opacity: 1 !important; transform: none !important;
          }
        }
      `}</style>

      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        {/* Top utility bar (desktop) — its links move into the mobile menu below xl */}
        <div className="hidden xl:block bg-[#DCE9FF]">
          <div className="flex h-10 items-center justify-between px-[2%] text-[14px] font-medium text-[#11142d] whitespace-nowrap">
            <div className="flex items-center gap-9">
              {utilityLinksLeft.map((link) => (
                <UtilityBarLink key={link.label} {...link} />
              ))}
            </div>
            <div className="flex items-center gap-8">
              {utilityLinksRight.map((link) => (
                <UtilityBarLink key={link.label} {...link} />
              ))}
              <div className="flex items-center gap-5">
                <UtilityBarLink {...signInLink} />
                <span className="h-4 w-px bg-[#9fb0d6]" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <Globe size={18} strokeWidth={1.8} aria-hidden="true" />
                  EN
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full width, side padding as % of viewport instead of a max-width container */}
        <div className="w-full px-[4%] xl:px-[2%] min-[1400px]:px-[5%]">
          <div className="h-16 sm:h-20 lg:h-[95px] xl:h-[72px] flex items-center justify-between gap-3">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <img src="/logo.png" alt="Logo" className="h-8 sm:h-9 lg:h-10 xl:h-9 min-[1400px]:h-10 w-auto" />
            </Link>

            {/* Desktop Menu */}
            <nav className="hidden xl:flex items-center gap-3 min-[1400px]:gap-5 2xl:gap-6 flex-1 justify-center">
              {menuItems.map((item) => (
                <div
                  key={item.title}
                  className="relative flex-shrink-0"
                  onMouseEnter={() => item.children && setOpenDropdown(item.title)}
                  onMouseLeave={() => item.children && setOpenDropdown(null)}
                >
                  <Link
                    href={item.url}
                    className="relative flex items-center gap-1 text-[13px] min-[1400px]:text-[14px] font-semibold text-gray-800 group py-2 whitespace-nowrap"
                  >
                    {item.title}
                    {item.children && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-gray-400 flex-shrink-0"
                        style={{
                          transform: openDropdown === item.title ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform .2s ease",
                        }}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    )}
                    <span className="absolute left-0 -bottom-1 h-[2px] w-0 bg-brand transition-all duration-300 group-hover:w-full" />
                  </Link>

                  {item.children && openDropdown === item.title && (
                    item.title === "Products" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="flex w-[1284px] max-w-[95vw] rounded-2xl bg-white font-inter px-7 pt-6 pb-10 text-[#11142d] shadow-[0_24px_60px_rgba(15,15,40,0.22)]">
                          <MegaMenuColumns
                            columns={productColumns}
                            columnClass="flex-1 not-first:pl-7"
                            rowClass="min-h-[42px]"
                            onNavigate={() => setOpenDropdown(null)}
                          />
                          <div className="w-[38%] flex-shrink-0 pl-7">
                            <img
                              src={productFeatured.image}
                              alt={productFeatured.imageAlt}
                              width={454}
                              height={282}
                              className="h-auto w-full rounded-xl"
                            />
                            <p className="mt-3 text-[22px] font-bold leading-[1.4] tracking-[-0.01em] text-[#2b2a80]">
                              {productFeatured.title}
                            </p>
                            <Link
                              href={productFeatured.ctaHref}
                              onClick={() => setOpenDropdown(null)}
                              className="mt-1 inline-flex items-center gap-2 text-[15px] font-semibold text-[#3457e8] hover:underline"
                            >
                              {productFeatured.ctaText}
                              <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Sema AI" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="flex w-[1182px] max-w-[95vw] rounded-2xl bg-white font-inter px-7 py-6 text-[#11142d] shadow-[0_24px_60px_rgba(15,15,40,0.22)]">
                          <MegaMenuColumns
                            columns={semaAiColumns}
                            columnClass="flex-1 not-first:pl-4 nth-3:border-r-0"
                            rowClass="min-h-[50px]"
                            onNavigate={() => setOpenDropdown(null)}
                          />
                          <div className="w-[388px] flex-shrink-0 rounded-xl bg-[#dce3fb] px-[18px] pt-[17px] pb-[14px]">
                            <div className="mb-[15px] flex items-center gap-3">
                              <span className="flex h-[41px] w-[41px] flex-shrink-0 items-center justify-center rounded-lg bg-[#4a3fd0]">
                                <img src="/Home/hero/sema-mark-white.webp" alt="" width={84} height={96} className="h-6 w-auto" />
                              </span>
                              <p className="text-[20px] font-bold tracking-[-0.01em]">{semaAiFeatured.title}</p>
                            </div>
                            <MeetingMockup />
                            <Link
                              href={semaAiFeatured.ctaHref}
                              onClick={() => setOpenDropdown(null)}
                              className="mx-auto mt-[15px] flex h-[43px] w-[261px] items-center justify-center gap-[10px] rounded-lg border border-[#3457e8] text-[15px] font-semibold text-[#3457e8] transition-colors hover:bg-[#3457e8] hover:text-white"
                            >
                              {semaAiFeatured.ctaText}
                              <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Integrations" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="flex w-[790px] max-w-[95vw] rounded-2xl bg-white font-inter pl-7 pr-3 py-6 text-[#11142d] shadow-[0_24px_60px_rgba(15,15,40,0.22)]">
                          <div className="w-[223px] flex-shrink-0 border-r border-[#dcdff0] pr-[15px]">
                            <p className="mb-2 text-[14px] font-bold uppercase text-[#2b2a80]">Zoiko Ecosystem</p>
                            <ul className="divide-y divide-[#dcdff0]">
                              {zoikoEcosystem.map(({ label, desc, href, icon: Icon }) => (
                                <li key={label}>
                                  <Link
                                    href={href}
                                    onClick={() => setOpenDropdown(null)}
                                    className="flex h-[60px] items-center gap-[14px] transition-colors hover:text-brand"
                                  >
                                    <Icon size={31} strokeWidth={1.4} className="flex-shrink-0 text-[#3457e8]" aria-hidden="true" />
                                    <span className="whitespace-nowrap leading-[1.25]">
                                      <span className="block text-[16px] font-bold">{label}</span>
                                      <span className="block text-[13px]">{desc}</span>
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <MegaMenuColumns
                            columns={integrationColumns}
                            columnClass="flex-1 pl-6"
                            rowClass="min-h-[41px] whitespace-nowrap"
                            onNavigate={() => setOpenDropdown(null)}
                          />
                          <div className="w-[260px] flex-shrink-0 pl-5">
                            <img
                              src={integrationsFeatured.image}
                              alt={integrationsFeatured.imageAlt}
                              width={240}
                              height={189}
                              className="h-auto w-full rounded-xl"
                            />
                            <p className="mt-2 px-1 text-[20px] font-bold leading-[1.22] tracking-[-0.01em]">
                              {integrationsFeatured.title}
                            </p>
                            <Link
                              href={integrationsFeatured.ctaHref}
                              onClick={() => setOpenDropdown(null)}
                              className="ml-1 mt-2 inline-flex items-center gap-2 text-[15px] font-semibold text-[#3457e8]"
                            >
                              <span className="underline underline-offset-4">{integrationsFeatured.ctaText}</span>
                              <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Enterprise" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="flex w-[1130px] max-w-[95vw] rounded-2xl bg-white font-inter px-[18px] py-6 text-[#11142d] shadow-[0_24px_60px_rgba(15,15,40,0.22)]">
                          <MegaMenuColumns
                            columns={enterpriseColumns}
                            columnClass="flex-1 not-first:pl-[18px]"
                            rowClass="min-h-[46px] pl-1"
                            onNavigate={() => setOpenDropdown(null)}
                          />
                          <div className="w-[339px] flex-shrink-0 pl-[18px]">
                            <img
                              src={enterpriseFeatured.image}
                              alt={enterpriseFeatured.imageAlt}
                              width={322}
                              height={200}
                              className="w-full rounded-xl"
                            />
                            <p className="mt-[10px] px-1 text-[22px] font-bold leading-[1.25] tracking-[-0.01em]">
                              {enterpriseFeatured.title}
                            </p>
                            <Link
                              href={enterpriseFeatured.ctaHref}
                              onClick={() => setOpenDropdown(null)}
                              className="ml-1 mt-[14px] inline-flex h-10 items-center rounded-lg bg-[#3457e8] px-[25px] text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
                            >
                              {enterpriseFeatured.ctaText}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Solutions" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="w-[1106px] max-w-[95vw] rounded-2xl bg-white font-inter px-[33px] pt-6 pb-[14px] text-[#11142d] shadow-[0_24px_60px_rgba(15,15,40,0.22)]">
                          <div className="flex">
                            <MegaMenuColumns
                              columns={solutionColumns}
                              columnClass="flex-auto not-first:pl-[18px] last:border-r-0"
                              rowClass="min-h-[38px] whitespace-nowrap"
                              onNavigate={() => setOpenDropdown(null)}
                            />
                          </div>
                          <div className="mx-5 mt-6 border-t border-[#dcdff0] pt-[14px]">
                            <Link
                              href="/solutions"
                              onClick={() => setOpenDropdown(null)}
                              className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#3457e8] hover:underline"
                            >
                              Explore all solutions
                              <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Resources" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="w-[1300px] max-w-[95vw] rounded-2xl border border-gray-100 bg-white shadow-[0_24px_60px_rgba(15,15,40,0.16)] p-7">
                          <div className="mb-6 flex items-start gap-3">
                            <span className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                              </svg>
                            </span>
                            <div>
                              <p className="text-[22px] font-bold text-gray-900">Resources</p>
                              <p className="text-[13px] text-gray-500 mt-1">
                                Guides, tools, and insights to help you get the most out of Zoiko Sema.
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-[1fr_1fr_1fr_320px] gap-8">
                            {resourceColumns.map((col) => (
                              <div key={col.label}>
                                <p className="text-[11px] font-bold tracking-wider text-brand uppercase mb-4">
                                  {col.label}
                                </p>
                                <div className="flex flex-col gap-4">
                                  {col.items.map((link) => (
                                    <Link
                                      key={link.title}
                                      href={link.href}
                                      onClick={() => setOpenDropdown(null)}
                                      className="flex items-start justify-between gap-2 group"
                                    >
                                      <span className="flex items-start gap-2.5">
                                        <span className="text-brand mt-0.5 flex-shrink-0">{link.icon}</span>
                                        <span>
                                          <span className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-[13.5px] font-semibold text-gray-900 group-hover:text-brand transition-colors">
                                              {link.title}
                                            </span>
                                            {link.badge && (
                                              <span
                                                className={`inline-flex items-center rounded-full text-[9px] font-bold px-1.5 py-[3px] uppercase tracking-wide ${link.badgeTone === "new"
                                                    ? "bg-emerald-50 text-emerald-600"
                                                    : "bg-indigo-50 text-brand"
                                                  }`}
                                              >
                                                {link.badge}
                                              </span>
                                            )}
                                          </span>
                                          <span className="block text-[12px] text-gray-500 mt-1 leading-snug">
                                            {link.desc}
                                          </span>
                                        </span>
                                      </span>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300 mt-1 flex-shrink-0">
                                        <polyline points="9 18 15 12 9 6" />
                                      </svg>
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <div className="rounded-2xl bg-[#F4F6FE] border border-gray-100 p-5 flex flex-col">
                              <span className="inline-flex items-center self-start rounded-full bg-indigo-50 text-brand text-[9px] font-bold px-2 py-1 uppercase tracking-wider">
                                {resourcesFeatured.eyebrow}
                              </span>
                              <p className="text-[15px] font-bold text-gray-900 mt-3 leading-snug">
                                {resourcesFeatured.title}
                              </p>
                              <p className="text-[12px] text-gray-500 mt-2 leading-relaxed">
                                {resourcesFeatured.desc}
                              </p>
                              <div
                                className="mt-4 rounded-xl overflow-hidden aspect-video bg-gray-900 bg-cover bg-center"
                                style={{ backgroundImage: `url(${resourcesFeatured.image})` }}
                              />
                              <Link
                                href={resourcesFeatured.ctaHref}
                                onClick={() => setOpenDropdown(null)}
                                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-brand text-white text-[13px] font-semibold py-2.5 hover:bg-brand-dark transition-colors"
                              >
                                {resourcesFeatured.ctaText}
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="5" y1="12" x2="19" y2="12" />
                                  <polyline points="12 5 19 12 12 19" />
                                </svg>
                              </Link>
                              <Link
                                href={resourcesFeatured.secondaryHref}
                                onClick={() => setOpenDropdown(null)}
                                className="mt-2 inline-flex items-center justify-center gap-1.5 text-center text-[12.5px] font-semibold text-brand hover:underline"
                              >
                                {resourcesFeatured.secondaryText}
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="12" y1="5" x2="12" y2="19" />
                                  <polyline points="19 12 12 19 5 12" />
                                </svg>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : item.title === "Sema Meet" ? (
                      <div className="nav-dropdown fixed left-1/2 -translate-x-1/2 top-[93px] pt-5 z-20">
                        <div className="w-[970px] max-w-[95vw] rounded-2xl border border-gray-100 bg-white shadow-[0_24px_60px_rgba(15,15,40,0.16)] p-6 flex gap-6">
                          <div className="flex-1 pr-6">
                            <div className="mb-6 flex items-start gap-3">
                              <span className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                                </svg>
                              </span>
                              <div>
                                <p className="text-[20px] font-bold text-gray-900">Sema Meet</p>
                                <p className="text-[13px] text-gray-500 mt-1">
                                  Join, start, schedule, or download Sema for secure meetings.
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                              {semaMeetLinks.map((link) => (
                                <Link
                                  key={link.title}
                                  href={link.href}
                                  onClick={() => setOpenDropdown(null)}
                                  className="flex items-start gap-3 group"
                                >
                                  <span className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                                    {link.icon}
                                  </span>
                                  <span>
                                    <span className="block text-[14px] font-semibold text-gray-900 group-hover:text-brand transition-colors">
                                      {link.title}
                                    </span>
                                    <span className="block text-[12px] text-gray-500 mt-1 leading-snug">
                                      {link.desc}
                                    </span>
                                  </span>
                                </Link>
                              ))}
                            </div>

                            <Link
                              href={semaMeetOverview.href}
                              onClick={() => setOpenDropdown(null)}
                              className="mt-6 flex items-center justify-between rounded-xl bg-brand-light px-5 py-3.5 group"
                            >
                              <span>
                                <span className="block text-[14.5px] font-bold text-gray-900">
                                  {semaMeetOverview.title}
                                </span>
                                <span className="block text-[12px] text-gray-500 mt-0.5">
                                  {semaMeetOverview.desc}
                                </span>
                              </span>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-brand flex-shrink-0 transition-transform group-hover:translate-x-1">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                              </svg>
                            </Link>
                          </div>

                          <div className="w-[300px] flex-shrink-0 border-l border-gray-100 pl-6 flex flex-col">
                            <span className="inline-flex items-center self-start rounded-full bg-blue-600 text-white text-[9px] font-bold px-2 py-1 uppercase tracking-wider">
                              {semaMeetFeatured.eyebrow}
                            </span>
                            <p className="text-[19px] font-bold text-gray-900 mt-3 leading-snug">
                              {semaMeetFeatured.title}
                            </p>
                            <p className="text-[12.5px] text-gray-500 mt-2 leading-relaxed">
                              {semaMeetFeatured.desc}
                            </p>
                            <div
                              className="mt-4 rounded-xl overflow-hidden aspect-video bg-gray-900 bg-cover bg-center"
                              style={{ backgroundImage: `url(${semaMeetFeatured.image})` }}
                            />
                            <Link
                              href={semaMeetFeatured.ctaHref}
                              onClick={() => setOpenDropdown(null)}
                              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-brand text-white text-[13.5px] font-semibold py-3 hover:bg-brand-dark transition-colors"
                            >
                              {semaMeetFeatured.ctaText}
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="nav-dropdown absolute top-full left-0 pt-2 w-60 z-10">
                        <div className="rounded-xl border border-gray-100 bg-white shadow-[0_16px_40px_rgba(15,15,40,0.12)] p-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className="block rounded-lg px-3 py-2.5 hover:bg-brand-light transition-colors duration-150"
                            >
                              <p className="text-[13px] font-semibold text-gray-800">
                                {child.label}
                              </p>
                              {child.desc && (
                                <p className="text-[11.5px] text-gray-500 mt-0.5">
                                  {child.desc}
                                </p>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              ))}
            </nav>

            {/* Desktop right side */}
            <div className="hidden xl:flex items-center gap-2 min-[1400px]:gap-3 flex-shrink-0">
              <Link
                href="/contact-sales"
                className="border border-brand text-brand px-3 min-[1400px]:px-5 py-2 xl:py-2.5 rounded-[8px] text-[12.5px] xl:text-[13.5px] font-medium hover:bg-brand-light transition-colors whitespace-nowrap"
              >
                Contact Sales
              </Link>
              <Link
                href="/start-free"
                className="bg-brand text-white px-3 min-[1400px]:px-5 py-2 xl:py-2.5 rounded-[8px] text-[12.5px] xl:text-[13.5px] font-medium hover:bg-brand-dark transition-colors whitespace-nowrap"
              >
                Start Free
              </Link>

              {/* Grid launcher button */}
              <button
                ref={gridBtnRef}
                onClick={() => setWorkspaceOpen((v) => !v)}
                aria-label="Open workspace apps"
                aria-expanded={workspaceOpen}
                className="w-9 h-9 xl:w-10 xl:h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors duration-200"
                style={{ backgroundColor: workspaceOpen ? "#EEF2FF" : "transparent" }}
              >
                <div className="grid grid-cols-3 gap-[6px]">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <span
                      key={i}
                      className="grid-btn-dot w-[8px] h-[8px] rounded-full"
                      style={{ backgroundColor: "var(--brand)" }}
                    />
                  ))}
                </div>
              </button>
            </div>

            {/* Mobile: grid + hamburger */}
            <div className="flex xl:hidden items-center gap-2 flex-shrink-0">
              <button
                ref={gridBtnRef}
                onClick={() => setWorkspaceOpen((v) => !v)}
                aria-label="Open workspace apps"
                aria-expanded={workspaceOpen}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "#EEF2FF" }}
              >
                <div className="grid grid-cols-3 gap-[3px]">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-[3.5px] h-[3.5px] rounded-full"
                      style={{ backgroundColor: "var(--brand)" }}
                    />
                  ))}
                </div>
              </button>

              <button
                onClick={() => setMobileMenu(!mobileMenu)}
                aria-label={mobileMenu ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenu}
                className="flex flex-col justify-center items-center w-10 h-10 rounded-xl transition-colors duration-200"
                style={{ background: mobileMenu ? "#474787" : "#EEF2FF" }}
              >
                {mobileMenu ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#474787" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown */}
          {mobileMenu && (
            <div
              className="mobile-menu-enter xl:hidden py-5 border-t max-h-[calc(100vh-64px)] overflow-y-auto"
              style={{ borderColor: "rgba(71,71,135,0.12)" }}
            >
              <div className="flex flex-col gap-1">
                {menuItems.map((item) => (
                  <div key={item.title}>
                    <button
                      onClick={() => {
                        if (item.children) {
                          setOpenMobileAccordion((prev) => (prev === item.title ? null : item.title));
                        } else {
                          setMobileMenu(false);
                        }
                      }}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl font-medium transition-colors duration-150"
                      style={{ color: "#474787" }}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ background: "#3B6FF7" }}
                        />
                        {item.children ? (
                          item.title
                        ) : (
                          <Link href={item.url} onClick={() => setMobileMenu(false)}>
                            {item.title}
                          </Link>
                        )}
                      </span>
                      {item.children && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{
                            transform: openMobileAccordion === item.title ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform .2s ease",
                          }}
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      )}
                    </button>

                    {item.children && openMobileAccordion === item.title && (
                      <div className="pl-8 pr-2 pb-2 flex flex-col gap-0.5">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            onClick={() => setMobileMenu(false)}
                            className="px-3 py-2.5 rounded-lg text-[13.5px] text-gray-600 hover:bg-brand-light hover:text-brand transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="my-3 h-px" style={{ background: "rgba(71,71,135,0.1)" }} />

                {[...utilityLinksLeft, ...utilityLinksRight].map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenu(false)}
                    className="px-4 py-2.5 rounded-xl text-[14px] font-medium text-gray-600 hover:bg-brand-light hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}

                <Link
                  href={signInLink.href}
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-center px-5 py-3 rounded-full font-semibold text-[#1A1D2E]"
                >
                  {signInLink.label}
                </Link>

                <Link
                  href="/contact-sales"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-center px-5 py-3 rounded-full font-medium mt-1"
                  style={{ border: "1.5px solid #3B6FF7", color: "#3B6FF7" }}
                >
                  Contact Sales
                </Link>

                <Link
                  href="/start-free"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-center px-5 py-3 rounded-full font-medium text-white mt-2"
                  style={{ background: "#474787" }}
                >
                  Start free
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ---------------- Workspace launcher popup ---------------- */}
      {workspaceOpen && (
        <>
          <div
            className="ws-overlay-enter fixed inset-0 z-[60] bg-black/40 md:hidden"
            onClick={() => setWorkspaceOpen(false)}
          />

          <div
            ref={workspaceRef}
            className="ws-panel-enter fixed z-[70] bg-white overflow-y-auto
                       inset-x-3 top-[72px] bottom-3 rounded-2xl
                       sm:inset-x-6 sm:top-20
                       md:inset-x-auto md:bottom-auto md:top-[76px] xl:top-[116px] md:right-[4%] xl:right-[5%]
                       md:w-[563px] md:max-h-[85vh] xl:max-h-[calc(100vh-132px)] md:rounded-2xl"
            style={{ boxShadow: "0 24px 60px rgba(15,15,40,0.22)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                {/* Logo */}
                <Link href="/" className="flex-shrink-0">
                  <img src="/logo.png" alt="Logo" className="h-8 sm:h-9 lg:h-10 w-auto" />
                </Link>
              </div>
              <button
                onClick={() => setWorkspaceOpen(false)}
                aria-label="Close"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/* Groups */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 flex flex-col gap-5 sm:gap-6">
              {workspaceGroups.map((group, gi) => (
                <div key={group.label}>
                  <div className="flex items-center gap-1.5 mb-3 text-brand">
                    {group.icon}
                    <span className="text-[12.5px] font-semibold text-gray-800">
                      {group.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {group.items.map((card, ci) => (
                      <Link
                        key={card.title}
                        href={card.href}
                        onClick={() => setWorkspaceOpen(false)}
                        className="ws-card ws-card-link"
                        style={{ animationDelay: `${gi * 0.06 + ci * 0.03}s` }}
                      >
                        <div className="rounded-xl border border-gray-100 p-3 sm:p-3.5 h-full flex flex-col">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 flex-shrink-0 ${card.iconBg}`}
                          >
                            {card.icon}
                          </span>
                          <p className="text-[12px] sm:text-[12.5px] font-bold text-gray-900 mb-1 leading-tight">
                            {card.title}
                          </p>
                          <p className="text-[10.5px] sm:text-[11px] leading-[1.4] text-gray-500">
                            {card.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-t border-gray-100 flex flex-col sm:flex-row gap-2.5 sticky bottom-0 bg-white">
              <Link
                href="/contact-sales"
                onClick={() => setWorkspaceOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-brand-dark"
                style={{ backgroundColor: "var(--brand)" }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                  <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                </svg>
                Contact Sales
              </Link>
              <Link
                href="/product-overview"
                onClick={() => setWorkspaceOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-[13.5px] font-semibold border transition-colors hover:bg-brand-light"
                style={{ borderColor: "var(--brand)", color: "var(--brand)" }}
              >
                Explore Platform
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
