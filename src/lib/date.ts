import type { LocalDateKey } from "@/core/types/models";

const LOCAL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Formats a Date in the user's LOCAL calendar timezone as YYYY-MM-DD.
 * Never uses toISOString().slice(0, 10) to avoid midnight UTC shifts.
 */
export function formatLocalDateKey(date: Date = new Date()): LocalDateKey {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}` as LocalDateKey;
}

export function isValidLocalDateKey(value: string): value is LocalDateKey {
  const match = LOCAL_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/**
 * Exact calendar day difference (later - earlier) computed via UTC midnight
 * of parsed YYYY-MM-DD integers so DST transitions never cause off-by-one bugs.
 */
export function diffCalendarDays(
  earlier: LocalDateKey,
  later: LocalDateKey
): number {
  const m1 = LOCAL_DATE_REGEX.exec(earlier);
  const m2 = LOCAL_DATE_REGEX.exec(later);
  if (!m1 || !m2) return 0;

  const t1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const t2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((t2 - t1) / 86_400_000);
}
