import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { z } from "zod";

export const runtime = "nodejs";
function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return typeof value === "string" ? value : "";
}
export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const params = new URL(request.url).searchParams;
    const parsed = z.object({
      status: z.enum(["all", "submitted", "under_review", "shortlisted", "interview_scheduled", "demo_scheduled", "on_hold", "selected", "rejected"]).optional(),
      search: z.string().trim().max(100).optional(),
    }).safeParse({ status: params.get("status") ?? undefined, search: params.get("search") ?? undefined });
    if (!parsed.success) return NextResponse.json({ error: "Search or status filter is invalid." }, { status: 400 });
    const { status, search: rawSearch = "" } = parsed.data;
    let query = getFirebaseAdminFirestore()
      .collection("careerApplications")
      .orderBy("submittedAt", "desc")
      .limit(200);
    if (status && status !== "all")
      query = query.where("status", "==", status) as typeof query;
    const snapshot = await query.get();
    const search = rawSearch.toLowerCase();
    const applications = snapshot.docs
      .map(
        (
          doc,
        ): Record<string, unknown> & {
          id: string;
          submittedAt: string;
          updatedAt: string;
        } => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            submittedAt: iso(data.submittedAt),
            updatedAt: iso(data.updatedAt),
          };
        },
      )
      .filter((item) => {
        const applicant = item.applicant as Record<string, unknown>;
        return (
          !search ||
          [
            item.applicationId,
            applicant.fullName,
            applicant.email,
            applicant.phone,
            item.jobTitle,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(search),
          )
        );
      });
    return NextResponse.json({ applications, total: applications.length });
  } catch (error) {
    console.error("Career applications list failed:", error);
    return NextResponse.json(
      { error: "Applications could not be loaded." },
      { status: 500 },
    );
  }
}
