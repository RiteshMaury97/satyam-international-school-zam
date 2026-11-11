"use client";

import { Button } from "../Button";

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
      <Button
        variant="outline"
        size="sm"
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        Previous
      </Button>
      {pages.map((number) => (
        <Button
          key={number}
          variant={page === number ? "primary" : "outline"}
          size="sm"
          type="button"
          aria-current={page === number ? "page" : undefined}
          aria-label={`Page ${number}`}
          onClick={() => onPageChange(number)}
          className="min-w-9 px-2"
        >
          {number}
        </Button>
      ))}
      <Button
        variant="outline"
        size="sm"
        type="button"
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
      >
        Next
      </Button>
    </nav>
  );
}
