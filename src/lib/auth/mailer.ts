import "server-only";

import nodemailer from "nodemailer";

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
  await transporter().sendMail({
    from: fromAddress(),
    to,
    subject: "Your Satyam International School sign-in code",
    text: `Your sign-in verification code is ${code}. It expires in 10 minutes. Never share this code.\n\nAttempt details: ${context.device.slice(0, 100)}, IP ${context.ip.slice(0, 80)}.\nSatyam International School`,
    html: `<main style="font:16px Arial;color:#142456"><h2>Satyam International School</h2><p>Your sign-in verification code is:</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes. Never share this code.</p><p style="color:#64748b;font-size:13px">Attempt: ${escapeHtml(context.device)}, IP ${escapeHtml(context.ip)}</p></main>`,
  });
}
export async function sendSecurityCode(
  to: string,
  code: string,
  purpose: string,
) {
  await transporter().sendMail({
    from: fromAddress(),
    to,
    subject: "Satyam International School account verification",
    text: `Your verification code for ${purpose} is ${code}. It expires in 10 minutes. Never share this code.\n\nSatyam International School`,
    html: `<main style="font:16px Arial;color:#142456"><h2>Satyam International School</h2><p>Your verification code for ${escapeHtml(purpose)} is:</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes. Never share this code.</p></main>`,
  });
}
function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ] ?? character,
  );
}
