import "server-only";
import nodemailer from "nodemailer";

export function getSchoolTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;
  if (!host || !user || !password || !from)
    throw new Error("School email delivery is not configured.");
  const port = Number(process.env.SMTP_PORT || 587);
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
