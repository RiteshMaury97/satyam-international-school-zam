import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  escapeEmailHtml,
  renderSchoolEmail,
} from "@/lib/email/school-email-template";
import { getSchoolTransport } from "@/lib/email/transport";
import { getBookingSettings } from "@/lib/bookings/data";
import { utcToIstDateTime } from "@/lib/bookings/engine";
import { createBookingCalendarFile } from "@/lib/bookings/calendar-file";

const cleanHeader = (value: string) =>
  value
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 240);
const formatIst = (date: Date) => {
  const local = utcToIstDateTime(date);
  return `${local.date} ${local.time} IST`;
};
export type BookingMailInput = {
  id: string;
  referenceCode: string;
  requester: {
    name: string;
    email: string;
    phone: string;
    relationship: string;
    studentName?: string;
    classLevel?: string;
  };
  authority: { name: string; designation: string; email: string };
  topic: string;
  purpose?: string;
  preferredStaff?: string;
  additionalInfo?: string;
  flexible?: boolean;
  message: string;
  mode: string;
  slotStart: Date;
  slotEnd: Date;
  status: string;
  manageUrl: string;
};

async function deliver(
  to: string,
  kind: string,
  subject: string,
  contentHtml: string,
  text: string,
  replyTo?: string,
  ics?: string,
  bookingId = "",
): Promise<boolean> {
  const recipient = cleanHeader(to);
  const safeSubject = cleanHeader(subject);
  const db = getFirebaseAdminFirestore();
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const log = db.collection("bookingEmailLogs").doc();
    try {
      const rendered = await renderSchoolEmail({
        title: safeSubject,
        preheader: safeSubject,
        contentHtml,
        text,
      });
      const { from, transporter } = getSchoolTransport();
      await transporter.sendMail({
        from,
        to: recipient,
        subject: safeSubject,
        html: rendered.html,
        text: rendered.text,
        attachments: [
          ...rendered.attachments,
          ...(ics
            ? [
                {
                  filename: "appointment.ics",
                  content: ics,
                  contentType: "text/calendar; method=REQUEST; charset=UTF-8",
                },
              ]
            : []),
        ],
        ...(replyTo ? { replyTo: cleanHeader(replyTo) } : {}),
      });
      await log.set({
        bookingId,
        recipient,
        kind,
        subject: safeSubject,
        status: "sent",
        attempts: attempt,
        lastError: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return true;
    } catch (error) {
      lastError =
        error instanceof Error ? error.name : "Unknown delivery error";
      await log.set({
        bookingId,
        recipient,
        kind,
        subject: safeSubject,
        status: attempt === 3 ? "failed" : "retrying",
        attempts: attempt,
        lastError,
        updatedAt: new Date(),
      });
    }
  }
  return false;
}

export async function sendBookingEmails(
  input: BookingMailInput,
): Promise<void> {
  const settings = await getBookingSettings();
  const time = `${formatIst(input.slotStart)} – ${formatIst(input.slotEnd)}`;
  const statusLabel =
    input.status === "confirmed"
      ? "Your appointment is confirmed"
      : "We received your appointment request";
  const details = `<p>Hello ${escapeEmailHtml(input.requester.name)},</p><p>${escapeEmailHtml(statusLabel)}. Reference: <strong>${escapeEmailHtml(input.referenceCode)}</strong>.</p><p><strong>Meeting:</strong> ${escapeEmailHtml(input.authority.name)} (${escapeEmailHtml(input.authority.designation)})<br><strong>When:</strong> ${escapeEmailHtml(time)}<br><strong>Mode:</strong> ${escapeEmailHtml(input.mode.replace("_", " "))}</p><p>${escapeEmailHtml(settings.whatToBring)}</p><p><a href="${escapeEmailHtml(input.manageUrl)}">Manage, cancel or reschedule this appointment</a></p>`;
  const ics = createBookingCalendarFile({
    reference: input.referenceCode,
    title: `Satyam International School: ${input.topic}`,
    start: input.slotStart,
    end: input.slotEnd,
    description: `Meeting with ${input.authority.name}. ${input.manageUrl}`,
  });
  await deliver(
    input.requester.email,
    "requester",
    statusLabel,
    details,
    `${statusLabel}. Reference ${input.referenceCode}. ${input.authority.name}, ${time}. Manage: ${input.manageUrl}`,
    undefined,
    ics,
    input.id,
  );
  const adminLink = `${process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"}/admin/bookings`;
  const authorityHtml = `<p>New appointment request: <strong>${escapeEmailHtml(input.referenceCode)}</strong></p><p>Name: ${escapeEmailHtml(input.requester.name)}<br>Phone: ${escapeEmailHtml(input.requester.phone)}<br>Email: ${escapeEmailHtml(input.requester.email)}<br>Relationship: ${escapeEmailHtml(input.requester.relationship)}<br>Student: ${escapeEmailHtml(input.requester.studentName || "Not provided")}<br>Class: ${escapeEmailHtml(input.requester.classLevel || "Not provided")}<br>Purpose: ${escapeEmailHtml(input.purpose || "Not provided")}<br>Department: ${escapeEmailHtml(input.topic)}<br>Preferred staff: ${escapeEmailHtml(input.preferredStaff || "No preference")}<br>Flexible: ${input.flexible ? "Yes" : "No"}<br>Message: ${escapeEmailHtml(input.message || "Not provided")}<br>Additional information: ${escapeEmailHtml(input.additionalInfo || "Not provided")}<br>Requested slot: ${escapeEmailHtml(time)}</p><p><a href="${escapeEmailHtml(adminLink)}">Open booking dashboard</a></p>`;
  if (input.authority.email)
    await deliver(
      input.authority.email,
      "authority",
      "New appointment request",
      authorityHtml,
      `${input.referenceCode}: ${input.requester.name}, ${input.topic}, ${time}. ${input.message}`,
      input.requester.email,
      undefined,
      input.id,
    );
  const office = settings.officeEmail || process.env.NOTIFY_EMAIL || "";
  if (settings.officeCopyEnabled && office)
    await deliver(
      office,
      "office",
      "New appointment request",
      authorityHtml,
      `${input.referenceCode}: ${input.requester.name}, ${input.topic}, ${time}`,
      undefined,
      undefined,
      input.id,
    );
}

export async function sendBookingStatusEmails(
  input: BookingMailInput & { reason: string; notifyAuthority: boolean },
): Promise<void> {
  const title = `Appointment ${input.status}`;
  const details = `<p>Hello ${escapeEmailHtml(input.requester.name)},</p><p>Your appointment (${escapeEmailHtml(input.referenceCode)}) is now <strong>${escapeEmailHtml(input.status)}</strong>.</p><p>${escapeEmailHtml(input.reason)}</p><p>Meeting: ${escapeEmailHtml(input.authority.name)} (${escapeEmailHtml(input.authority.designation)})<br>When: ${escapeEmailHtml(formatIst(input.slotStart))}</p><p><a href="${escapeEmailHtml(input.manageUrl)}">View appointment details</a></p>`;
  await deliver(
    input.requester.email,
    "status_changed",
    title,
    details,
    `${title}. ${input.reason}. ${input.referenceCode}. ${input.manageUrl}`,
    undefined,
    undefined,
    input.id,
  );
  if (input.notifyAuthority && input.authority.email)
    await deliver(
      input.authority.email,
      "status_changed",
      title,
      `<p>Appointment ${escapeEmailHtml(input.referenceCode)} was ${escapeEmailHtml(input.status)} by the requester.</p><p>${escapeEmailHtml(input.reason)}</p>`,
      `${title}: ${input.referenceCode}. ${input.reason}`,
      input.requester.email,
      undefined,
      input.id,
    );
}

export async function sendBookingReminderEmails(
  input: BookingMailInput,
): Promise<boolean> {
  const subject = `Appointment reminder | ${input.referenceCode}`;
  const body = `<p>This is a reminder of your appointment (${escapeEmailHtml(input.referenceCode)}).</p><p>Meeting with ${escapeEmailHtml(input.authority.name)} (${escapeEmailHtml(input.authority.designation)}) at ${escapeEmailHtml(formatIst(input.slotStart))}.</p>`;
  const requesterSent = await deliver(
    input.requester.email,
    "reminder",
    subject,
    body,
    `${subject}. ${input.authority.name}, ${formatIst(input.slotStart)}.`,
    undefined,
    undefined,
    input.id,
  );
  const authoritySent = input.authority.email
    ? await deliver(
        input.authority.email,
        "reminder",
        subject,
        `<p>Reminder: appointment ${escapeEmailHtml(input.referenceCode)} with ${escapeEmailHtml(input.requester.name)} is at ${escapeEmailHtml(formatIst(input.slotStart))}.</p>`,
        `${subject}. ${input.requester.name}, ${formatIst(input.slotStart)}.`,
        input.requester.email,
        undefined,
        input.id,
      )
    : true;
  return requesterSent && authoritySent;
}
