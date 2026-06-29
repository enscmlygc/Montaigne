"use client";

import { useEffect, useState } from "react";
import type { PersonId } from "./types";

const KEY = "ortak-takip:identity";

// "Ben kimim?" seçimini tarayıcıda saklar. Yorumlar bu kimliğe atfedilir.
export function useIdentity() {
  const [identity, setIdentityState] = useState<PersonId | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY) as PersonId | null;
    if (saved === "ECY" || saved === "YG") setIdentityState(saved);
    setReady(true);
  }, []);

  const setIdentity = (id: PersonId) => {
    window.localStorage.setItem(KEY, id);
    setIdentityState(id);
  };

  return { identity, setIdentity, ready };
}
