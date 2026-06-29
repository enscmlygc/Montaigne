-- ============================================================================
-- Ortak Takip — Supabase şeması
-- Bu dosyayı Supabase panelinde "SQL Editor" içine yapıştırıp çalıştırın.
-- (Dashboard -> SQL Editor -> New query -> yapıştır -> Run)
-- ============================================================================

-- İŞLER (issues) tablosu
create table if not exists public.issues (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  category    text not null default 'ortak_is'
                check (category in ('ortak_is','haber','gorusme','odeme','musteri')),
  status      text not null default 'open'
                check (status in ('open','in_progress','closed')),
  assignee    text check (assignee in ('ECY','YG')),
  priority    text not null default 'medium'
                check (priority in ('low','medium','high')),
  due_date    date,
  amount      numeric,
  created_by  text not null check (created_by in ('ECY','YG')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  position    bigint not null default 0
);

-- YORUMLAR (comments) tablosu
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  issue_id   uuid not null references public.issues(id) on delete cascade,
  author     text not null check (author in ('ECY','YG')),
  body       text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_issue_id_idx on public.comments(issue_id);
create index if not exists issues_status_idx on public.issues(status);

-- ============================================================================
-- Güvenlik (RLS)
-- İki ortağın kullandığı özel bir araç olduğu için, anonim anahtarla
-- okuma/yazmaya izin veriyoruz. Daha sıkı güvenlik istersen Supabase Auth
-- ekleyip bu politikaları "authenticated" rolüyle sınırlayabilirsin.
-- ============================================================================

alter table public.issues   enable row level security;
alter table public.comments enable row level security;

drop policy if exists "issues_all" on public.issues;
create policy "issues_all" on public.issues
  for all using (true) with check (true);

drop policy if exists "comments_all" on public.comments;
create policy "comments_all" on public.comments
  for all using (true) with check (true);

-- ============================================================================
-- Canlı senkron (Realtime) — değişiklikler iki tarafa da anında yansısın
-- ============================================================================

alter publication supabase_realtime add table public.issues;
alter publication supabase_realtime add table public.comments;
