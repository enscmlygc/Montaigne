"use client";

import { PEOPLE_LIST } from "@/lib/constants";
import type { PersonId } from "@/lib/types";
import { Sparkles } from "lucide-react";

// İlk açılışta gösterilen karşılama ekranı: "Sen kimsin?"
export function IdentityGate({
  onPick,
}: {
  onPick: (id: PersonId) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-md animate-fade-in" />
      <div className="relative w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-pop animate-pop-in">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-400 to-orange-400 text-white shadow-glow">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-ink">Ortak Takip&apos;e hoş geldin</h1>
        <p className="mt-1.5 text-sm text-ink-faint">
          Devam etmek için kim olduğunu seç. Yorumların ve atamaların bu kimlikle
          işlenecek.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {PEOPLE_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p.id)}
              className="card-hover group flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span
                className={`inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${p.gradient} text-lg font-extrabold text-white shadow-md transition-transform group-hover:scale-110`}
              >
                {p.short}
              </span>
              <span className="text-sm font-bold text-ink">{p.name}</span>
              <span className="text-xs text-ink-faint">{p.short}</span>
            </button>
          ))}
        </div>

        <p className="mt-5 text-xs text-ink-faint">
          Bunu istediğin zaman üst köşeden değiştirebilirsin.
        </p>
      </div>
    </div>
  );
}
