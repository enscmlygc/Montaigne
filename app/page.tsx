"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/lib/useAppData";
import { useIdentity } from "@/lib/useIdentity";
import type {
  Issue,
  IssuePatch,
  NewIssueInput,
  StatusId,
} from "@/lib/types";

import { Header } from "@/components/Header";
import { Stats } from "@/components/Stats";
import { ViewTabs, type ViewId } from "@/components/ViewTabs";
import { FilterBar, EMPTY_FILTERS, type Filters } from "@/components/FilterBar";
import { KanbanBoard } from "@/components/KanbanBoard";
import { ListView } from "@/components/ListView";
import { CalendarView } from "@/components/CalendarView";
import { IssueDrawer } from "@/components/IssueDrawer";
import { NewIssueModal } from "@/components/NewIssueModal";
import { IdentityGate } from "@/components/IdentityGate";
import { Loader2 } from "lucide-react";

type ModalState =
  | { kind: "new"; status?: StatusId }
  | { kind: "edit"; issue: Issue }
  | null;

export default function Home() {
  const { identity, setIdentity, ready } = useIdentity();
  const { store, mode, issues, comments, loading, error, refresh } =
    useAppData();

  const [view, setView] = useState<ViewId>("kanban");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  // Filtrelenmiş işler
  const filtered = useMemo(() => {
    const q = filters.search.trim().toLocaleLowerCase("tr");
    return issues.filter((i) => {
      if (filters.categories.length && !filters.categories.includes(i.category))
        return false;
      if (filters.assignee !== "all" && i.assignee !== filters.assignee)
        return false;
      if (q) {
        const hay = `${i.title} ${i.description}`.toLocaleLowerCase("tr");
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, filters]);

  const commentCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of comments) map[c.issue_id] = (map[c.issue_id] ?? 0) + 1;
    return map;
  }, [comments]);

  const selected = useMemo(
    () => issues.find((i) => i.id === selectedId) ?? null,
    [issues, selectedId],
  );

  // --- Aksiyonlar ---
  // Her mutasyondan sonra refresh(): demo modda zaten anında; Supabase modda
  // realtime gecikse/eksik kurulsa bile arayüz hemen güncel kalır.
  const handleCreate = async (data: NewIssueInput) => {
    const created = await store.createIssue(data);
    await refresh();
    setModal(null);
    setSelectedId(created.id);
  };

  const handleEditSubmit = async (data: NewIssueInput) => {
    if (modal?.kind !== "edit") return;
    const patch: IssuePatch = {
      title: data.title,
      description: data.description ?? "",
      category: data.category,
      status: data.status,
      assignee: data.assignee ?? null,
      priority: data.priority,
      due_date: data.due_date ?? null,
      amount: data.amount ?? null,
    };
    await store.updateIssue(modal.issue.id, patch);
    await refresh();
    setModal(null);
  };

  const handleUpdate = async (id: string, patch: IssuePatch) => {
    await store.updateIssue(id, patch);
    await refresh();
  };

  const handleDelete = async (id: string) => {
    await store.deleteIssue(id);
    await refresh();
    setSelectedId(null);
  };

  const handleAddComment = async (issueId: string, body: string) => {
    if (!identity) return;
    await store.addComment(issueId, identity, body);
    await refresh();
  };

  // --- Render guard'ları ---
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!identity) {
    return <IdentityGate onPick={setIdentity} />;
  }

  return (
    <div className="min-h-screen pb-16">
      <Header
        currentUser={identity}
        mode={mode}
        onNewIssue={() => setModal({ kind: "new" })}
        onSwitchIdentity={setIdentity}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            Veri hatası: {error}
          </div>
        )}

        <Stats issues={issues} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ViewTabs value={view} onChange={setView} />
          <span className="text-xs font-semibold text-ink-faint">
            {filtered.length} iş gösteriliyor
          </span>
        </div>

        <FilterBar filters={filters} onChange={setFilters} />

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
          </div>
        ) : (
          <div className="animate-fade-in">
            {view === "kanban" && (
              <KanbanBoard
                issues={filtered}
                commentCounts={commentCounts}
                onCardClick={(i) => setSelectedId(i.id)}
                onMove={(id, status) => handleUpdate(id, { status })}
              />
            )}
            {view === "list" && (
              <ListView
                issues={filtered}
                commentCounts={commentCounts}
                onRowClick={(i) => setSelectedId(i.id)}
              />
            )}
            {view === "calendar" && (
              <CalendarView
                issues={filtered}
                onIssueClick={(i) => setSelectedId(i.id)}
              />
            )}
          </div>
        )}
      </main>

      {/* Detay paneli */}
      {selected && (
        <IssueDrawer
          issue={selected}
          comments={comments}
          currentUser={identity}
          onClose={() => setSelectedId(null)}
          onUpdate={(patch) => handleUpdate(selected.id, patch)}
          onDelete={() => handleDelete(selected.id)}
          onAddComment={(body) => handleAddComment(selected.id, body)}
          onEdit={() => {
            setModal({ kind: "edit", issue: selected });
          }}
        />
      )}

      {/* Yeni / düzenle */}
      {modal && (
        <NewIssueModal
          initial={modal.kind === "edit" ? modal.issue : null}
          currentUser={identity}
          defaultStatus={modal.kind === "new" ? modal.status : undefined}
          onClose={() => setModal(null)}
          onSubmit={modal.kind === "edit" ? handleEditSubmit : handleCreate}
        />
      )}
    </div>
  );
}
