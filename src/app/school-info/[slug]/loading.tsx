export default function SchoolInfoLoading() {
  return (
    <main
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
      aria-label="Loading school information"
    >
      <div className="mb-9 max-w-3xl space-y-4">
        <div className="h-4 w-48 animate-pulse rounded bg-background-tertiary" />
        <div className="h-12 w-64 animate-pulse rounded bg-background-tertiary" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-background-tertiary" />
      </div>
      <div className="mb-9 grid gap-3 sm:grid-cols-[minmax(0,1fr)_240px]">
        <div className="h-16 animate-pulse rounded-xl bg-background-tertiary" />
        <div className="h-16 animate-pulse rounded-xl bg-background-tertiary" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-border bg-white"
          >
            <div className="aspect-[4/5] animate-pulse bg-background-tertiary" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-background-tertiary" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-background-tertiary" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
