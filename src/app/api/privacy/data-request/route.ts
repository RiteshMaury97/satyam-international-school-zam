import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { privacyRequestSchema } from "@/lib/contact-form-schemas";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { sendAdminFormNotification } from "@/lib/admin-email-notifications";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { notifyPublicForm } from "@/lib/notifications/service";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";

async function verifyCaptcha(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("Turnstile is not configured.");
  const result = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      cache: "no-store",
    },
  );
  if (!result.ok) return false;
  const body: { success?: boolean } = await result.json();
  return body.success === true;
}

async function allowed(ip: string) {
  const db = getFirebaseAdminFirestore();
  const key = sha256Hex(ip);
  const ref = db.collection("privacyRequestRateLimits").doc(key);
  const now = Date.now();
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const start = Number(data?.windowStart ?? 0);
    const count = now - start < 60 * 60 * 1000 ? Number(data?.count ?? 0) : 0;
    if (count >= 3) return false;
    transaction.set(ref, {
      windowStart: count === 0 ? now : start,
      count: count + 1,
      updatedAt: now,
    });
    return true;
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    if (!(await allowed(ip)))
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": "3600" } },
      );
    const body: unknown = await request.json();
    const parsed = privacyRequestSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Check the request details.",
        },
        { status: 400 },
      );
    if (parsed.data.website)
      return NextResponse.json({ error: "Request rejected." }, { status: 400 });
    if (!(await verifyCaptcha(parsed.data.turnstileToken, ip)))
      return NextResponse.json(
        { error: "Complete the security check and try again." },
        { status: 400 },
      );

    const db = getFirebaseAdminFirestore();
    const ref = db.collection(getAdminCollectionName("privacyRequests")!).doc();
    const requestType = parsed.data.requestType;
    await ref.create({
      name: parsed.data.name,
      email: parsed.data.email,
      requestType,
      details: parsed.data.details,
      status: "new",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: "public",
      assignedToUid: [],
    });
    void notifyPublicForm({ type: "privacy.requested", submissionId: ref.id });
    await sendAdminFormNotification({
      subject: `Privacy ${requestType} request | Satyam International School`,
      title: `Privacy ${requestType} request`,
      reference: ref.id,
      fields: {
        Name: parsed.data.name,
        Email: parsed.data.email,
        Request: requestType,
        Details: parsed.data.details || "No additional details",
      },
      notes: [
        "Verify the requester's identity and authority before disclosing or deleting personal information.",
      ],
    }).catch((error) =>
      console.error("Privacy request notification failed:", error),
    );
    return NextResponse.json({ submitted: true, reference: ref.id });
  } catch (error) {
    console.error("Privacy request could not be submitted:", error);
    return NextResponse.json(
      {
        error:
          "The request could not be submitted. Please email sischoolzam@gmail.com.",
      },
      { status: 503 },
    );
  }
}
