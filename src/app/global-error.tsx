"use client";

import { useEffect } from "react";

/**
 * Last-resort screen when the root layout itself fails. It replaces the whole document, so it
 * can't rely on the site's CSS or fonts: styles are inline and match the brand colours.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f7f3", color: "#16213b", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <main role="alert" style={{ maxWidth: 520 }}>
          <p style={{ margin: 0, color: "#8a5a08", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 12 }}>Fasana Café</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 44, margin: "14px 0" }}>We&apos;ll be right back</h1>
          <p style={{ color: "#586174", lineHeight: 1.6 }}>The website couldn&apos;t load just now. Please try again in a moment. To book a table in the meantime, call or WhatsApp the café.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28, flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ padding: "12px 24px", borderRadius: 999, border: 0, fontWeight: 600, cursor: "pointer", background: "#16213b", color: "#f6f7f3" }}>Try again</button>
            {/* A full page load, not client navigation: the app shell is what failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ padding: "12px 24px", borderRadius: 999, border: "1px solid #c9cdd6", color: "#16213b", textDecoration: "none", fontWeight: 600 }}>Home page</a>
          </div>
          {error.digest && <p style={{ marginTop: 24, fontSize: 12, color: "#586174" }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
