"use client";
import { useEffect } from "react";

export function PaperViewCounter({ paperId }: { paperId: string }) {
  useEffect(() => {
    void fetch(`/api/cbse-model-papers/${paperId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "view" }),
    });
  }, [paperId]);
  return null;
}
