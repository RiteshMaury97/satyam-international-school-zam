import { createHash, randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import type { UploadApiResponse } from "cloudinary";
import {
  complaintSchema,
  generalEnquirySchema,
  parentComplaintSchema,
  studentComplaintSchema,
} from "@/lib/contact-form-schemas";
import { getCloudinary } from "@/lib/cloudinary";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

const RATE_LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;

const formConfig = {
  enquiry: {
    collection: "generalEnquiries",
    label: "General enquiry",
    schema: generalEnquirySchema,
  },
  "parent-complaint": {
    collection: "parentComplaints",
    label: "Parent complaint",
    schema: parentComplaintSchema,
  },
  "student-complaint": {
    collection: "studentComplaints",
    label: "Student complaint",
    schema: studentComplaintSchema,
  },
} as const;

type FormType = keyof typeof formConfig;

type ComplaintAttachment = {
  publicId: string;
  format: string;
  originalName: string;
  contentType: string;
  size: number;
};

class InvalidComplaintAttachment extends Error {}

async function uploadComplaintAttachment(
  file: File,
): Promise<ComplaintAttachment> {
  const allowedTypes = new Map([
    ["application/pdf", "pdf"],
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
  ]);
  const extension = allowedTypes.get(file.type);
  if (!extension || file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new InvalidComplaintAttachment(
      "Upload a PDF, JPG or PNG file no larger than 5 MB.",
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const isPdf =
    file.type === "application/pdf" &&
    buffer.subarray(0, 5).toString() === "%PDF-";
  const isJpeg =
    file.type === "image/jpeg" &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isPng =
    file.type === "image/png" &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (!isPdf && !isJpeg && !isPng) {
    throw new InvalidComplaintAttachment(
      "The selected file does not match its PDF, JPG or PNG type.",
    );
  }

  const publicId = `${randomUUID()}.${extension}`;
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = getCloudinary().uploader.upload_stream(
      {
        folder: "sis-school/student-complaints",
        public_id: publicId,
        resource_type: "raw",
        type: "authenticated",
        overwrite: false,
      },
      (error, uploaded) => {
        if (error) reject(error);
        else if (!uploaded)
          reject(new Error("The file upload did not complete."));
        else resolve(uploaded);
      },
    );
    Readable.from([buffer]).pipe(stream);
  });

  return {
    publicId: result.public_id,
    format: result.format || extension,
    originalName: file.name.slice(0, 180),
    contentType: file.type,
    size: file.size,
  };
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
}

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("Turnstile server secret is not configured.");

  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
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

async function allowRequest(ipHash: string): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("contactFormRateLimits").doc(ipHash);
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
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character] ?? character,
  );
}

async function sendNotification(
  label: string,
  record: Record<string, unknown>,
  id: string,
): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  const to = process.env.NOTIFY_EMAIL || "sischoolzam@gmail.com";

  if (!host || !user || !password || !from)
    throw new Error("SMTP notification settings are incomplete.");

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });

  const rows = Object.entries(record)
    .filter(([key]) => key !== "website")
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHtml(key)}</strong>: ${escapeHtml(String(value ?? ""))}</p>`,
    )
    .join("");

  await transporter.sendMail({
    from,
    to,
    subject: `${label} | Satyam International School`,
    text: [
      `${label}`,
      `Reference: ${id}`,
      ...Object.entries(record).map(
        ([key, value]) => `${key}: ${String(value ?? "")}`,
      ),
    ].join("\n"),
    html: `<h2>${escapeHtml(label)}</h2><p><strong>Reference:</strong> ${escapeHtml(id)}</p>${rows}`,
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  const { type } = await context.params;
  if (!Object.hasOwn(formConfig, type)) {
    return NextResponse.json(
      { error: "This form type is not supported." },
      { status: 404 },
    );
  }

  const formType = type as FormType;
  const config = formConfig[formType];
  const ip = getClientIp(request);
  const ipHash = hash(ip);

  let body: unknown;
  let attachmentFile: File | null = null;
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const payload: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (key === "attachment" && value instanceof File && value.size > 0) {
          attachmentFile = value;
        } else if (typeof value === "string") {
          payload[key] = value;
        }
      }
      body = payload;
    } else {
      body = await request.json();
    }
  } catch {
    return NextResponse.json(
      { error: "The submitted form data could not be read. Please try again." },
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
  const token =
    typeof payload.turnstileToken === "string" ? payload.turnstileToken : "";
  const parsed = config.schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Check the form fields and try again.",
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

  if (attachmentFile && formType !== "student-complaint") {
    return NextResponse.json(
      { error: "Attachments are only accepted with student complaints." },
      { status: 400 },
    );
  }

  if (!token) {
    return NextResponse.json(
      { error: "Complete the security check before submitting." },
      { status: 400 },
    );
  }

  try {
    if (!(await verifyTurnstile(token, ip))) {
      return NextResponse.json(
        {
          error:
            "The security check was not verified. Complete it again and retry.",
        },
        { status: 400 },
      );
    }

    if (!(await allowRequest(ipHash))) {
      return NextResponse.json(
        {
          error:
            "You have reached the limit of 5 messages in one hour. Please try again later or call the school.",
        },
        { status: 429 },
      );
    }

    const { website, ...fields } = parsed.data;
    void website;
    const db = getFirebaseAdminFirestore();
    let attachment: ComplaintAttachment | undefined;
    if (attachmentFile) {
      try {
        attachment = await uploadComplaintAttachment(attachmentFile);
      } catch (uploadError) {
        if (uploadError instanceof InvalidComplaintAttachment) {
          return NextResponse.json(
            { error: uploadError.message },
            { status: 400 },
          );
        }
        throw uploadError;
      }
    }
    const saved = await db.collection(config.collection).add({
      ...fields,
      ...(attachment ? { attachment } : {}),
      status: "new",
      createdAt: new Date(),
      hashedIp: ipHash,
    });

    try {
      await sendNotification(config.label, fields, saved.id);
    } catch (emailError) {
      console.error(
        `${config.label} saved but notification email failed:`,
        emailError,
      );
    }

    return NextResponse.json(
      { message: "Message received. The school office will review it." },
      { status: 201 },
    );
  } catch (error) {
    console.error(`${config.label} submission failed:`, error);
    return NextResponse.json(
      {
        error:
          "We could not save your message right now. Please try again or call +91 91258 84343.",
      },
      { status: 500 },
    );
  }
}
