import { SetPasswordForm } from "@/components/admin/set-password-form";
export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code = "" } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7ff] p-5">
      <SetPasswordForm code={code} />
    </main>
  );
}
