"use client";

import { useEffect } from "react";
import { useToast } from "../../ui/Toast/ToastProvider";

export type FormSummaryError = { id: string; label: string; message: string };

type FormErrorSummaryProps = { errors: FormSummaryError[]; title?: string };

export function FormErrorSummary({
  errors,
  title = "Please correct these fields",
}: FormErrorSummaryProps) {
  const { toast } = useToast();
  const summary = errors
    .map(({ label, message }) => `${label}: ${message}`)
    .join(" · ");
  useEffect(() => {
    if (summary) toast({ title, description: summary, variant: "error" });
  }, [summary, title, toast]);
  return null;
}
