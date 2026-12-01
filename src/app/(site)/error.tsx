"use client";

import { ErrorView } from "@ui/error-view";

// A page inside the site failed. The header and footer stay, so guests can keep browsing.
export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView {...props} />;
}
