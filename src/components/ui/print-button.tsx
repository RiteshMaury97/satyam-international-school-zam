"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-primary w-fit print:hidden"
    >
      Print this page
    </button>
  );
}
