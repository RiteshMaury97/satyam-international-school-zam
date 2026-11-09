import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { admissionEnquirySchema } from "@/lib/admission-schema";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

const RATE_LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    throw new Error("Turnstile server secret is not configured.");
  }

  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: ip,
  });

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    },
  );

  if (!response.ok) return false;

  const result: { success?: boolean } = await response.json();
  return result.success === true;
}

async function enforceRateLimit(ipHash: string): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("admissionRateLimits").doc(ipHash);
  const now = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const windowStart =
      typeof data?.windowStart === "number" ? data.windowStart : now;
    const count = typeof data?.count === "number" ? data.count : 0;

    if (!snapshot.exists || now - windowStart >= WINDOW_MS) {
      transaction.set(ref, {
        windowStart: now,
        count: 1,
        updatedAt: new Date(now),
      });
      return true;
    }

    if (count >= RATE_LIMIT) return false;

    transaction.update(ref, { count: count + 1, updatedAt: new Date(now) });
    return true;
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

async function sendNotification(
  enquiry: Record<string, string>,
): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  const to = process.env.NOTIFY_EMAIL || "sischoolzam@gmail.com";

  if (!host || !user || !password || !from) {
    throw new Error("SMTP notification settings are incomplete.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });

  const rows = Object.entries(enquiry)
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHtml(key)}</strong>: ${escapeHtml(value)}</p>`,
    )
    .join("");

  await transporter.sendMail({
    from,
    to,
    subject: "New admission enquiry | Satyam International School",
    text: Object.entries(enquiry)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n"),
    html: `<h2>New admission enquiry</h2>${rows}`,
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const ipHash = sha256(ip);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error:
          "The submitted form data could not be read. Please check the form and try again.",
      },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "The submitted form data is invalid." },
      { status: 400 },
    );
  }

  const payload = body as Record<string, unknown>;
  const turnstileToken =
    typeof payload.turnstileToken === "string" ? payload.turnstileToken : "";
  const parsed = admissionEnquirySchema.safeParse(payload);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error:
          firstIssue?.message ?? "Check the required fields and try again.",
      },
      { status: 400 },
    );
  }

  if (parsed.data.website !== "") {
    return NextResponse.json(
      { error: "The submission could not be accepted." },
      { status: 400 },
    );
  }

  if (!turnstileToken) {
    return NextResponse.json(
      { error: "Complete the security check before submitting your enquiry." },
      { status: 400 },
    );
  }

  try {
    const verified = await verifyTurnstile(turnstileToken, ip);
    if (!verified) {
      return NextResponse.json(
        {
          error:
            "The security check was not verified. Complete it again and retry.",
        },
        { status: 400 },
      );
    }

    const allowed = await enforceRateLimit(ipHash);
    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "You have reached the limit of 5 enquiries in one hour. Please try again later or call the school.",
        },
        { status: 429 },
      );
    }

    const { website, ...enquiry } = parsed.data;
    void website;
    const db = getFirebaseAdminFirestore();
    const document = {
      ...enquiry,
      status: "new",
      createdAt: new Date(),
      hashedIp: ipHash,
    };

    const saved = await db.collection("admissionEnquiries").add(document);

    try {
      const notificationData: Record<string, string> = {
        "Enquiry ID": saved.id,
        "Parent or guardian": enquiry.parentName,
        Phone: enquiry.phone,
        Email: enquiry.email || "Not provided",
        Child: enquiry.childName,
        "Date of birth": enquiry.dateOfBirth,
        "Class applying for": enquiry.classApplyingFor,
        "Previous school": enquiry.previousSchool || "Not provided",
        Address: enquiry.address || "Not provided",
        Message: enquiry.message || "Not provided",
      };
      await sendNotification(notificationData);
    } catch (emailError) {
      console.error(
        "Admission enquiry saved but notification email failed:",
        emailError,
      );
    }

    return NextResponse.json(
      { message: "Enquiry received. Our admission team will contact you." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Admission enquiry submission failed:", error);
    return NextResponse.json(
      {
        error:
          "We could not save your enquiry right now. Please try again or call +91 91258 84343.",
      },
      { status: 500 },
    );
  }
}
