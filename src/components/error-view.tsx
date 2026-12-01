"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

/**
 * Friendly error screen used by the error boundaries. Says when the guest is offline, offers
 * Try again and a way to reach the café, and shows a short reference id for the logs.
 */
export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="text-6xl sm:text-7xl">{online ? "The kettle boiled over" : "You're offline"}</h1>
      <p className="mt-3 max-w-md text-muted">
        {online
          ? "Something went wrong on our end. Give it another pour. If you were booking a table, nothing was lost on our side: try again, or call or WhatsApp us."
          : "Check your internet connection, then try again. Anything you were sending hasn't reached us yet."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary px-7 py-3">Try again</button>
        <Link href="/" className="btn-ghost px-7 py-3">Back home</Link>
        <Link href="/contact" className="btn-ghost px-7 py-3">Contact us</Link>
      </div>
      {error.digest && <p className="mt-8 text-xs text-muted">Reference: <code>{error.digest}</code></p>}
    </div>
  );
}
