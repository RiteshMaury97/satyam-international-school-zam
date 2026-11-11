"use client";

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  ariaLabel: string;
  className?: string;
};

export function Pagination({
  page,
  pageCount,
  onPageChange,
  ariaLabel,
  className = "",
}: PaginationProps) {
  if (pageCount < 2) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return (
    <nav
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        className="grid size-10 place-items-center rounded-xl border border-border-default bg-white text-text-primary disabled:opacity-40"
      >
        Previous
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          aria-current={page === number ? "page" : undefined}
          aria-label={`Page ${number}`}
          onClick={() => onPageChange(number)}
          className={`grid size-10 place-items-center rounded-xl border text-sm font-bold ${page === number ? "border-btn-primary bg-btn-primary text-white" : "border-border-default bg-white text-text-primary hover:border-brand-action"}`}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        className="grid size-10 place-items-center rounded-xl border border-border-default bg-white text-text-primary disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}
