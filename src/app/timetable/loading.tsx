export default function TimetableLoading() {
  return (
    <main
      className="mx-auto max-w-7xl space-y-5 px-4 py-12 sm:px-6 lg:px-8"
      aria-label="Loading class timetables"
    >
      <div className="h-9 w-72 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-5 w-full max-w-xl animate-pulse rounded bg-slate-100" />
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-56 animate-pulse rounded-2xl bg-slate-100"
        />
      ))}
    </main>
  );
}
