import { NextRequest, NextResponse } from "next/server";
import {
  generalEnquirySchema,
  parentComplaintSchema,
  studentComplaintSchema,
} from "@/lib/contact-form-schemas";
import { ImageKitUploadError, uploadImageKitFile } from "@/lib/imagekit";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { sendAdminFormNotification } from "@/lib/admin-email-notifications";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import {
  notifyPublicForm,
  notifyUploadFailure,
} from "@/lib/notifications/service";
import { getAdminResource } from "@/lib/admin-resource-registry";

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
  storageProvider: "imagekit";
  publicId: string;
  fileId: string;
  url: string;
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
  const originalExtension = file.name.split(".").pop()?.toLowerCase();
  const extensionMatches =
    originalExtension === extension ||
    (extension === "jpg" && originalExtension === "jpeg");
  const safeName =
    file.name.length > 0 &&
    file.name.length <= 180 &&
    !/[\\/\u0000-\u001f\u007f]/.test(file.name) &&
    file.name !== "." &&
    file.name !== "..";
  if (
    !extension ||
    !extensionMatches ||
    !safeName ||
    file.size === 0 ||
    file.size > 5 * 1024 * 1024
  ) {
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

  const result = await uploadImageKitFile(
    buffer,
    file.name,
    "sis-school/student-complaints",
    true,
  );

  return {
    storageProvider: "imagekit",
    publicId: result.filePath,
    fileId: result.fileId,
    url: result.url,
    format: result.format || extension,
    originalName: file.name.slice(0, 180),
    contentType: file.type,
    size: file.size,
  };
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

async function sendNotification(
  label: string,
  record: Record<string, unknown>,
  id: string,
): Promise<void> {
  const fields = Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => !["website", "hashedIp"].includes(key))
      .map(([key, value]) => [
        key,
        typeof value === "object" && value !== null && "originalName" in value
          ? `Received ${String(value.originalName)}; available in Admin Submissions.`
          : String(value ?? ""),
      ]),
  );
  await sendAdminFormNotification({
    subject: `${label} | Satyam International School`,
    title: label,
    reference: id,
    fields,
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
  const ipHash = sha256Hex(ip);
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  const multipart =
    request.headers.get("content-type")?.includes("multipart/form-data") ??
    false;
  if (contentLength > (multipart ? 6 : 1) * 1024 * 1024)
    return NextResponse.json(
      { ok: false, message: "Submitted form data exceeds the allowed size." },
      { status: 413 },
    );

  let body: unknown;
  let attachmentFile: File | null = null;
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const payload: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          if (key !== "attachment" || attachmentFile)
            return NextResponse.json(
              {
                ok: false,
                message: "Only one complaint attachment is allowed.",
              },
              { status: 400 },
            );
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
  const formPayload = Object.fromEntries(
    Object.entries(payload).filter(([key]) => key !== "turnstileToken"),
  );
  const parsed = config.schema.safeParse(formPayload);

  if (!parsed.success) {
    return validationErrorResponse(
      parsed.error,
      "Check the form fields and try again.",
      400,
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

    const { website, privacyConsent, ...fields } = parsed.data;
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
    const registryEntry = getAdminResource(config.collection);
    if (!registryEntry || registryEntry.class !== "B")
      return NextResponse.json(
        { error: "This form is unavailable." },
        { status: 404 },
      );
    const saved = await db.collection(String(registryEntry.collection)).add({
      ...fields,
      privacyConsent: {
        granted: privacyConsent,
        purpose: "respond-to-form-submission",
        policyPath: "/privacy-policy",
        policyVersion: "2026-11-15",
        recordedAt: new Date(),
      },
      ...(attachment ? { attachment } : {}),
      status: "new",
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "public",
      assignedToUid: [],
      hashedIp: ipHash,
    });
    const notificationType =
      type === "enquiry"
        ? "enquiry.submitted"
        : type === "parent-complaint"
          ? "complaint.parent_submitted"
          : "complaint.student_submitted";
    void notifyPublicForm({ type: notificationType, submissionId: saved.id });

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
    if (error instanceof ImageKitUploadError) {
      void notifyUploadFailure(`${type}-attachment`);
      console.error(
        "ImageKit complaint document upload failed:",
        error.status,
        error.message,
      );
      return NextResponse.json(
        {
          error:
            "Secure document storage is unavailable. Please try again later or contact the school office.",
        },
        { status: 503 },
      );
    }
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
