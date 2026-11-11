export default function TeacherProfileLoading() {
  return (
    <main
      className="mx-auto grid max-w-7xl gap-7 px-4 py-12 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8"
      aria-label="Loading teacher profile"
    >
      <div className="h-[520px] animate-pulse rounded-2xl bg-slate-100" />
      <div className="space-y-5">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </main>
  );
}
