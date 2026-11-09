export default function SisMemoriesLoading() {
  return (
    <main
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
      aria-label="Loading photo albums"
    >
      <div className="mb-9 max-w-3xl space-y-4">
        <div className="h-4 w-48 animate-pulse rounded bg-background-tertiary" />
        <div className="h-12 w-72 animate-pulse rounded bg-background-tertiary" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-background-tertiary" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl bg-white ring-1 ring-border"
          >
            <div className="aspect-[4/3] animate-pulse bg-background-tertiary" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-background-tertiary" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-background-tertiary" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
