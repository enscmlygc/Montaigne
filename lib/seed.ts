import type { Comment, Issue } from "./types";

// Başlangıç görevleri. Demo modda (Supabase bağlı değilken) bunlar görünür.
// Hepsi ECY tarafından açılmış, YG'ye atanmıştır.

function hoursAgo(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export function buildSeed(): { issues: Issue[]; comments: Comment[] } {
  const issues: Issue[] = [
    {
      id: "task-1",
      title: "Haviq — Paul & Erik ile görüşme",
      description:
        "YG, Haviq firmasından Paul ve Erik ile bu hafta içinde görüşecek.",
      category: "gorusme",
      status: "open",
      assignee: "YG",
      priority: "high",
      due_date: "2026-07-03",
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(5),
      updated_at: hoursAgo(5),
      position: 0,
    },
    {
      id: "task-2",
      title: "Henk Ensink & Leo — detayları öğren",
      description:
        "YG, Henk Ensink ve Leo görüştüyse onlarla görüşüp detayları öğrenecek.",
      category: "gorusme",
      status: "open",
      assignee: "YG",
      priority: "medium",
      due_date: null,
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(4),
      updated_at: hoursAgo(4),
      position: 1,
    },
    {
      id: "task-3",
      title: "AI Infrasolutions — ECY ödemesi (muhasebe: Gulian)",
      description:
        "YG, AI Infrasolutions firmasının muhasebe sorumlusu Gulian ile görüşüp ECY'nin ödemesi konusunda gelen maile dönüş sağlanmasını takip edecek.",
      category: "odeme",
      status: "open",
      assignee: "YG",
      priority: "high",
      due_date: null,
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(3),
      updated_at: hoursAgo(3),
      position: 2,
    },
    {
      id: "task-4",
      title: "İkiz Dünya (Digital Twin) platformu — toplantı ayarla",
      description:
        "YG, Hollandalı bir İkiz Dünya (Digital Twin) platformu üreticisiyle toplantı ayarlayacak ve ECY'yi de davet edecek.",
      category: "musteri",
      status: "open",
      assignee: "YG",
      priority: "medium",
      due_date: null,
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(2),
      updated_at: hoursAgo(2),
      position: 3,
    },
    {
      id: "task-5",
      title: "ProRail ihalesi — Henk ile BIM modelleme görüşmesi",
      description:
        "YG, Henk ile ProRail firmasının ihalesi olan bir iş için BIM modelleme hizmeti görüşmesi sağlayacak.",
      category: "musteri",
      status: "open",
      assignee: "YG",
      priority: "high",
      due_date: null,
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(1),
      updated_at: hoursAgo(1),
      position: 4,
    },
  ];

  const comments: Comment[] = [];

  return { issues, comments };
}
