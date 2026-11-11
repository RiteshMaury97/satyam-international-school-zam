"use client";

import type { MasterType } from "@/lib/services/masterDataService";
import { useMasterData } from "@/features/master-data/hooks/useMasterData";

export function MasterLabel({
  type,
  id,
  fallback = "—",
  source = "admin",
}: {
  type: MasterType;
  id?: string | null;
  fallback?: string;
  source?: "admin" | "public";
}) {
  const { items, loading } = useMasterData(type, false, source);
  if (!id) return fallback;
  return (
    items.find((item) => item.id === id)?.name ||
    (loading ? "Loading…" : fallback)
  );
}
