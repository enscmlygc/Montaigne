// Etiketler, renkler ve görsel meta veriler (renkli & enerjik tema)
import type {
  CategoryId,
  PersonId,
  PriorityId,
  StatusId,
} from "./types";

export interface PersonMeta {
  id: PersonId;
  name: string;
  short: string;
  gradient: string; // avatar gradyanı
  ring: string;
}

export const PEOPLE: Record<PersonId, PersonMeta> = {
  ECY: {
    id: "ECY",
    name: "Enes Cemil Yağcı",
    short: "ECY",
    gradient: "from-rose-500 to-orange-400",
    ring: "ring-rose-300",
  },
  YG: {
    id: "YG",
    name: "Yusuf Güder",
    short: "YG",
    gradient: "from-violet-500 to-sky-400",
    ring: "ring-violet-300",
  },
};

export const PEOPLE_LIST = Object.values(PEOPLE);

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  emoji: string;
  // tailwind sınıfları
  text: string;
  bg: string;
  border: string;
  dot: string;
  solid: string; // dolu rozet
  bar: string; // kart üst şeridi (gradyan)
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  ortak_is: {
    id: "ortak_is",
    label: "Ortak İşler",
    emoji: "🤝",
    text: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
    solid: "bg-indigo-500 text-white",
    bar: "from-indigo-500 to-blue-400",
  },
  haber: {
    id: "haber",
    label: "Haberler",
    emoji: "📰",
    text: "text-sky-700",
    bg: "bg-sky-50",
    border: "border-sky-200",
    dot: "bg-sky-500",
    solid: "bg-sky-500 text-white",
    bar: "from-sky-500 to-cyan-400",
  },
  gorusme: {
    id: "gorusme",
    label: "İş Görüşmeleri",
    emoji: "💬",
    text: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    solid: "bg-amber-500 text-white",
    bar: "from-amber-500 to-yellow-400",
  },
  odeme: {
    id: "odeme",
    label: "Beklenen Ödemeler",
    emoji: "💰",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    solid: "bg-emerald-500 text-white",
    bar: "from-emerald-500 to-green-400",
  },
  musteri: {
    id: "musteri",
    label: "Potansiyel Müşteriler",
    emoji: "🎯",
    text: "text-fuchsia-700",
    bg: "bg-fuchsia-50",
    border: "border-fuchsia-200",
    dot: "bg-fuchsia-500",
    solid: "bg-fuchsia-500 text-white",
    bar: "from-fuchsia-500 to-pink-400",
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export interface StatusMeta {
  id: StatusId;
  label: string;
  emoji: string;
  text: string;
  bg: string;
  border: string;
  dot: string;
  columnAccent: string; // kanban sütun başlığı gradyanı
}

export const STATUSES: Record<StatusId, StatusMeta> = {
  open: {
    id: "open",
    label: "Açık",
    emoji: "🟢",
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
    columnAccent: "from-rose-500 to-orange-400",
  },
  in_progress: {
    id: "in_progress",
    label: "Devam Ediyor",
    emoji: "🔵",
    text: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
    columnAccent: "from-blue-500 to-indigo-400",
  },
  closed: {
    id: "closed",
    label: "Kapandı",
    emoji: "⚪️",
    text: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-200",
    dot: "bg-slate-400",
    columnAccent: "from-slate-400 to-slate-300",
  },
};

export const STATUS_LIST = Object.values(STATUSES);
export const STATUS_ORDER: StatusId[] = ["open", "in_progress", "closed"];

export interface PriorityMeta {
  id: PriorityId;
  label: string;
  text: string;
  bg: string;
  icon: string;
}

export const PRIORITIES: Record<PriorityId, PriorityMeta> = {
  high: {
    id: "high",
    label: "Yüksek",
    text: "text-red-700",
    bg: "bg-red-100",
    icon: "🔥",
  },
  medium: {
    id: "medium",
    label: "Orta",
    text: "text-amber-700",
    bg: "bg-amber-100",
    icon: "•",
  },
  low: {
    id: "low",
    label: "Düşük",
    text: "text-slate-600",
    bg: "bg-slate-100",
    icon: "↓",
  },
};

export const PRIORITY_LIST = Object.values(PRIORITIES);

export const TRY = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});
