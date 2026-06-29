"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getStore, type DataSnapshot } from "./store";

// Verileri yükler, mutasyonları yapar ve canlı güncellemelere (realtime/storage)
// abone olur. Tüm uygulama bu hook üzerinden veriyle konuşur.
export function useAppData() {
  const store = getStore();
  const [data, setData] = useState<DataSnapshot>({ issues: [], comments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const snap = await store.loadAll();
      if (mounted.current) {
        setData(snap);
        setError(null);
      }
    } catch (e) {
      if (mounted.current) {
        setError(e instanceof Error ? e.message : "Veri yüklenemedi.");
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [store]);

  useEffect(() => {
    mounted.current = true;
    refresh();
    const unsub = store.subscribe(() => refresh());
    return () => {
      mounted.current = false;
      unsub();
    };
  }, [store, refresh]);

  return {
    store,
    mode: store.mode,
    issues: data.issues,
    comments: data.comments,
    loading,
    error,
    refresh,
  };
}
