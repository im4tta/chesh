"use client";

// Screens live in the URL hash (#/deck/animals/play) so the phone's back
// button works and the site stays a single static page.

import { useSyncExternalStore } from "react";

const subscribe = (onChange) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  return hash.replace(/^#\/?/, "").split("/").filter(Boolean);
}

export const go = (path) => {
  window.location.hash = `#/${path}`;
};
