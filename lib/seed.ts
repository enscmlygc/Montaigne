import type { Comment, Issue } from "./types";

// Demo modu için örnek veriler. Gerçek (Supabase) modda kullanılmaz.
// Tarihler, "bugün"e göre kurulum anında hesaplanır.

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function hoursAgo(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export function buildSeed(): { issues: Issue[]; comments: Comment[] } {
  const issues: Issue[] = [
    {
      id: "seed-1",
      title: "Yeni ofis web sitesi tasarımı",
      description:
        "Ortak şirket için landing page taslağını çıkaralım. Renk paleti ve logo üzerinde anlaşalım.",
      category: "ortak_is",
      status: "in_progress",
      assignee: "ECY",
      priority: "high",
      due_date: daysFromNow(3),
      amount: null,
      created_by: "YG",
      created_at: hoursAgo(72),
      updated_at: hoursAgo(5),
      position: 0,
    },
    {
      id: "seed-2",
      title: "ABC Ltd. ile iş görüşmesi",
      description:
        "Salı 14:00 toplantı. Sunum dosyasını hazırlayıp teklif aralığını netleştirelim.",
      category: "gorusme",
      status: "open",
      assignee: "YG",
      priority: "high",
      due_date: daysFromNow(2),
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(40),
      updated_at: hoursAgo(40),
      position: 0,
    },
    {
      id: "seed-3",
      title: "Proje #1 hakediş ödemesi",
      description: "Müşteriden beklenen ilk dilim ödeme. Fatura kesildi, takipteyiz.",
      category: "odeme",
      status: "open",
      assignee: "ECY",
      priority: "medium",
      due_date: daysFromNow(7),
      amount: 45000,
      created_by: "ECY",
      created_at: hoursAgo(30),
      updated_at: hoursAgo(28),
      position: 1,
    },
    {
      id: "seed-4",
      title: "Potansiyel müşteri: Delta Yazılım",
      description:
        "LinkedIn üzerinden ilk temas kuruldu. İlgileniyorlar, demo randevusu ayarlayalım.",
      category: "musteri",
      status: "open",
      assignee: "YG",
      priority: "medium",
      due_date: daysFromNow(5),
      amount: null,
      created_by: "YG",
      created_at: hoursAgo(20),
      updated_at: hoursAgo(18),
      position: 2,
    },
    {
      id: "seed-5",
      title: "Sektör haberi: yeni teşvik paketi",
      description:
        "KOSGEB destek başvuruları açıldı. Uygunluğumuzu kontrol edip başvuralım mı?",
      category: "haber",
      status: "open",
      assignee: null,
      priority: "low",
      due_date: null,
      amount: null,
      created_by: "ECY",
      created_at: hoursAgo(10),
      updated_at: hoursAgo(10),
      position: 3,
    },
    {
      id: "seed-6",
      title: "Logo ve kurumsal kimlik dosyaları",
      description: "Tasarımcıdan gelen son sürüm onaylandı, arşive eklendi.",
      category: "ortak_is",
      status: "closed",
      assignee: "ECY",
      priority: "low",
      due_date: daysFromNow(-4),
      amount: null,
      created_by: "YG",
      created_at: hoursAgo(120),
      updated_at: hoursAgo(50),
      position: 0,
    },
  ];

  const comments: Comment[] = [
    {
      id: "c-1",
      issue_id: "seed-1",
      author: "YG",
      body: "Ben referans olarak 3 site topladım, akşam paylaşırım.",
      created_at: hoursAgo(60),
    },
    {
      id: "c-2",
      issue_id: "seed-1",
      author: "ECY",
      body: "Süper. Ben de ana sayfa için kaba bir wireframe çıkarıyorum.",
      created_at: hoursAgo(48),
    },
    {
      id: "c-3",
      issue_id: "seed-1",
      author: "ECY",
      body: "İlk taslak hazır, renkleri brand paletine göre ayarladım. Bakar mısın?",
      created_at: hoursAgo(5),
    },
    {
      id: "c-4",
      issue_id: "seed-3",
      author: "YG",
      body: "Muhasebe faturayı işledi, ödeme 7 gün vadeli görünüyor.",
      created_at: hoursAgo(26),
    },
    {
      id: "c-5",
      issue_id: "seed-2",
      author: "YG",
      body: "Sunumun ilk yarısını ben hazırlayayım, fiyatlandırmayı beraber konuşuruz.",
      created_at: hoursAgo(35),
    },
  ];

  return { issues, comments };
}
