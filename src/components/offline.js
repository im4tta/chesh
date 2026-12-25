"use client";

import { useEffect, useState } from "react";

/** Registers the service worker, saves everything for offline, offers updates. */
export function Offline() {
  const [waiting, setWaiting] = useState(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    const watch = (worker) => {
      if (worker?.state === "installed" && navigator.serviceWorker.controller) setWaiting(worker);
    };
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).then((registration) => {
      watch(registration.waiting);
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => watch(worker));
      });
    }).catch(() => {});
    // Letters, words and voices are saved on install. Pictures follow quietly,
    // unless the family asked their phone to save data.
    navigator.serviceWorker.ready.then((registration) => {
      if (!navigator.connection?.saveData) registration.active?.postMessage({ type: "SAVE_PICTURES" });
    });
  }, []);

  if (!waiting) return null;
  const update = () => {
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    waiting.postMessage({ type: "SKIP_WAITING" });
  };
  return (
    <div className="toast" role="status">
      <span><span className="khmer">មានកំណែថ្មី</span> · New version</span>
      <button onClick={update}>Update</button>
      <button className="quiet" onClick={() => setWaiting(null)} aria-label="Later">✕</button>
    </div>
  );
}
