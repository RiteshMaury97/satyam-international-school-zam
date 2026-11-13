"use client";

import { ServerErrorView } from "@/components/shared/errors/ServerErrorView";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ServerErrorView reset={reset} />;
}
