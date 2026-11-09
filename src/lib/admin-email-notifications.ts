import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ] ?? character,
  );
}

async function getNotificationRecipients(): Promise<string[]> {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const recipients = new Set<string>();
  const configured = process.env.NOTIFY_EMAIL || "sischoolzam@gmail.com";
  recipients.add(configured.toLowerCase());
  try {
    const rolesSnapshot = await db.collection("adminRoles").get();
    const roles = new Map(
      rolesSnapshot.docs.map((doc) => [doc.id, doc.data()]),
    );
    let pageToken: string | undefined;
    do {
      const page = await auth.listUsers(1000, pageToken);
      for (const user of page.users) {
        const claims = user.customClaims ?? {};
        const isSuperadmin = claims.superadmin === true;
        const isAdmin = claims.admin === true;
        if (!user.email || (!isAdmin && !isSuperadmin)) continue;
        const roleId = typeof claims.roleId === "string" ? claims.roleId : "";
        const role = roleId ? roles.get(roleId) : undefined;
        const roleCanReviewSubmissions =
          !roleId ||
          (Array.isArray(role?.permissions) &&
            role.permissions.includes("submissions"));
        if (isSuperadmin || (isAdmin && roleCanReviewSubmissions))
          recipients.add(user.email.toLowerCase());
      }
      pageToken = page.pageToken;
    } while (pageToken);
  } catch (error) {
    console.error(
      "Admin notification role recipients could not be loaded; using the configured notification address:",
      error,
    );
  }
  return [...recipients];
}

export async function sendAdminFormNotification({
  subject,
  title,
  reference,
  fields,
  notes = [],
}: {
  subject: string;
  title: string;
  reference: string;
  fields: Record<string, string>;
  notes?: string[];
}): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  if (!host || !user || !password || !from)
    throw new Error("SMTP notification settings are incomplete.");

  const to = await getNotificationRecipients();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });
  const rows = Object.entries(fields)
    .map(
      ([key, value]) =>
        `<tr><th style="padding:9px 12px;text-align:left;border-bottom:1px solid #eee;color:#252b4e">${escapeHtml(key)}</th><td style="padding:9px 12px;border-bottom:1px solid #eee;color:#333">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const notesHtml = notes
    .map(
      (note) => `<p style="color:#555;font-size:13px">${escapeHtml(note)}</p>`,
    )
    .join("");
  const text = [
    title,
    `Reference: ${reference}`,
    ...Object.entries(fields).map(([key, value]) => `${key}: ${value}`),
    ...notes,
    "Satyam International School",
    "Zamania, Ghazipur (U.P.) – 232329",
    "+91 91258 84343",
    "sischoolzam@gmail.com",
    "https://sischool.in",
  ].join("\n");
  const logo = await readFile(
    path.join(process.cwd(), "public", "sis-logo.png"),
  );

  await transporter.sendMail({
    from,
    to: to.join(", "),
    subject,
    text,
    html: `<div style="margin:0;background:#fff8f3;padding:24px;font-family:Arial,sans-serif;color:#142456"><div style="max-width:680px;margin:0 auto;border:1px solid #f3ddce;border-radius:16px;background:#fff;padding:24px"><div style="display:flex;align-items:center;gap:16px;border-bottom:2px solid #f07813;padding-bottom:16px"><img src="cid:sis-school-logo" alt="Satyam International School" width="64" height="64" style="object-fit:contain"><div><div style="font-size:19px;font-weight:700">Satyam International School</div><div style="font-size:13px;color:#e36005">Zamania, Ghazipur (U.P.) – 232329</div></div></div><h2 style="margin:22px 0 6px">${escapeHtml(title)}</h2><p style="margin:0 0 16px;color:#555">Reference: <strong>${escapeHtml(reference)}</strong></p><table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>${notesHtml}<div style="margin-top:22px;border-top:1px solid #eee;padding-top:16px;color:#555;font-size:13px;line-height:1.7"><strong style="color:#142456">Satyam International School</strong><br>Zamania, Ghazipur (U.P.) – 232329<br>Phone: <a href="tel:+919125884343" style="color:#c94a00">+91 91258 84343</a><br>Email: <a href="mailto:sischoolzam@gmail.com" style="color:#c94a00">sischoolzam@gmail.com</a><br><a href="https://sischool.in" style="color:#c94a00">sischool.in</a></div></div></div>`,
    attachments: [
      { filename: "sis-logo.png", content: logo, cid: "sis-school-logo" },
    ],
  });
}

export async function sendAdminInvitationEmail({
  to,
  name,
  role,
  resetLink,
}: {
  to: string;
  name: string;
  role: string;
  resetLink: string;
}): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  if (!host || !user || !password || !from) throw new Error("SMTP invitation settings are incomplete.");
  const transporter = nodemailer.createTransport({ host, port, secure: process.env.SMTP_SECURE === "true", auth: { user, pass: password } });
  const logo = await readFile(path.join(process.cwd(), "public", "sis-logo.png"));
  const safeName = escapeHtml(name);
  const safeRole = escapeHtml(role);
  await transporter.sendMail({
    from,
    to,
    subject: "Your Satyam International School administrator account",
    text: `Hello ${name},\n\nYour administrator account has been created with the ${role} role. Set your password securely using this link: ${resetLink}\n\nSatyam International School, Zamania, Ghazipur (U.P.) - 232329\n+91 91258 84343 | sischoolzam@gmail.com`,
    html: `<div style="margin:0;background:#fff8f3;padding:24px;font-family:Arial,sans-serif;color:#142456"><div style="max-width:620px;margin:0 auto;border:1px solid #f3ddce;border-radius:16px;background:#fff;padding:24px"><div style="display:flex;align-items:center;gap:16px;border-bottom:2px solid #f07813;padding-bottom:16px"><img src="cid:sis-school-logo" alt="Satyam International School" width="64" height="64" style="object-fit:contain"><div><div style="font-size:19px;font-weight:700">Satyam International School</div><div style="font-size:13px;color:#e36005">Zamania, Ghazipur (U.P.) - 232329</div></div></div><h2 style="margin:22px 0 8px">Administrator account created</h2><p>Hello ${safeName},</p><p>Your school administrator account is ready. Your assigned role is <strong>${safeRole}</strong>.</p><p style="margin:24px 0"><a href="${escapeHtml(resetLink)}" style="display:inline-block;border-radius:8px;background:#e36005;padding:12px 20px;color:#fff;text-decoration:none;font-weight:700">Set your password</a></p><p style="font-size:13px;color:#555">If you were not expecting this invitation, contact the school office. This password setup link is personal; do not share it.</p><div style="margin-top:22px;border-top:1px solid #eee;padding-top:16px;color:#555;font-size:13px;line-height:1.7"><strong style="color:#142456">Satyam International School</strong><br>Zamania, Ghazipur (U.P.) - 232329<br>Phone: +91 91258 84343<br>Email: sischoolzam@gmail.com</div></div></div>`,
    attachments: [{ filename: "sis-logo.png", content: logo, cid: "sis-school-logo" }],
  });
}
