"use client";

import { useState } from "react";
import { PEOPLE } from "@/lib/constants";
import type { PersonId } from "@/lib/types";
import type { StoreMode } from "@/lib/store";
import { Avatar } from "./Avatar";
import { ChevronDown, Plus, Wifi, WifiOff } from "lucide-react";

export function Header({
  currentUser,
  mode,
  onNewIssue,
  onSwitchIdentity,
}: {
  currentUser: PersonId;
  mode: StoreMode;
  onNewIssue: () => void;
  onSwitchIdentity: (id: PersonId) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-white/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-400 to-orange-400 text-base font-black text-white shadow-glow">
            OT
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-ink">Ortak Takip</h1>
              <ModeBadge mode={mode} />
            </div>
            <p className="hidden text-xs text-ink-faint sm:block">
              ECY &amp; YG · paylaşımlı iş çizelgesi
            </p>
          </div>
        </div>

        {/* Sağ aksiyonlar */}
        <div className="flex items-center gap-2">
          <button type="button" onClick={onNewIssue} className="btn-primary">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Yeni iş</span>
          </button>

          {/* Kimlik */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 py-1.5 pl-1.5 pr-2 text-sm font-bold text-ink-soft hover:border-slate-300"
            >
              <Avatar person={currentUser} size="md" />
              <span className="hidden md:inline">{PEOPLE[currentUser].short}</span>
              <ChevronDown className="h-4 w-4 text-ink-faint" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white p-1.5 shadow-pop animate-pop-in">
                  <div className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-ink-faint">
                    Sen kimsin?
                  </div>
                  {(["ECY", "YG"] as PersonId[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        onSwitchIdentity(p);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                        currentUser === p
                          ? "bg-brand-50 text-ink"
                          : "text-ink-soft hover:bg-slate-50"
                      }`}
                    >
                      <Avatar person={p} size="sm" />
                      <span className="flex-1">{PEOPLE[p].name}</span>
                      {currentUser === p && (
                        <span className="h-2 w-2 rounded-full bg-brand-500" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function ModeBadge({ mode }: { mode: StoreMode }) {
  if (mode === "supabase") {
    return (
      <span
        className="chip bg-emerald-50 text-emerald-700"
        title="Supabase bağlı — değişiklikler ortak ve canlı"
      >
        <Wifi className="h-3 w-3" /> Canlı
      </span>
    );
  }
  return (
    <span
      className="chip bg-amber-50 text-amber-700"
      title="Demo mod — veri yalnızca bu tarayıcıda. Paylaşım için Supabase bağlayın."
    >
      <WifiOff className="h-3 w-3" /> Demo
    </span>
  );
}
