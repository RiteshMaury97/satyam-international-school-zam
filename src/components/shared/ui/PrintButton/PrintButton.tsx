"use client";

import { Button } from "@/components/shared/ui/Button";

export function PrintButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="w-fit print:hidden"
    >
      Print this page
    </Button>
  );
}
