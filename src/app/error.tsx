"use client";

import { ErrorView } from "@ui/error-view";

// Catches failures in the site layout itself (header or footer data), where the page-level
// error screen can't help. The root layout, fonts and theme still load.
export default function RootError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main">
      <ErrorView {...props} />
    </main>
  );
}
