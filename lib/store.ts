// Veri katmanı: Supabase (gerçek/ortak mod) veya localStorage (demo mod).
// İki backend de aynı arayüzü sunar; uygulama hangisinin aktif olduğunu bilmez.

import { isSupabaseConfigured, supabase } from "./supabaseClient";
import { buildSeed } from "./seed";
import type {
  Comment,
  Issue,
  IssuePatch,
  NewIssueInput,
  PersonId,
} from "./types";

export type StoreMode = "supabase" | "demo";

export interface DataSnapshot {
  issues: Issue[];
  comments: Comment[];
}

export interface Store {
  readonly mode: StoreMode;
  loadAll(): Promise<DataSnapshot>;
  createIssue(input: NewIssueInput): Promise<Issue>;
  updateIssue(id: string, patch: IssuePatch): Promise<void>;
  deleteIssue(id: string): Promise<void>;
  addComment(issueId: string, author: PersonId, body: string): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  subscribe(cb: () => void): () => void;
}

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Math.floor(Math.random() * 1e9)}-${new Date().getTime()}`;
}

function nowISO(): string {
  return new Date().toISOString();
}

// ----------------------------------------------------------------------------
// DEMO STORE — localStorage tabanlı, tek/çoklu sekme senkronu ile
// ----------------------------------------------------------------------------

const LS_KEY = "ortak-takip:data:v1";

class DemoStore implements Store {
  readonly mode = "demo" as const;
  private listeners = new Set<() => void>();

  private read(): DataSnapshot {
    if (typeof window === "undefined") return { issues: [], comments: [] };
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) {
      const seed = buildSeed();
      this.write(seed);
      return seed;
    }
    try {
      return JSON.parse(raw) as DataSnapshot;
    } catch {
      const seed = buildSeed();
      this.write(seed);
      return seed;
    }
  }

  private write(data: DataSnapshot) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LS_KEY, JSON.stringify(data));
  }

  private emit() {
    this.listeners.forEach((cb) => cb());
  }

  async loadAll(): Promise<DataSnapshot> {
    return this.read();
  }

  async createIssue(input: NewIssueInput): Promise<Issue> {
    const data = this.read();
    const issue: Issue = {
      id: uid(),
      title: input.title,
      description: input.description ?? "",
      category: input.category,
      status: input.status ?? "open",
      assignee: input.assignee ?? null,
      priority: input.priority ?? "medium",
      due_date: input.due_date ?? null,
      amount: input.amount ?? null,
      created_by: input.created_by,
      created_at: nowISO(),
      updated_at: nowISO(),
      position: new Date().getTime(),
    };
    data.issues.push(issue);
    this.write(data);
    this.emit();
    return issue;
  }

  async updateIssue(id: string, patch: IssuePatch): Promise<void> {
    const data = this.read();
    const idx = data.issues.findIndex((i) => i.id === id);
    if (idx === -1) return;
    data.issues[idx] = {
      ...data.issues[idx],
      ...patch,
      updated_at: nowISO(),
    };
    this.write(data);
    this.emit();
  }

  async deleteIssue(id: string): Promise<void> {
    const data = this.read();
    data.issues = data.issues.filter((i) => i.id !== id);
    data.comments = data.comments.filter((c) => c.issue_id !== id);
    this.write(data);
    this.emit();
  }

  async addComment(
    issueId: string,
    author: PersonId,
    body: string,
  ): Promise<Comment> {
    const data = this.read();
    const comment: Comment = {
      id: uid(),
      issue_id: issueId,
      author,
      body,
      created_at: nowISO(),
    };
    data.comments.push(comment);
    const idx = data.issues.findIndex((i) => i.id === issueId);
    if (idx !== -1) data.issues[idx].updated_at = nowISO();
    this.write(data);
    this.emit();
    return comment;
  }

  async deleteComment(id: string): Promise<void> {
    const data = this.read();
    data.comments = data.comments.filter((c) => c.id !== id);
    this.write(data);
    this.emit();
  }

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_KEY) cb();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      this.listeners.delete(cb);
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  }
}

// ----------------------------------------------------------------------------
// SUPABASE STORE — Postgres + Realtime
// ----------------------------------------------------------------------------

class SupabaseStore implements Store {
  readonly mode = "supabase" as const;

  private get db() {
    if (!supabase) throw new Error("Supabase istemcisi hazır değil.");
    return supabase;
  }

  async loadAll(): Promise<DataSnapshot> {
    const [issuesRes, commentsRes] = await Promise.all([
      this.db.from("issues").select("*").order("position", { ascending: true }),
      this.db
        .from("comments")
        .select("*")
        .order("created_at", { ascending: true }),
    ]);
    if (issuesRes.error) throw issuesRes.error;
    if (commentsRes.error) throw commentsRes.error;
    return {
      issues: (issuesRes.data ?? []) as Issue[],
      comments: (commentsRes.data ?? []) as Comment[],
    };
  }

  async createIssue(input: NewIssueInput): Promise<Issue> {
    const row = {
      title: input.title,
      description: input.description ?? "",
      category: input.category,
      status: input.status ?? "open",
      assignee: input.assignee ?? null,
      priority: input.priority ?? "medium",
      due_date: input.due_date ?? null,
      amount: input.amount ?? null,
      created_by: input.created_by,
      position: new Date().getTime(),
    };
    const { data, error } = await this.db
      .from("issues")
      .insert(row)
      .select()
      .single();
    if (error) throw error;
    return data as Issue;
  }

  async updateIssue(id: string, patch: IssuePatch): Promise<void> {
    const { error } = await this.db
      .from("issues")
      .update({ ...patch, updated_at: nowISO() })
      .eq("id", id);
    if (error) throw error;
  }

  async deleteIssue(id: string): Promise<void> {
    const { error } = await this.db.from("issues").delete().eq("id", id);
    if (error) throw error;
  }

  async addComment(
    issueId: string,
    author: PersonId,
    body: string,
  ): Promise<Comment> {
    const { data, error } = await this.db
      .from("comments")
      .insert({ issue_id: issueId, author, body })
      .select()
      .single();
    if (error) throw error;
    // İlgili issue'nun updated_at değerini de tazele
    await this.db
      .from("issues")
      .update({ updated_at: nowISO() })
      .eq("id", issueId);
    return data as Comment;
  }

  async deleteComment(id: string): Promise<void> {
    const { error } = await this.db.from("comments").delete().eq("id", id);
    if (error) throw error;
  }

  subscribe(cb: () => void): () => void {
    const channel = this.db
      .channel("ortak-takip-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "issues" },
        () => cb(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments" },
        () => cb(),
      )
      .subscribe();
    return () => {
      this.db.removeChannel(channel);
    };
  }
}

// ----------------------------------------------------------------------------

let _store: Store | null = null;

export function getStore(): Store {
  if (_store) return _store;
  _store = isSupabaseConfigured ? new SupabaseStore() : new DemoStore();
  return _store;
}

export const STORE_MODE: StoreMode = isSupabaseConfigured ? "supabase" : "demo";
