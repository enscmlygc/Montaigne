// Ortak iş takip sistemi — tip tanımları

export type PersonId = "ECY" | "YG";

export type CategoryId =
  | "ortak_is" // Ortak İşler
  | "haber" // Haberler
  | "gorusme" // İş Görüşmeleri
  | "odeme" // Beklenen Ödemeler
  | "musteri"; // Potansiyel Müşteriler

export type StatusId = "open" | "in_progress" | "closed";

export type PriorityId = "low" | "medium" | "high";

export interface Comment {
  id: string;
  issue_id: string;
  author: PersonId;
  body: string;
  created_at: string; // ISO
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  status: StatusId;
  assignee: PersonId | null;
  priority: PriorityId;
  due_date: string | null; // ISO date (yyyy-mm-dd)
  amount: number | null; // beklenen ödeme tutarı (TL)
  created_by: PersonId;
  created_at: string; // ISO
  updated_at: string; // ISO
  position: number; // kanban sıralaması
}

export type NewIssueInput = {
  title: string;
  description?: string;
  category: CategoryId;
  status?: StatusId;
  assignee?: PersonId | null;
  priority?: PriorityId;
  due_date?: string | null;
  amount?: number | null;
  created_by: PersonId;
};

export type IssuePatch = Partial<
  Omit<Issue, "id" | "created_at" | "created_by">
>;
