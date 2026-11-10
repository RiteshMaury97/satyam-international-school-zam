type DatedNotice = {
  publicationDate: string | null;
  id: string;
};

/** Convert CBSE date strings into a sortable UTC timestamp. */
export function cbseNoticeDateValue(value: string | null): number {
  if (!value) return 0;

  const isoDate = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) {
    const [, year, month, day] = isoDate;
    return Date.UTC(Number(year), Number(month) - 1, Number(day));
  }

  const dayFirstDate = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (dayFirstDate) {
    const [, day, month, year] = dayFirstDate;
    return Date.UTC(Number(year), Number(month) - 1, Number(day));
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function compareCbseNoticesNewestFirst<T extends DatedNotice>(
  a: T,
  b: T,
): number {
  return (
    cbseNoticeDateValue(b.publicationDate) -
      cbseNoticeDateValue(a.publicationDate) || b.id.localeCompare(a.id)
  );
}

export function sortCbseNoticesNewestFirst<T extends DatedNotice>(
  notices: T[],
): T[] {
  return [...notices].sort(compareCbseNoticesNewestFirst);
}
