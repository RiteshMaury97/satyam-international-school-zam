import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

const LOGO_CID = "sis-school-logo";

export function escapeEmailHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ] ?? character,
  );
}

function schoolDetails() {
  return {
    name: process.env.SCHOOL_NAME || "Satyam International School",
    address:
      process.env.SCHOOL_ADDRESS ||
      "Devi Dayal Marg, Lodipur, Zamania, Ghazipur, Uttar Pradesh 232329",
    phone: process.env.SCHOOL_PHONE || "+91 91258 84343",
    email: process.env.SCHOOL_EMAIL || "sischoolzam@gmail.com",
    website: process.env.SCHOOL_WEBSITE?.startsWith("https://")
      ? process.env.SCHOOL_WEBSITE
      : "https://sischool.in",
    tagline: process.env.SCHOOL_TAGLINE || "Inspiring Minds, Building Futures.",
    logoUrl: process.env.SCHOOL_EMAIL_LOGO_URL,
  };
}

export async function renderSchoolEmail({
  title,
  preheader,
  contentHtml,
  text,
}: {
  title: string;
  preheader: string;
  contentHtml: string;
  text: string;
}): Promise<{
  html: string;
  text: string;
  attachments: { filename: string; content: Buffer; cid: string }[];
}> {
  const school = schoolDetails();
  const logoUrl = school.logoUrl?.trim();
  const logoSrc = logoUrl?.startsWith("https://")
    ? escapeEmailHtml(logoUrl)
    : `cid:${LOGO_CID}`;
  const phoneHref = school.phone.replace(/[^+\d]/g, "");
  const safeWebsite = escapeEmailHtml(school.website);
  const safeEmail = escapeEmailHtml(school.email);
  const safeTitle = escapeEmailHtml(title);
  const safePreheader = escapeEmailHtml(preheader);
  const safeName = escapeEmailHtml(school.name);
  const safeAddress = escapeEmailHtml(school.address);
  const safePhone = escapeEmailHtml(school.phone);
  const safeTagline = escapeEmailHtml(school.tagline);

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f5f6fa;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#202844"><span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${safePreheader}</span><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #e3e6ef;border-radius:14px;overflow:hidden"><tr><td style="height:5px;background:#e36005;font-size:0;line-height:0">&nbsp;</td></tr><tr><td style="padding:24px 28px 18px;border-bottom:1px solid #e8eaf0"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td width="76" valign="middle"><img src="${logoSrc}" width="64" height="64" alt="${safeName} logo" style="display:block;width:64px;height:64px;object-fit:contain;border:0"></td><td valign="middle" style="padding-left:14px"><div style="font-size:19px;line-height:1.3;font-weight:700;color:#17213e">${safeName}</div><div style="margin-top:4px;font-size:13px;line-height:1.5;color:#5b6478">${safeTagline}</div></td></tr></table></td></tr><tr><td style="padding:26px 28px 30px"><h1 style="margin:0 0 18px;font-size:21px;line-height:1.35;color:#17213e">${safeTitle}</h1>${contentHtml}</td></tr><tr><td style="padding:18px 28px 22px;border-top:1px solid #e8eaf0;background:#fafbfc;font-size:12px;line-height:1.7;color:#505a70"><strong style="color:#17213e">${safeName}</strong><br>${safeAddress}<br>Phone: <a href="tel:${escapeEmailHtml(phoneHref)}" style="color:#a84405;text-decoration:underline">${safePhone}</a><br>Email: <a href="mailto:${safeEmail}" style="color:#a84405;text-decoration:underline">${safeEmail}</a><br>Website: <a href="${safeWebsite}" style="color:#a84405;text-decoration:underline">${safeWebsite}</a><div style="margin-top:12px;color:#70788a">This is an automatically generated email from ${safeName}. Please use the contact details above if you need assistance.</div></td></tr></table></body></html>`;
  const attachments = logoUrl?.startsWith("https://")
    ? []
    : [
        {
          filename: "sis-logo.png",
          content: await readFile(
            path.join(process.cwd(), "public", "sis-logo.png"),
          ),
          cid: LOGO_CID,
        },
      ];

  return {
    html,
    text: `${text.trim()}\n\n${school.name}\n${school.address}\nPhone: ${school.phone}\nEmail: ${school.email}\nWebsite: ${school.website}`,
    attachments,
  };
}

export function emailParagraph(text: string): string {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#333b50">${escapeEmailHtml(text)}</p>`;
}
