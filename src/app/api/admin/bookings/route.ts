import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminResource } from "@/lib/admin-resource-registry";
import { getScopedDocuments } from "@/lib/workspace/scope";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("bookings.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const context = await getAdminScopeContext(auth.admin);
    const query = getFirebaseAdminFirestore()
      .collection("bookings")
      .orderBy("createdAt", "desc")
      .limit(500);
    const docs = await getScopedDocuments(
      query,
      context,
      getAdminResource("bookings")!,
    );
    const status = request.nextUrl.searchParams.get("status");
    const search = (
      request.nextUrl.searchParams.get("search") ?? ""
    ).toLowerCase();
    const bookings = docs
      .map((doc): Record<string, unknown> => ({ ...doc.data(), id: doc.id }))
      .filter(
        (row) =>
          (!status || status === "all" || row.status === status) &&
          (!search ||
            [
              row.referenceCode,
              row.topic,
              (row.requester as Record<string, unknown>)?.name,
              (row.requester as Record<string, unknown>)?.email,
            ].some((value) =>
              String(value ?? "")
                .toLowerCase()
                .includes(search),
            )),
      );
    const counts = {
      total: bookings.length,
      pending: bookings.filter((row) => row.status === "pending").length,
      upcoming: bookings.filter((row) =>
        ["pending", "confirmed", "rescheduled"].includes(String(row.status)),
      ).length,
      cancelled: bookings.filter((row) => row.status === "cancelled").length,
    };
    return NextResponse.json(
      { bookings, counts },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error(
      "Bookings admin list failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Bookings could not be loaded." },
      { status: 500 },
    );
  }
}
