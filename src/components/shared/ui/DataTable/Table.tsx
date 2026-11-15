import * as React from "react";

type TableProps = React.ComponentProps<"table">;

export function Table({ className = "", ...props }: TableProps) {
  return (
    <div className="relative w-full overflow-auto">
      <table
        data-slot="table"
        className={`w-full caption-bottom text-sm ${className}`.trim()}
        {...props}
      />
    </div>
  );
}

export function TableHeader({
  className = "",
  ...props
}: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={`[&_tr]:border-b ${className}`.trim()}
      {...props}
    />
  );
}

export function TableBody({
  className = "",
  ...props
}: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={`[&_tr:last-child]:border-0 ${className}`.trim()}
      {...props}
    />
  );
}

export function TableFooter({
  className = "",
  ...props
}: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={`border-t bg-slate-50 font-medium [&>tr]:last:border-b-0 ${className}`.trim()}
      {...props}
    />
  );
}

export function TableRow({
  className = "",
  ...props
}: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={`border-b transition-colors hover:bg-slate-50/70 data-[state=selected]:bg-slate-100 ${className}`.trim()}
      {...props}
    />
  );
}

export function TableHead({
  className = "",
  ...props
}: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={`h-11 px-4 text-left align-middle text-xs font-semibold text-slate-600 [&:has([role=checkbox])]:pr-0 ${className}`.trim()}
      {...props}
    />
  );
}

export function TableCell({
  className = "",
  ...props
}: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={`px-4 py-3 align-middle [&:has([role=checkbox])]:pr-0 ${className}`.trim()}
      {...props}
    />
  );
}

export function TableCaption({
  className = "",
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={`mt-4 text-sm text-slate-500 ${className}`.trim()}
      {...props}
    />
  );
}
