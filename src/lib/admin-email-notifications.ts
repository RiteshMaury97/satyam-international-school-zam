import "server-only";
import nodemailer from "nodemailer";
import {
  escapeEmailHtml,
  renderSchoolEmail,
} from "@/lib/email/school-email-template";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";

async function getNotificationRecipients(): Promise<string[]> {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const recipients = new Set<string>();
  recipients.add((process.env.NOTIFY_EMAIL || "sischoolzam@gmail.com").toLowerCase());
  try {
    const rolesSnapshot = await db.collection("adminRoles").get();
    const roles = new Map(rolesSnapshot.docs.map((doc) => [doc.id, doc.data()]));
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

function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  if (!host || !user || !password || !from)
    throw new Error("SMTP notification settings are incomplete.");
  return {
    from,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass: password },
    }),
  };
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
  const { from, transporter } = createTransport();
  const rows = Object.entries(fields)
    .map(
      ([key, value]) =>
        `<tr><th style="padding:9px 12px;text-align:left;border-bottom:1px solid #e8eaf0;color:#252b4e">${escapeEmailHtml(key)}</th><td style="padding:9px 12px;border-bottom:1px solid #e8eaf0;color:#333">${escapeEmailHtml(value)}</td></tr>`,
    )
    .join("");
  const notesHtml = notes
    .map(
      (note) =>
        `<p style="margin:14px 0 0;color:#505a70;font-size:13px;line-height:1.6">${escapeEmailHtml(note)}</p>`,
    )
    .join("");
  const email = await renderSchoolEmail({
    title,
    preheader: `${title} · Reference ${reference}`,
    contentHtml: `<p style="margin:0 0 16px;color:#505a70">Reference: <strong>${escapeEmailHtml(reference)}</strong></p><table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>${notesHtml}`,
    text: [
      title,
      `Reference: ${reference}`,
      ...Object.entries(fields).map(([key, value]) => `${key}: ${value}`),
      ...notes,
    ].join("\n"),
  });
  await transporter.sendMail({
    from,
    to: (await getNotificationRecipients()).join(", "),
    subject,
    ...email,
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
  const { from, transporter } = createTransport();
  const email = await renderSchoolEmail({
    title: "Administrator account created",
    preheader: "Your school administrator account is ready.",
    contentHtml: `<p style="margin:0 0 14px">Hello ${escapeEmailHtml(name)},</p><p style="margin:0 0 14px">Your school administrator account is ready. Your assigned role is <strong>${escapeEmailHtml(role)}</strong>.</p><p style="margin:24px 0"><a href="${escapeEmailHtml(resetLink)}" style="display:inline-block;border-radius:8px;background:#e36005;padding:12px 20px;color:#fff;text-decoration:none;font-weight:700">Set your password</a></p><p style="font-size:13px;line-height:1.6;color:#505a70">If you were not expecting this invitation, contact the school office. This password setup link is personal; do not share it.</p>`,
    text: `Hello ${name},\n\nYour administrator account has been created with the ${role} role. Set your password securely using this link: ${resetLink}`,
  });
  await transporter.sendMail({
    from,
    to,
    subject: "Your Satyam International School administrator account",
    ...email,
  });
}
