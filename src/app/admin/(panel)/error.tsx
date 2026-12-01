"use client";

import Link from "next/link";
import { useEffect } from "react";

// An admin page or button failed (for example the database is unreachable). The sidebar stays.
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-lg px-6 py-20 text-center">
      <h1 className="font-serif text-3xl">That didn&apos;t work</h1>
      <p className="mt-3 text-sm text-stone-600">The last action or page load failed, so nothing was changed. Try again. If it keeps happening, check that the database is up and look for this reference in the Vercel logs.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white">Try again</button>
        <Link href="/admin" className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold">Dashboard</Link>
      </div>
      {error.digest && <p className="mt-6 text-xs text-stone-500">Reference: <code>{error.digest}</code></p>}
    </div>
  );
}
