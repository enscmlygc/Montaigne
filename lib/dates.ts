// Türkçe tarih biçimlendirme yardımcıları
import {
  differenceInCalendarDays,
  format,
  formatDistanceToNow,
  isToday,
  isTomorrow,
  parseISO,
} from "date-fns";
import { tr } from "date-fns/locale";

export function relativeTime(iso: string): string {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: tr });
  } catch {
    return "";
  }
}

export function formatDateLong(iso: string): string {
  try {
    return format(parseISO(iso), "d MMMM yyyy", { locale: tr });
  } catch {
    return iso;
  }
}

export function formatDateShort(iso: string): string {
  try {
    return format(parseISO(iso), "d MMM", { locale: tr });
  } catch {
    return iso;
  }
}

export function formatTime(iso: string): string {
  try {
    return format(parseISO(iso), "HH:mm", { locale: tr });
  } catch {
    return "";
  }
}

export interface DueInfo {
  label: string;
  tone: "overdue" | "today" | "soon" | "future";
}

// Son tarihe göre durum etiketi (gecikmiş / bugün / yakında / ileride)
export function dueInfo(due: string | null): DueInfo | null {
  if (!due) return null;
  try {
    const date = parseISO(due);
    const diff = differenceInCalendarDays(date, new Date());
    if (isToday(date)) return { label: "Bugün", tone: "today" };
    if (isTomorrow(date)) return { label: "Yarın", tone: "soon" };
    if (diff < 0) {
      const days = Math.abs(diff);
      return { label: `${days} gün gecikti`, tone: "overdue" };
    }
    if (diff <= 3) return { label: `${diff} gün kaldı`, tone: "soon" };
    return { label: formatDateShort(due), tone: "future" };
  } catch {
    return null;
  }
}
