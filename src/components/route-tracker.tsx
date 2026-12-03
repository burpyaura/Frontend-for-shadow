"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PREV_KEY = "shadow-play:prev-path";
const CURRENT_KEY = "shadow-play:current-path";
export type AppInstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
let deferredInstallPrompt: AppInstallPrompt | null = null;

export function getDeferredInstallPrompt() { return deferredInstallPrompt; }
export function clearDeferredInstallPrompt() { deferredInstallPrompt = null; }

export function RouteTracker() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      const here = `${window.location.pathname}${window.location.search}`;
      const last = sessionStorage.getItem(CURRENT_KEY);
      if (last !== here) {
        if (last) sessionStorage.setItem(PREV_KEY, last);
        sessionStorage.setItem(CURRENT_KEY, here);
      }
    } catch {
      /* storage unavailable */
    }
  }, [pathname]);

  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredInstallPrompt = event as AppInstallPrompt;
      window.dispatchEvent(new CustomEvent("shadowplay:install-available", { detail: event }));
    };
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
  }, []);

  return null;
}

export function hasInAppHistory() {
  try {
    const navigation = (window as Window & {
      navigation?: { entries: () => { url: string }[]; currentEntry?: { index: number } };
    }).navigation;
    if (navigation?.entries) {
      const entries = navigation.entries();
      const index = navigation.currentEntry?.index ?? entries.length - 1;
      const previous = entries[index - 1];
      if (previous?.url.startsWith(window.location.origin)) return true;
    }
  } catch {
    /* navigation api unavailable */
  }

  try {
    const prev = sessionStorage.getItem(PREV_KEY);
    const current = `${window.location.pathname}${window.location.search}`;
    return Boolean(prev && prev.startsWith("/") && prev !== current);
  } catch {
    return false;
  }
}
