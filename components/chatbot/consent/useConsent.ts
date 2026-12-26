"use client";

import { useSyncExternalStore } from "react";
import type { Purpose } from "./config";
import { getServerSnapshot, getSnapshot, subscribe, type ConsentSnapshot } from "./store";

/** Live consent state. On the server and before hydration everything is denied. */
export function useConsent(): ConsentSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True only while the visitor has validly allowed this purpose. */
export function useConsentAllowed(purpose: Purpose): boolean {
  return useConsent().allowed[purpose];
}
