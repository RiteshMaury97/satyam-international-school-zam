import {
  ChevronRight as CaretRight,
  Ellipsis as DotsThree,
} from "lucide-react";
import * as React from "react";
import {
  getNavigationLabel,
  getNavigationLabelByLabel,
} from "@/config/navigation";
import Link from "next/link";

function cn(...values: Array<string | undefined | false>) {
  return values.filter(Boolean).join(" ");
}

export function Breadcrumb({
  className,
  ...props
}: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" className={className} {...props} />;
}

export function BreadcrumbList({
  className,
  ...props
}: React.ComponentProps<"ol">) {
  return (
    <ol
      className={cn(
        "flex flex-wrap items-center gap-1.5 break-words text-sm text-text-muted sm:gap-2.5",
        className,
      )}
      {...props}
    />
  );
}

export function BreadcrumbItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

export function BreadcrumbLink({
  className,
  href,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={cn("transition-colors hover:text-brand-deep", className)}
      {...props}
    />
  );
}

export function BreadcrumbPage({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-current="page"
      aria-disabled="true"
      className={cn("font-medium text-text-primary", className)}
      {...props}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      aria-hidden="true"
      role="presentation"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <CaretRight />}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <DotsThree size={20} />
      <span className="sr-only">More</span>
    </span>
  );
}

export type SiteBreadcrumbEntry = { label: string; href?: string };

export function SiteBreadcrumb({
  items,
  className,
}: {
  items: SiteBreadcrumbEntry[];
  className?: string;
}) {
  const entries = [{ label: "Home", href: "/" }, ...items];
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {entries.map((item, index) =>
          (() => {
            const label = item.href
              ? (getNavigationLabel(item.href) ?? item.label)
              : (getNavigationLabelByLabel(item.label) ?? item.label);
            return (
              <React.Fragment key={`${item.label}-${index}`}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {item.href && index < entries.length - 1 ? (
                    <BreadcrumbLink href={item.href}>{label}</BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })(),
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
