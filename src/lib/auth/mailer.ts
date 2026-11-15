import "server-only";

import nodemailer from "nodemailer";
import {
  escapeEmailHtml,
  renderSchoolEmail,
} from "@/lib/email/school-email-template";

function transporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!host || !user || !pass) throw new Error("SMTP is not configured.");
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}
function fromAddress() {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!from) throw new Error("SMTP sender is not configured.");
  return from;
}
export async function sendLoginOtp(
  to: string,
  code: string,
  context: { device: string; ip: string },
) {
  const email = await renderSchoolEmail({
    title: "Sign-in verification code",
    preheader: "Your one-time school administrator sign-in code.",
    contentHtml: `<p style="margin:0 0 12px">Use this one-time code to sign in:</p><p style="margin:18px 0;padding:16px;border-radius:10px;background:#f5f6fa;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px;color:#17213e">${escapeEmailHtml(code)}</p><p style="margin:0 0 12px">This code expires in 10 minutes. Never share it with anyone, including school staff.</p><p style="margin:0;color:#64748b;font-size:13px">Attempt details: ${escapeEmailHtml(context.device.slice(0, 100))}; IP ${escapeEmailHtml(context.ip.slice(0, 80))}</p>`,
    text: `Your sign-in verification code is ${code}. It expires in 10 minutes. Never share this code.\n\nAttempt details: ${context.device.slice(0, 100)}, IP ${context.ip.slice(0, 80)}.`,
  });
  await transporter().sendMail({
    from: fromAddress(),
    to,
    subject: "Your Satyam International School sign-in code",
    ...email,
  });
}
export async function sendSecurityCode(
  to: string,
  code: string,
  purpose: string,
) {
  const email = await renderSchoolEmail({
    title: "Account verification code",
    preheader: `Verification code for ${purpose}.`,
    contentHtml: `<p style="margin:0 0 12px">Use this code to verify your account for <strong>${escapeEmailHtml(purpose)}</strong>:</p><p style="margin:18px 0;padding:16px;border-radius:10px;background:#f5f6fa;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px;color:#17213e">${escapeEmailHtml(code)}</p><p style="margin:0">This code expires in 10 minutes. Never share it with anyone, including school staff.</p>`,
    text: `Your verification code for ${purpose} is ${code}. It expires in 10 minutes. Never share this code.`,
  });
  await transporter().sendMail({
    from: fromAddress(),
    to,
    subject: "Satyam International School account verification",
    ...email,
  });
}
