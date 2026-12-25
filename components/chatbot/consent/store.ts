/**
 * Sema Guide consent state machine and storage (browser only; the site is
 * a static export, so there is no server entry point to resolve state on).
 *
 *   UNKNOWN          → every optional purpose denied
 *   REJECTED         → denied
 *   PARTIAL          → only the purposes the visitor approved
 *   ACCEPTED         → every applicable optional purpose approved
 *   EXPIRED/INVALID  → denied until a fresh choice
 *
 * Deny by default, fail closed: any storage, parsing or integrity failure
 * reads as "no consent". Global Privacy Control always wins over consent for
 * purposes marked restrictedByGpc. Nothing is queued before consent.
 */

import { CONSENT_CONFIG, PURPOSES, applicablePurposes, categoryFor, type Purpose } from "./config";

export type ConsentStatus = "UNKNOWN" | "REJECTED" | "PARTIAL" | "ACCEPTED" | "EXPIRED" | "INVALID";
export type PurposeChoices = Record<Purpose, boolean>;

/** Minimal pseudonymous consent receipt: no IP, no user or device identifier. */
export interface ConsentReceipt {
  schema: 1;
  property: string;
  controller: string;
  status: "REJECTED" | "PARTIAL" | "ACCEPTED";
  purposes: PurposeChoices;
  gpc: boolean;
  configVersion: string;
  interfaceVersion: string;
  locale: string;
  timestamp: string;
  expires: string;
  checksum: string;
}

export interface ConsentSnapshot {
  /** False during server render / before the browser state is read. */
  ready: boolean;
  status: ConsentStatus;
  /** Effective permissions: what may actually run right now. */
  allowed: PurposeChoices;
  receipt: ConsentReceipt | null;
  gpc: boolean;
  /** Show the first-layer notice. */
  needsChoice: boolean;
}

const NONE: PurposeChoices = { functional: false, analytics: false, personalisation: false, advertising: false };

const SERVER_SNAPSHOT: ConsentSnapshot = {
  ready: false,
  status: "UNKNOWN",
  allowed: NONE,
  receipt: null,
  gpc: false,
  needsChoice: false,
};

let snapshot: ConsentSnapshot | null = null;
let bannerDismissed = false; // this page load only; dismissing is never consent
const listeners = new Set<() => void>();

// ---------------------------------------------------------------------------
// Helpers

function detectGpc(): boolean {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** FNV-1a — detects corrupted or hand-edited receipts (not a security boundary). */
function checksum(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

function receiptBody(r: Omit<ConsentReceipt, "checksum">): string {
  return JSON.stringify([r.schema, r.property, r.controller, r.status, PURPOSES.map((p) => r.purposes[p]), r.gpc, r.configVersion, r.interfaceVersion, r.locale, r.timestamp, r.expires]);
}

function readStoredReceipt(): { status: ConsentStatus; receipt: ConsentReceipt | null } {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(CONSENT_CONFIG.storageKey);
  } catch {
    return { status: "UNKNOWN", receipt: null }; // storage blocked → fail closed
  }
  if (!raw) return { status: "UNKNOWN", receipt: null };
  try {
    const r = JSON.parse(raw) as ConsentReceipt;
    const valid =
      r?.schema === 1 &&
      r.property === CONSENT_CONFIG.property &&
      ["REJECTED", "PARTIAL", "ACCEPTED"].includes(r.status) &&
      r.purposes &&
      PURPOSES.every((p) => typeof r.purposes[p] === "boolean") &&
      r.checksum === checksum(receiptBody(r));
    if (!valid) return { status: "INVALID", receipt: null };
    // New purposes, vendors or material changes → fresh choice required.
    if (r.configVersion !== CONSENT_CONFIG.configVersion) return { status: "INVALID", receipt: null };
    if (!(Date.parse(r.expires) > Date.now())) return { status: "EXPIRED", receipt: null };
    return { status: r.status, receipt: r };
  } catch {
    return { status: "INVALID", receipt: null };
  }
}

function computeSnapshot(): ConsentSnapshot {
  const gpc = detectGpc();
  const { status, receipt } = readStoredReceipt();
  const applicable = applicablePurposes();
  const allowed: PurposeChoices = { ...NONE };
  if (receipt && (status === "ACCEPTED" || status === "PARTIAL")) {
    for (const p of applicable) {
      allowed[p] = receipt.purposes[p] && !(gpc && categoryFor(p).restrictedByGpc);
    }
  }
  const undecided = status === "UNKNOWN" || status === "EXPIRED" || status === "INVALID";
  return {
    ready: true,
    status,
    allowed,
    receipt,
    gpc,
    needsChoice: applicable.length > 0 && undecided && !bannerDismissed,
  };
}

function deleteCookie(name: string) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d}`;
}

function matches(key: string, pattern: string): boolean {
  return pattern.endsWith("*") ? key.startsWith(pattern.slice(0, -1)) : key === pattern;
}

/** Clear the controllable storage of every purpose that is not allowed. */
function clearDeniedStorage(allowed: PurposeChoices) {
  const patterns = PURPOSES.filter((p) => !allowed[p]).flatMap((p) => categoryFor(p).technologies.flatMap((t) => t.keys ?? []));
  if (patterns.length === 0) return;
  try {
    const cookieNames = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter(Boolean);
    for (const name of cookieNames) if (patterns.some((p) => matches(name, p))) deleteCookie(name);
    for (const store of [window.localStorage, window.sessionStorage]) {
      for (const key of Object.keys(store)) if (patterns.some((p) => matches(key, p))) store.removeItem(key);
    }
  } catch {
    // Storage unavailable — nothing we can clear.
  }
}

/** Re-read state, clear storage of anything no longer allowed, notify. */
function refresh() {
  snapshot = computeSnapshot();
  clearDeniedStorage(snapshot.allowed);
  listeners.forEach((l) => l());
}

// ---------------------------------------------------------------------------
// Public API

export function getSnapshot(): ConsentSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (!snapshot) {
    snapshot = computeSnapshot();
    clearDeniedStorage(snapshot.allowed);
  }
  return snapshot;
}

export function getServerSnapshot(): ConsentSnapshot {
  return SERVER_SNAPSHOT;
}

// Another tab saved a choice → apply it here too.
function onStorage(e: StorageEvent) {
  if (e.key === CONSENT_CONFIG.storageKey || e.key === null) refresh();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Is this purpose allowed right now? Safe to call anywhere (false on server). */
export function isAllowed(purpose: Purpose): boolean {
  return getSnapshot().allowed[purpose];
}

export function saveChoices(choices: Partial<PurposeChoices>) {
  const applicable = applicablePurposes();
  const gpc = detectGpc();
  const purposes: PurposeChoices = { ...NONE };
  for (const p of applicable) purposes[p] = Boolean(choices[p]) && !(gpc && categoryFor(p).restrictedByGpc);
  const granted = applicable.filter((p) => purposes[p]).length;
  const status: ConsentReceipt["status"] = granted === 0 ? "REJECTED" : granted === applicable.length ? "ACCEPTED" : "PARTIAL";
  const now = new Date();
  const body = {
    schema: 1 as const,
    property: CONSENT_CONFIG.property,
    controller: CONSENT_CONFIG.controller,
    status,
    purposes,
    gpc,
    configVersion: CONSENT_CONFIG.configVersion,
    interfaceVersion: CONSENT_CONFIG.interfaceVersion,
    locale: navigator.language || "und",
    timestamp: now.toISOString(),
    expires: new Date(now.getTime() + CONSENT_CONFIG.maxAgeDays * 86_400_000).toISOString(),
  };
  const receipt: ConsentReceipt = { ...body, checksum: checksum(receiptBody(body)) };
  try {
    window.localStorage.setItem(CONSENT_CONFIG.storageKey, JSON.stringify(receipt));
  } catch {
    // Can't persist: the state below re-reads storage and so fails closed
    // (everything optional stays off).
  }
  refresh();
}

export const acceptAll = () => saveChoices({ functional: true, analytics: true, personalisation: true, advertising: true });
export const rejectAll = () => saveChoices({});

/** Close the notice without choosing: optional technologies stay off. */
export function dismissBanner() {
  bannerDismissed = true;
  refresh();
}
