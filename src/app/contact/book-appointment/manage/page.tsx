import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ManageAppointment } from "@/components/contact/manage-appointment";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Manage Appointment",
    "View or update an appointment request.",
    "/contact/book-appointment/manage",
    { index: false },
  );
}
export default function ManageAppointmentPage() {
  return (
    <main
      id="main-content"
      className="min-h-[70vh] bg-[#fff9f6] px-4 py-10 text-[#101f50] sm:px-6"
    >
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold">Manage your appointment</h1>
        <p className="mt-2 text-slate-700">
          Use the secure link from your appointment email to view or change your
          request.
        </p>
        <div className="mt-6">
          <ManageAppointment />
        </div>
      </div>
    </main>
  );
}
