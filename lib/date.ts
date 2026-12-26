export const JAKARTA_TIME_ZONE = "Asia/Jakarta";
export const MIN_ORDER_DAYS = 2;
export const EARLIEST_DELIVERY_TIME = "07:00";
export const LATEST_DELIVERY_TIME = "18:00";

const DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const jakartaDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: JAKARTA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

type DateParts = {
  year: number;
  month: number;
  day: number;
};

function toUtcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function parseIsoDate(value: string): DateParts | null {
  const match = ISO_DATE_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = toUtcDate(year, month, day);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function formatIsoDate(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function requireIsoDate(value: string): DateParts {
  const parts = parseIsoDate(value);

  if (!parts) {
    throw new RangeError(`Tanggal tidak valid: ${value}`);
  }

  return parts;
}

export function getTodayInJakarta(now: Date = new Date()): string {
  const parts = jakartaDateFormatter.formatToParts(now);
  const getPart = (type: "year" | "month" | "day") =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
}

export function addDays(isoDate: string, days: number): string {
  if (!Number.isInteger(days)) {
    throw new RangeError(`Jumlah hari harus bilangan bulat: ${days}`);
  }

  const { year, month, day } = requireIsoDate(isoDate);
  const date = toUtcDate(year, month, day);
  date.setUTCDate(date.getUTCDate() + days);

  return formatIsoDate(date);
}

export function getMinimumOrderDate(now: Date = new Date()): string {
  return addDays(getTodayInJakarta(now), MIN_ORDER_DAYS);
}

export function isEventDateAllowed(
  isoDate: string,
  now: Date = new Date(),
): boolean {
  return parseIsoDate(isoDate) !== null && isoDate >= getMinimumOrderDate(now);
}

export function formatEventDate(isoDate: string): string {
  const { year, month, day } = requireIsoDate(isoDate);
  const date = toUtcDate(year, month, day);

  return `${DAY_NAMES[date.getUTCDay()]}, ${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

export function isDeliveryTimeAllowed(time: string): boolean {
  return (
    TIME_PATTERN.test(time) &&
    time >= EARLIEST_DELIVERY_TIME &&
    time <= LATEST_DELIVERY_TIME
  );
}

export function formatDeliveryTime(time: string): string {
  if (!TIME_PATTERN.test(time)) {
    throw new RangeError(`Jam tidak valid: ${time}`);
  }

  return `${time.slice(0, 2)}.${time.slice(3)}`;
}
