export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});
const timeFmt = new Intl.DateTimeFormat("tr-TR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});
const shortFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
  timeZone: "Europe/Istanbul",
});
const weekdayFmt = new Intl.DateTimeFormat("tr-TR", { weekday: "long", timeZone: "Europe/Istanbul" });

/** Geçersiz tarih (ör. panelde boş bırakılan alan) sayfayı çökertmesin diye güvenli biçimlendirme. */
const safeFormat = (fmt: Intl.DateTimeFormat, d: string | Date) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : fmt.format(date);
};

export const formatDate = (d: string | Date) => safeFormat(dateFmt, d);
export const formatTime = (d: string | Date) => safeFormat(timeFmt, d);
export const formatShort = (d: string | Date) => safeFormat(shortFmt, d);
export const formatWeekday = (d: string | Date) => safeFormat(weekdayFmt, d);

/** İstanbul saatine göre "YYYY-MM-DD" (tarih inputları için). */
export function istanbulDateInput(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** İstanbul saatine göre "YYYY-MM-DDTHH:mm" (datetime-local inputları için). */
export function istanbulDateTimeInput(d: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export const pad = (n: number, len = 2) => String(n).padStart(len, "0");
