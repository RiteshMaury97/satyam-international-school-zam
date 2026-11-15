import { NextRequest, NextResponse } from "next/server";
import { ImageKitUploadError, uploadImageKitFile } from "@/lib/imagekit";
import { admissionEnquirySchema } from "@/lib/admission-schema";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { sendAdminFormNotification } from "@/lib/admin-email-notifications";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import {
  notifyPublicForm,
  notifyUploadFailure,
} from "@/lib/notifications/service";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";

const RATE_LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;
const documentFields = [
  "studentPhoto",
  "marksheet",
  "birthCertificate",
  "studentAadhaar",
  "fatherAadhaar",
  "motherAadhaar",
  "transferCertificate",
] as const;
const requiredDocumentFields = [
  "studentPhoto",
  "marksheet",
  "birthCertificate",
  "studentAadhaar",
  "fatherAadhaar",
  "motherAadhaar",
] as const;

type AdmissionAttachment = {
  kind: string;
  publicId: string;
  fileId: string;
  url: string;
  storageProvider: "imagekit";
  resourceType: "image" | "raw";
  format: string;
  originalName: string;
  contentType: string;
  size: number;
};
class InvalidAdmissionAttachment extends Error {}
async function uploadAdmissionFile(
  kind: string,
  file: File,
): Promise<AdmissionAttachment> {
  const formats: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
  };
  const format = formats[file.type];
  const photo = kind === "studentPhoto";
  const extension = file.name.split(".").pop()?.toLowerCase();
  const matchingExtension =
    extension === format || (format === "jpg" && extension === "jpeg");
  const safeName =
    file.name.length > 0 &&
    file.name.length <= 180 &&
    !/[\\/\u0000-\u001f\u007f]/.test(file.name) &&
    file.name !== "." &&
    file.name !== "..";
  if (
    !format ||
    !matchingExtension ||
    !safeName ||
    file.size <= 0 ||
    file.size > 5 * 1024 * 1024 ||
    (photo && !file.type.startsWith("image/"))
  ) {
    throw new InvalidAdmissionAttachment(
      `${kind} must be a clear JPG, PNG${photo ? " image" : " or PDF"} no larger than 5 MB.`,
    );
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const valid =
    file.type === "application/pdf"
      ? buffer.subarray(0, 5).toString() === "%PDF-"
      : file.type === "image/jpeg"
        ? buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
        : buffer
            .subarray(0, 8)
            .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (!valid)
    throw new InvalidAdmissionAttachment(
      `${kind} does not match the selected file type.`,
    );
  const resourceType = file.type.startsWith("image/") ? "image" : "raw";
  try {
    const result = await uploadImageKitFile(
      buffer,
      file.name,
      "sis-school/admission-applications",
      true,
    );
    return {
      kind,
      publicId: result.filePath,
      fileId: result.fileId,
      url: result.url,
      storageProvider: "imagekit",
      resourceType,
      format: result.format || format,
      originalName: file.name.slice(0, 180),
      contentType: file.type,
      size: file.size,
    };
  } catch (error) {
    if (error instanceof ImageKitUploadError) throw error;
    throw new ImageKitUploadError(
      503,
      error instanceof Error
        ? error.message
        : "ImageKit rejected the document upload.",
    );
  }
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
  const ref = db.collection("admissionRateLimitsV2").doc(ipHash);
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

async function releaseRateLimit(ipHash: string): Promise<void> {
  const ref = getFirebaseAdminFirestore()
    .collection("admissionRateLimitsV2")
    .doc(ipHash);
  await getFirebaseAdminFirestore().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return;
    const count =
      typeof snapshot.data()?.count === "number"
        ? (snapshot.data()!.count as number)
        : 0;
    if (count <= 1)
      transaction.update(ref, { count: 0, updatedAt: new Date() });
    else transaction.update(ref, { count: count - 1, updatedAt: new Date() });
  });
}

async function sendNotification(
  enquiry: Record<string, string>,
  attachmentNames: string[],
): Promise<void> {
  await sendAdminFormNotification({
    subject: "New admission application | Satyam International School",
    title: "New admission application",
    reference: enquiry["Enquiry ID"] ?? "",
    fields: enquiry,
    notes: [
      `Documents received: ${attachmentNames.join(", ")}`,
      "Identity numbers and document files are available through the authorized admin submissions panel.",
    ],
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const ipHash = sha256Hex(ip);
  let rateLimitReserved = false;

  let body: unknown;
  const files = new Map<string, File>();
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 36 * 1024 * 1024)
    return NextResponse.json(
      { error: "The application upload must be 35 MB or smaller." },
      { status: 413 },
    );
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const payload: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          if (!key.startsWith("document_"))
            return NextResponse.json(
              { error: "An unsupported file field was submitted." },
              { status: 400 },
            );
          const kind = key.slice("document_".length);
          if (!documentFields.includes(kind as (typeof documentFields)[number]))
            return NextResponse.json(
              { error: "An unsupported document field was submitted." },
              { status: 400 },
            );
          if (files.has(kind))
            return NextResponse.json(
              { error: "Only one file per document field is allowed." },
              { status: 400 },
            );
          files.set(kind, value);
        } else if (typeof value === "string") payload[key] = value;
      }
      body = payload;
    } else body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error:
          "The submitted form data could not be read. Please check the form and try again.",
      },
      { status: 400 },
    );
  }

  const unsupportedFile = [...files.keys()].find(
    (key) => !documentFields.includes(key as (typeof documentFields)[number]),
  );
  if (unsupportedFile)
    return NextResponse.json(
      { error: "An unsupported document field was submitted." },
      { status: 400 },
    );
  if (
    files.size > documentFields.length ||
    [...files.values()].reduce((total, file) => total + file.size, 0) >
      35 * 1024 * 1024
  )
    return NextResponse.json(
      { error: "Upload no more than seven documents totaling 35 MB." },
      { status: 413 },
    );

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "The submitted form data is invalid." },
      { status: 400 },
    );
  }

  const payload = body as Record<string, unknown>;
  for (const field of ["guardianIsParent", "consent"] as const) {
    if (payload[field] === "true") payload[field] = true;
    else if (payload[field] === "false") payload[field] = false;
  }
  const turnstileToken =
    typeof payload.turnstileToken === "string" ? payload.turnstileToken : "";
  const formPayload = Object.fromEntries(
    Object.entries(payload).filter(([key]) => key !== "turnstileToken"),
  );
  const parsed = admissionEnquirySchema.safeParse(formPayload);

  if (!parsed.success) {
    return validationErrorResponse(
      parsed.error,
      "Check the required fields and try again.",
      400,
    );
  }

  if (parsed.data.website !== "") {
    return NextResponse.json(
      { error: "The submission could not be accepted." },
      { status: 400 },
    );
  }

  const missingDocument = requiredDocumentFields.find(
    (field) => !files.has(field),
  );
  if (missingDocument)
    return NextResponse.json(
      {
        error: `Upload the required ${missingDocument.replace(/([A-Z])/g, " $1").toLowerCase()} document.`,
      },
      { status: 400 },
    );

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

    const production = process.env.NODE_ENV === "production";
    const allowed = !production || (await enforceRateLimit(ipHash));
    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "You have reached the limit of 5 enquiries in one hour. Please try again later or call the school.",
        },
        { status: 429 },
      );
    }
    rateLimitReserved = production;

    const { website, aadhaarNumber, panNumber, consent, ...enquiry } = parsed.data;
    void website;
    const db = getFirebaseAdminFirestore();
    const attachments: AdmissionAttachment[] = [];
    for (const [kind, file] of files)
      attachments.push(await uploadAdmissionFile(kind, file));
    const document = {
      ...enquiry,
      privacyConsent: {
        granted: consent,
        purpose: "assess-admission-application",
        policyPath: "/privacy-policy",
        policyVersion: "2026-11-15",
        recordedAt: new Date(),
      },
      aadhaarNumber,
      panNumber,
      attachments,
      status: "new",
      createdAt: new Date(),
      createdBy: "public",
      assignedToUid: [],
      updatedAt: new Date(),
      hashedIp: ipHash,
    };

    const saved = await db
      .collection(getAdminCollectionName("admissionEnquiries")!)
      .add(document);
    void notifyPublicForm({
      type: "admission.submitted",
      submissionId: saved.id,
    });
    rateLimitReserved = false;

    try {
      const notificationData: Record<string, string> = {
        "Enquiry ID": saved.id,
        Student: enquiry.studentName,
        Father: enquiry.fatherName || enquiry.guardianName,
        Mother: enquiry.motherName || "Not provided",
        Phone: enquiry.phone,
        Email: enquiry.email || "Not provided",
        "Date of birth": enquiry.dateOfBirth,
        "Class applying for": enquiry.classApplyingFor,
        "Previous school": enquiry.previousSchool || "Not provided",
        "Academic history": `${enquiry.lastClassPassed}; ${enquiry.board || "Board not provided"}; ${enquiry.previousResult}`,
        "Other information": enquiry.message || "Not provided",
        "Student Aadhaar": "Stored securely; view in authorized admin panel",
        PAN: "Stored securely; view in authorized admin panel",
      };
      await sendNotification(
        notificationData,
        attachments.map((item) => item.originalName),
      );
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
    if (rateLimitReserved) {
      try {
        await releaseRateLimit(ipHash);
      } catch (releaseError) {
        console.error(
          "Could not release failed admission rate-limit reservation:",
          releaseError,
        );
      }
    }
    if (error instanceof InvalidAdmissionAttachment)
      return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof ImageKitUploadError) {
      void notifyUploadFailure("admission-attachment");
      console.error(
        "ImageKit admission document upload failed:",
        error.status,
        error.message,
      );
      return NextResponse.json(
        {
          error:
            "The document storage service is unavailable. Please retry with JPG, PNG, or PDF files, or contact the school office if the problem continues.",
        },
        { status: 503 },
      );
    }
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
