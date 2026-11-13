"use client";

import { ServerErrorView } from "@/components/shared/errors/ServerErrorView";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <ServerErrorView reset={reset} />
      </body>
    </html>
  );
}
