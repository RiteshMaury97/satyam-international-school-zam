const palette = [
  "#ea580c",
  "#fb923c",
  "#fbbf24",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#94a3b8",
];

export function VolumeBars({
  rows,
  maxValue,
}: {
  rows: { label: string; value: number }[];
  maxValue: number;
}) {
  return (
    <div className="space-y-3" role="img" aria-label="Volume by record type">
      {rows.map((row, i) => (
        <div
          key={row.label}
          className="grid grid-cols-[minmax(6rem,9rem)_1fr_2.5rem] items-center gap-3 text-xs sm:text-sm"
        >
          <span className="truncate font-medium text-slate-700">
            {row.label}
          </span>
          <span className="h-3 overflow-hidden rounded-full bg-orange-50">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${Math.max(2, (row.value / maxValue) * 100)}%`,
                backgroundColor: palette[i % palette.length],
              }}
            />
          </span>
          <strong className="text-right tabular-nums text-[#111b46]">
            {row.value}
          </strong>
        </div>
      ))}
    </div>
  );
}

export function PeriodComparison({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const max = Math.max(1, current, previous);
  return (
    <div
      role="img"
      aria-label={`Selected period ${current}; previous period ${previous}`}
      className="space-y-5 pt-2"
    >
      {[
        ["Selected period", current, "bg-orange-600"],
        ["Previous period", previous, "bg-indigo-300"],
      ].map(([label, value, color]) => (
        <div
          key={String(label)}
          className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-xs"
        >
          <span className="text-slate-600">{label}</span>
          <div className="h-4 rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${color}`}
              style={{ width: `${Math.max(2, (Number(value) / max) * 100)}%` }}
            />
          </div>
          <strong className="text-right tabular-nums">{Number(value)}</strong>
        </div>
      ))}
    </div>
  );
}

export function ComparisonBars({
  rows,
}: {
  rows: { label: string; current: number; previous: number }[];
}) {
  const max = Math.max(
    1,
    ...rows.flatMap((row) => [row.current, row.previous]),
  );
  return (
    <div
      className="space-y-3"
      role="img"
      aria-label="Current and previous period comparison"
    >
      {rows.map((row) => (
        <div key={row.label} className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>{row.label}</span>
            <span>{row.current}</span>
          </div>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-orange-50">
            <span
              className="rounded-full bg-orange-600"
              style={{ width: `${(row.current / max) * 100}%` }}
            />
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-slate-100">
            <span
              className="rounded-full bg-orange-200"
              style={{ width: `${(row.previous / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
      <div className="flex gap-4 pt-1 text-[11px] text-slate-600">
        <span className="flex items-center gap-1">
          <i className="size-2 rounded-full bg-orange-600" />
          Current period
        </span>
        <span className="flex items-center gap-1">
          <i className="size-2 rounded-full bg-orange-200" />
          Previous period
        </span>
      </div>
    </div>
  );
}

export function StatusDonut({
  rows,
}: {
  rows: { label: string; value: number }[];
}) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const colors = ["#22c55e", "#fbbf24", "#3b82f6", "#ef4444"];
  let offset = 0;
  const stops = rows.map((row, index) => {
    const start = offset;
    offset += total ? (row.value / total) * 100 : 0;
    return `${colors[index % colors.length]} ${start}% ${offset}%`;
  });
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-1">
      <div
        role="img"
        aria-label={`Records by status, ${total} total`}
        className="relative size-36 shrink-0 rounded-full"
        style={{
          background: `conic-gradient(${total ? stops.join(",") : "#e2e8f0 0% 100%"})`,
        }}
      >
        <div className="absolute inset-[24%] grid place-content-center rounded-full bg-white text-center">
          <strong className="text-xl text-[#111b46]">{total}</strong>
          <span className="text-[10px] text-slate-500">Total</span>
        </div>
      </div>
      <ul className="m-0 grid list-none gap-2 p-0 text-xs">
        {rows.map((row, index) => (
          <li key={row.label} className="flex min-w-44 items-center gap-2">
            <i
              className="size-2.5 rounded-full"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span>{row.label}</span>
            <strong className="ml-auto tabular-nums">
              {row.value} ({total ? Math.round((row.value / total) * 100) : 0}%)
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DailyBars({
  rows,
}: {
  rows: { day: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div
      className="grid h-40 grid-cols-7 items-end gap-2 border-b border-slate-200 px-1"
      role="img"
      aria-label="Daily activity over the last seven days"
    >
      {rows.map((row, index) => (
        <div
          key={`${row.day}-${index}`}
          className="flex h-full min-w-0 flex-col items-center justify-end gap-1"
        >
          <span className="text-[10px] font-semibold text-slate-700">
            {row.value}
          </span>
          <span
            className={`w-full max-w-10 rounded-t-sm ${row.value === max && max > 0 ? "bg-orange-600" : "bg-orange-300"}`}
            style={{ height: `${Math.max(4, (row.value / max) * 75)}%` }}
          />
          <span className="text-[9px] text-slate-600">{row.day}</span>
        </div>
      ))}
    </div>
  );
}

export function RecordDonut({
  rows,
}: {
  rows: { label: string; value: number }[];
}) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  let offset = 0;
  const stops = rows.map((row, index) => {
    const start = offset;
    offset += total ? (row.value / total) * 100 : 0;
    return `${palette[index % palette.length]} ${start}% ${offset}%`;
  });
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-1">
      <div
        role="img"
        aria-label={`Record mix, ${total} total`}
        className="relative size-36 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${stops.join(",")})` }}
      >
        <div className="absolute inset-[24%] grid place-content-center rounded-full bg-white text-center">
          <strong className="text-xl text-[#111b46]">{total}</strong>
          <span className="text-[10px] text-slate-500">Total</span>
        </div>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-2 p-0 text-xs sm:grid-cols-1">
        {rows.map((row, index) => (
          <li key={row.label} className="flex items-center gap-2">
            <i
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: palette[index % palette.length] }}
            />
            <span>{row.label}</span>
            <strong className="ml-auto pl-2 tabular-nums">{row.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const ClassDonut = RecordDonut;
