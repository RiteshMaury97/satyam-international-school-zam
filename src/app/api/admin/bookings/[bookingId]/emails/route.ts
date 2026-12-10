import { NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { requireScopedAccess } from "@/lib/workspace/scope";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const auth = await authorizeAdminPermission("bookings.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { bookingId } = await params;
  const db = getFirebaseAdminFirestore();
  const booking = await db.collection("bookings").doc(bookingId).get();
  if (!booking.exists)
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  const access = await getAdminScopeContext(auth.admin);
  if (
    !requireScopedAccess(
      access,
      "bookings",
      booking.data() ?? {},
      "ownerUid",
      "B",
    )
  )
    return NextResponse.json(
      { error: "Your role does not allow this action." },
      { status: 403 },
    );
  const rows = await db
    .collection("bookingEmailLogs")
    .where("bookingId", "==", bookingId)
    .orderBy("updatedAt", "desc")
    .limit(30)
    .get();
  return NextResponse.json(
    {
      logs: rows.docs.map((doc) => ({
        id: doc.id,
        recipient: doc.data().recipient,
        kind: doc.data().kind,
        subject: doc.data().subject,
        status: doc.data().status,
        attempts: doc.data().attempts,
        lastError: doc.data().lastError,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
