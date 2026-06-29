-- ============================================================================
-- Ortak Takip — başlangıç görevleri
-- schema.sql çalıştırıldıktan SONRA bunu SQL Editor'da çalıştırın.
-- Hepsi ECY tarafından açılmış, YG'ye atanmıştır.
-- ============================================================================

insert into public.issues
  (title, description, category, status, assignee, priority, due_date, created_by, position)
values
  ('Haviq — Paul & Erik ile görüşme',
   'YG, Haviq firmasından Paul ve Erik ile bu hafta içinde görüşecek.',
   'gorusme', 'open', 'YG', 'high', '2026-07-03', 'ECY', 0),

  ('Henk Ensink & Leo — detayları öğren',
   'YG, Henk Ensink ve Leo görüştüyse onlarla görüşüp detayları öğrenecek.',
   'gorusme', 'open', 'YG', 'medium', null, 'ECY', 1),

  ('AI Infrasolutions — ECY ödemesi (muhasebe: Gulian)',
   'YG, AI Infrasolutions firmasının muhasebe sorumlusu Gulian ile görüşüp ECY''nin ödemesi konusunda gelen maile dönüş sağlanmasını takip edecek.',
   'odeme', 'open', 'YG', 'high', null, 'ECY', 2),

  ('İkiz Dünya (Digital Twin) platformu — toplantı ayarla',
   'YG, Hollandalı bir İkiz Dünya (Digital Twin) platformu üreticisiyle toplantı ayarlayacak ve ECY''yi de davet edecek.',
   'musteri', 'open', 'YG', 'medium', null, 'ECY', 3),

  ('ProRail ihalesi — Henk ile BIM modelleme görüşmesi',
   'YG, Henk ile ProRail firmasının ihalesi olan bir iş için BIM modelleme hizmeti görüşmesi sağlayacak.',
   'musteri', 'open', 'YG', 'high', null, 'ECY', 4);
