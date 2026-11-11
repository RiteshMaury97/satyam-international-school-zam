type SkeletonProps = { className?: string };

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-background-tertiary ${className}`} />;
}

export function LoadingRows({ rows = 4 }: { rows?: number }) {
  return <div className="space-y-3" role="status" aria-label="Loading content">
    {Array.from({ length: Math.max(0, rows) }, (_, index) => <Skeleton key={index} className="h-14" />)}
  </div>;
}
