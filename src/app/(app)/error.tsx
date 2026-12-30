"use client";

import { useEffect } from "react";

// In production Next.js hides the server's error text here, so this message is general.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-16 text-center">
      <h1 className="font-headline-sm text-headline-sm text-on-surface">Could not load this page</h1>
      <p className="max-w-md text-body-md text-on-surface-variant">The server did not return the data for this page. Try again in a moment.</p>
      <button type="button" onClick={() => retry()} className="rounded-xl bg-primary px-4 py-2 font-label-md text-label-md text-on-primary hover:bg-primary-container">
        Try again
      </button>
    </div>
  );
}
