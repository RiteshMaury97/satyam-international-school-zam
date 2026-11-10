import "server-only";
import nodemailer from "nodemailer";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
}
function transport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!host || !user || !pass)
    throw new Error("SMTP notification settings are incomplete.");
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}
export async function sendCareerNotice(
  to: string,
  subject: string,
  message: string,
): Promise<void> {
  const from =
    process.env.SCHOOL_FROM_EMAIL ||
    process.env.SMTP_FROM ||
    process.env.SMTP_USER;
  if (!from) throw new Error("School sender email is not configured.");
  await transport().sendMail({
    from,
    to,
    subject,
    text: message,
    html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#142456"><h2>Satyam International School</h2><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p></div>`,
  });
}
export async function deliverCareerMail(
  applicationId: string,
  kind: string,
  to: string,
  subject: string,
  message: string,
): Promise<boolean> {
  const ref = getFirebaseAdminFirestore().collection("careerEmailLogs").doc();
  let errorMessage = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await sendCareerNotice(to, subject, message);
      await ref.set({
        applicationId,
        kind,
        recipient: to,
        subject,
        status: "sent",
        attempts: attempt,
        updatedAt: new Date(),
      });
      return true;
    } catch (error) {
      errorMessage =
        error instanceof Error ? error.message : "Email delivery failed.";
      await ref.set(
        {
          applicationId,
          kind,
          recipient: to,
          subject,
          status: "retrying",
          attempts: attempt,
          lastError: errorMessage,
          updatedAt: new Date(),
        },
        { merge: true },
      );
      if (attempt < 3)
        await new Promise((resolve) => setTimeout(resolve, attempt * 400));
    }
  }
  await ref.set(
    { status: "failed", lastError: errorMessage, updatedAt: new Date() },
    { merge: true },
  );
  return false;
}

export async function getCareerNotificationEmail(): Promise<string> {
  const snapshot = await getFirebaseAdminFirestore()
    .collection("careerSettings")
    .doc("recruitment")
    .get();
  const value = snapshot.data()?.notificationEmail;
  return typeof value === "string" && value
    ? value
    : process.env.CAREER_NOTIFICATION_EMAIL || process.env.NOTIFY_EMAIL || "";
}
