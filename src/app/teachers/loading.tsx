export default function TeachersLoading() {
  return (
    <main
      className="mx-auto max-w-7xl space-y-5 px-4 py-12 sm:px-6 lg:px-8"
      aria-label="Loading teacher profiles"
    >
      <div className="h-9 w-72 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl bg-slate-100"
          />
        ))}
      </div>
    </main>
  );
}
