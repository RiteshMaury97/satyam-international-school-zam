import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { FieldValue } from "firebase-admin/firestore";
import { applicationSchema } from "@/features/careers/schemas";
import { positionQuestions } from "@/features/careers/position-questions";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { deleteImageKitFile } from "@/lib/imagekit";
import {
  notifyPublicForm,
  notifyUploadFailure,
} from "@/lib/notifications/service";
import {
  deliverCareerMail,
  getCareerNotificationEmail,
} from "@/lib/email/career-notifications";
import { privateDigest } from "@/features/careers/services/ids";
import { getClientIp } from "@/lib/server/request";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";
import {
  allowCareerSubmission,
  CareerDocumentStorageError,
  releaseCareerSubmission,
  uploadCareerDocument,
  verifyCareerTurnstile,
  type UploadedCareerFile,
} from "@/features/careers/services/application-security";
import {
  validateCareerFile,
  type CareerFileKind,
} from "@/features/careers/services/document-validation";

export const runtime = "nodejs";
async function removeUploads(files: UploadedCareerFile[]) {
  await Promise.all(
    files.map((file) => deleteImageKitFile(file.fileId).catch(() => undefined)),
  );
}
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin)
    return NextResponse.json(
      { error: "Application must be submitted from this website." },
      { status: 403 },
    );
  const filesUploaded: UploadedCareerFile[] = [];
  let saved = false;
  let ip = "";
  let rateLimitReserved = false;
  try {
    ip = getClientIp(request);
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 22 * 1024 * 1024)
      return NextResponse.json(
        {
          ok: false,
          message: "Application documents must total 20 MB or less.",
        },
        { status: 413 },
      );
    const form = await request.formData();
    const allowedFormKeys = new Set([
      "application",
      "resume",
      "photo",
      "documents",
    ]);
    if ([...form.keys()].some((key) => !allowedFormKeys.has(key)))
      return NextResponse.json(
        { ok: false, message: "The upload contains an unsupported field." },
        { status: 400 },
      );
    if (
      form.getAll("application").length !== 1 ||
      form.getAll("resume").length !== 1 ||
      form.getAll("photo").length > 1
    )
      return NextResponse.json(
        {
          ok: false,
          message:
            "Provide one application, one resume field, and at most one photo.",
        },
        { status: 400 },
      );
    const raw = form.get("application");
    if (typeof raw !== "string")
      return NextResponse.json(
        { error: "Application details are required." },
        { status: 400 },
      );
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      return NextResponse.json(
        { error: "Application details are invalid." },
        { status: 400 },
      );
    }
    const validation = applicationSchema.safeParse(parsed);
    if (!validation.success)
      return validationErrorResponse(
        validation.error,
        "Check the application details.",
        400,
      );
    const applicant = validation.data;
    if (!(await verifyCareerTurnstile(applicant.turnstileToken || "", ip)))
      return NextResponse.json(
        { error: "Please complete the security check and try again." },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const jobDoc = await db.collection("careerJobs").doc(applicant.jobId).get();
    const job = jobDoc.data();
    const today = new Date().toISOString().slice(0, 10);
    if (
      !jobDoc.exists ||
      job?.status !== "published" ||
      (typeof job.closingDate === "string" && job.closingDate < today)
    )
      return NextResponse.json(
        { error: "This vacancy is no longer accepting applications." },
        { status: 400 },
      );
    const jobQuestions = Array.isArray(job.questions)
      ? job.questions.filter(
          (
            question,
          ): question is { id: string; label: string; required: boolean } =>
            Boolean(question) &&
            typeof question === "object" &&
            typeof question.id === "string" &&
            typeof question.label === "string" &&
            typeof question.required === "boolean",
        )
      : [];
    const allowedAnswers = new Set(
      positionQuestions({
        title: String(job.title ?? ""),
        questions: jobQuestions,
      }).map((question) => question.id),
    );
    const unknownAnswer = Object.keys(applicant.answers).find(
      (key) => !allowedAnswers.has(key),
    );
    if (unknownAnswer)
      return NextResponse.json(
        {
          ok: false,
          message: "An unsupported position question was submitted.",
        },
        { status: 400 },
      );
    const missingAnswer = jobQuestions.find(
      (question) =>
        question.required && !applicant.answers[question.id]?.trim(),
    );
    if (missingAnswer)
      return NextResponse.json(
        {
          ok: false,
          message: "Answer all required position questions.",
          errors: {
            [`answers.${missingAnswer.id}`]: "Answer this required question.",
          },
        },
        { status: 422 },
      );
    const duplicateRef = db
      .collection("careerApplicationDedupe")
      .doc(privateDigest(`${jobDoc.id}:${applicant.email}`));
    if ((await duplicateRef.get()).exists)
      return NextResponse.json(
        {
          error:
            "An application for this vacancy has already been received from this email address.",
        },
        { status: 409 },
      );
    const selectedFiles = [
      form.get("resume"),
      ...form.getAll("documents"),
      form.get("photo"),
    ];
    if (selectedFiles.some((item) => item instanceof File && item.size === 0))
      return NextResponse.json(
        { ok: false, message: "Selected files must not be empty." },
        { status: 400 },
      );
    const files = selectedFiles.filter(
      (item): item is File => item instanceof File,
    );
    if (
      form.getAll("documents").some((item) => !(item instanceof File)) ||
      (form.get("photo") !== null && !(form.get("photo") instanceof File))
    )
      return NextResponse.json(
        { ok: false, message: "Each uploaded document must be a file." },
        { status: 400 },
      );
    if (!files.some((file) => file === form.get("resume")))
      return NextResponse.json(
        { error: "A resume is required." },
        { status: 400 },
      );
    if (
      files.length > 12 ||
      files.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024
    )
      return NextResponse.json(
        { error: "Upload no more than 12 files or 20 MB total." },
        { status: 400 },
      );
    const fileValidations = files.map((file) => {
      const kind: CareerFileKind =
        file === form.get("resume")
          ? "resume"
          : file === form.get("photo")
            ? "photo"
            : "document";
      return { kind, file };
    });
    let validatedFiles: { file: File; kind: CareerFileKind; buffer: Buffer }[];
    try {
      validatedFiles = await Promise.all(
        fileValidations.map(async ({ file, kind }) => {
          const buffer = Buffer.from(await file.arrayBuffer());
          validateCareerFile(file.type, file.size, buffer, kind, file.name);
          return { file, kind, buffer };
        }),
      );
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          message:
            error instanceof Error ? error.message : "A file is invalid.",
        },
        { status: 400 },
      );
    }
    if (!(await allowCareerSubmission(ip)))
      return NextResponse.json(
        {
          error: "Too many applications from this connection. Try again later.",
        },
        { status: 429 },
      );
    rateLimitReserved = true;
    for (const { file, kind, buffer } of validatedFiles)
      filesUploaded.push(await uploadCareerDocument(file, kind, buffer));

    const storedApplicant = { ...applicant };
    delete storedApplicant.turnstileToken;
    const applicationsCollection =
      getAdminCollectionName("careerApplications")!;
    const ref = db.collection(applicationsCollection).doc();
    const applicationId = `SIS-CAREER-${new Date().getFullYear()}-${randomUUID().replaceAll("-", "").toUpperCase()}`;
    const accepted = await db.runTransaction(async (transaction) => {
      const duplicate = await transaction.get(duplicateRef);
      if (duplicate.exists) return false;
      transaction.create(duplicateRef, {
        applicationId,
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.create(ref, {
        applicationId,
        jobId: jobDoc.id,
        jobTitle: job.title,
        department: job.department,
        applicant: storedApplicant,
        documents: filesUploaded,
        declarationAcceptedAt: FieldValue.serverTimestamp(),
        privacyConsent: {
          accepted: true,
          policyPath: "/privacy-policy",
          acceptedAt: FieldValue.serverTimestamp(),
        },
        status: "submitted",
        createdBy: "public",
        assignedToUid: [],
        statusHistory: [
          {
            status: "submitted",
            changedAt: new Date().toISOString(),
            by: "applicant",
          },
        ],
        submittedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return true;
    });
    if (accepted)
      void notifyPublicForm({
        type: "career.application_submitted",
        submissionId: ref.id,
      });
    if (!accepted) {
      await removeUploads(filesUploaded);
      filesUploaded.length = 0;
      await releaseCareerSubmission(ip);
      rateLimitReserved = false;
      return NextResponse.json(
        {
          error:
            "An application for this vacancy has already been received from this email address.",
        },
        { status: 409 },
      );
    }
    saved = true;
    rateLimitReserved = false;

    const submittedAt = new Date().toISOString();
    const position = String(job.title);
    const appEmail = applicant.email.toLowerCase();
    const applicantMessage = `Dear ${applicant.fullName},\n\nThank you for applying to Satyam International School. We received your application.\nApplication ID: ${applicationId}\nPosition: ${position}\nDepartment: ${String(job.department)}\nSubmission date: ${submittedAt}\nCurrent status: Submitted\n\nOur recruitment team will review your application. Retain your application ID for future communication.\n\nRecruitment Team\nSatyam International School\nhttps://sischool.in`;
    const emails: Promise<boolean>[] = [
      deliverCareerMail(
        ref.id,
        "applicant_confirmation",
        appEmail,
        "Application Received – Satyam International School",
        applicantMessage,
      ),
    ];
    try {
      const adminEmail = await getCareerNotificationEmail();
      if (adminEmail)
        emails.push(
          deliverCareerMail(
            ref.id,
            "admin_new_application",
            adminEmail,
            `New Job Application Received – ${position} – ${applicationId}`,
            `Application ID: ${applicationId}\nApplicant: ${applicant.fullName}\nPosition: ${position}\nDepartment: ${String(job.department)}\nPhone: ${applicant.phone}\nEmail: ${appEmail}\nHighest qualification: ${applicant.qualifications[0]?.qualification || "Not provided"}\nExperience: ${applicant.totalExperience}\nCurrent organisation: ${applicant.organization}\nExpected monthly salary: ${applicant.expectedSalary}\nSubmitted: ${submittedAt}\nStatus: Submitted\nReview: ${process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"}/admin/careers`,
          ),
        );
    } catch (error) {
      console.error(
        "Recruitment administrator notification could not be queued:",
        error,
      );
    }
    const outcomes = await Promise.allSettled(emails);
    try {
      await ref.update({
        emailDelivery: {
          applicant:
            outcomes[0]?.status === "fulfilled" && outcomes[0].value
              ? "sent"
              : "failed",
          administrator:
            outcomes[1]?.status === "fulfilled" && outcomes[1].value
              ? "sent"
              : "failed",
        },
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error(
        "Application email delivery status could not be saved:",
        error,
      );
    }
    return NextResponse.json(
      {
        application: {
          applicationId,
          applicantName: applicant.fullName,
          jobTitle: position,
          submittedAt,
          status: "submitted",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (!saved) await removeUploads(filesUploaded);
    if (rateLimitReserved) {
      try {
        await releaseCareerSubmission(ip);
      } catch (releaseError) {
        console.error(
          "Could not release failed career submission rate limit:",
          releaseError,
        );
      }
    }
    if (error instanceof CareerDocumentStorageError) {
      void notifyUploadFailure("career-application-document");
      console.error(
        "ImageKit career document upload failed:",
        error.status,
        error.message,
      );
      return NextResponse.json(
        {
          error:
            "Secure document storage could not accept the upload. Please try again later or contact the school recruitment office.",
        },
        { status: 503 },
      );
    }
    console.error("Career application submission failed:", error);
    return NextResponse.json(
      {
        ok: false,
        message: "Application could not be submitted. Please try again later.",
      },
      { status: 500 },
    );
  }
}
