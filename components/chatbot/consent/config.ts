/**
 * Consent configuration for the Sema Guide chatbot, per the Group Global
 * Cookie Consent & Tracking Technologies Standard (19 Dec 2026). Scope: the
 * chatbot widget only — the rest of the website is not covered here.
 *
 * THIS IS THE CHATBOT'S TECHNOLOGY REGISTER. Every cookie, storage key,
 * script or tracker the chatbot uses must be listed here under its purpose,
 * and used only when isAllowed(purpose) / useConsentAllowed(purpose) is true.
 *
 * `displayMode`:
 *  - "all-purposes" (current): the approved-form UX from section 2 of the
 *    standard — the first-layer notice in the chat panel and all five
 *    purpose categories in the preference screen.
 *  - "applicable-only": only purposes with at least one technology are
 *    shown, and no notice appears while none are in use.
 * Either way, nothing optional runs without a valid choice.
 *
 * Bump `configVersion` whenever a purpose or technology is added or changed
 * materially: stored choices made under an older version become INVALID and
 * visitors are asked again, so permissions are never silently expanded.
 */

export type Purpose = "functional" | "analytics" | "personalisation" | "advertising";
export type CategoryId = "necessary" | Purpose;

export interface Technology {
  name: string;
  provider: string;
  purpose: string;
  party: "First party" | "Third party";
  type: "Cookie" | "Local storage" | "Session storage" | "Script" | "Pixel" | "Embed";
  duration: string;
  /**
   * Cookie names / storage keys this technology sets, cleared when consent
   * is withdrawn. A trailing * matches by prefix (e.g. "_ga*").
   */
  keys?: string[];
}

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  description: string;
  technologies: Technology[];
  /**
   * Sale/sharing/targeted-advertising purposes: forced off when the browser
   * sends Global Privacy Control, and "Accept all" cannot override that.
   */
  restrictedByGpc?: boolean;
}

export const CONSENT_CONFIG = {
  configVersion: "2026-12-25.3",
  displayMode: "all-purposes" as "all-purposes" | "applicable-only",
  interfaceVersion: "1.0.0",
  property: "zoikosema.com/sema-guide",
  // TODO(Legal/Privacy): confirm the legal controller entity for this property.
  controller: "Zoiko Sema",
  /** First-party localStorage key holding the consent receipt (essential). */
  storageKey: "sema_guide_consent",
  /** Six-month maximum before a choice (including refusal) is asked again. */
  maxAgeDays: 182,
  links: {
    cookiePolicy: "/cookie-policy",
    privacyPolicy: "/privacy-notice",
  },
  categories: [
    {
      id: "necessary",
      label: "Strictly Necessary",
      description:
        "Always active, and used only for essential operations such as security and remembering your privacy choices. These cannot be switched off.",
      technologies: [
        {
          name: "sema_guide_consent",
          provider: "Zoiko Sema",
          purpose: "Remembers your cookie and privacy choices so we don't ask again on every visit.",
          party: "First party",
          type: "Local storage",
          duration: "6 months",
        },
      ],
    },
    {
      id: "functional",
      label: "Functional & Preferences",
      description: "Optional enhanced features and remembering your preferences.",
      technologies: [
        {
          name: "sema_guide_public_session_id",
          provider: "Zoiko Sema",
          purpose:
            "Remembers a random Sema Guide chat session id on this device so the assistant can treat your return visits as one continuing session. Without it, a new id is used on every page load and nothing is stored.",
          party: "First party",
          type: "Local storage",
          duration: "Until you withdraw consent or clear site data",
          keys: ["sema_guide_public_session_id"],
        },
      ],
    },
    {
      id: "analytics",
      label: "Analytics & Performance",
      description: "Optional measurement that helps us understand how the website is used, so we can improve it.",
      technologies: [],
    },
    {
      id: "personalisation",
      label: "Personalisation",
      description: "Optional recommendations or content tailored to your activity.",
      technologies: [],
      restrictedByGpc: true,
    },
    {
      id: "advertising",
      label: "Advertising & Marketing",
      description: "Optional ad attribution, targeting, remarketing and related identifiers.",
      technologies: [],
      restrictedByGpc: true,
    },
  ] satisfies CategoryConfig[],
};

export const PURPOSES: Purpose[] = ["functional", "analytics", "personalisation", "advertising"];

export function categoryFor(id: CategoryId): CategoryConfig {
  return CONSENT_CONFIG.categories.find((c) => c.id === id)!;
}

/** Optional purposes shown to visitors and covered by their choice. */
export function applicablePurposes(): Purpose[] {
  if (CONSENT_CONFIG.displayMode === "all-purposes") return PURPOSES;
  return PURPOSES.filter((p) => categoryFor(p).technologies.length > 0);
}
