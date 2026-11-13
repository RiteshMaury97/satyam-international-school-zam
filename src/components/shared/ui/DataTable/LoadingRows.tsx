export function LoadingRows({
  rows = 5,
  columns = 6,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div role="status" aria-label="Loading rows" className="space-y-2 p-3">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex gap-3">
          {Array.from({ length: columns }, (_, column) => (
            <span
              key={column}
              className="h-8 flex-1 animate-pulse rounded-md bg-slate-100"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
