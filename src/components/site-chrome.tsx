"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/connect")
    return <>{children}</>;
  return (
    <>
      {header}
      {children}
      {footer}
    </>
  );
}
