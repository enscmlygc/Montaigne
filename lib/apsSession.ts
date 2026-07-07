// APS OAuth oturumu — token'ları httpOnly cookie içinde tutar.
// YALNIZCA SUNUCU (route handler) tarafında kullanılır.
//
// Güvenlik notu: iki kişilik özel kullanım için token'lar httpOnly + secure +
// sameSite=lax cookie içinde saklanır. Daha sıkı bir kurulum için cookie'yi
// şifreleyebilir ya da sunucu tarafı bir oturum deposu kullanabilirsiniz.

import type { NextRequest, NextResponse } from "next/server";
import { refreshTokens, type ApsTokenResponse } from "./aps";

export const SESSION_COOKIE = "aps_session";
export const STATE_COOKIE = "aps_oauth_state";

export interface StoredTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number; // ms epoch — access token'ın sona erme anı
}

const baseCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function tokensFromResponse(t: ApsTokenResponse): StoredTokens {
  return {
    access_token: t.access_token,
    refresh_token: t.refresh_token,
    expires_at: Date.now() + t.expires_in * 1000,
  };
}

function encode(t: StoredTokens): string {
  return Buffer.from(JSON.stringify(t), "utf8").toString("base64url");
}

function decode(value: string): StoredTokens | null {
  try {
    const obj = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      obj &&
      typeof obj.access_token === "string" &&
      typeof obj.refresh_token === "string" &&
      typeof obj.expires_at === "number"
    ) {
      return obj as StoredTokens;
    }
    return null;
  } catch {
    return null;
  }
}

// --- oturum cookie'si ---

export function readTokens(req: NextRequest): StoredTokens | null {
  const raw = req.cookies.get(SESSION_COOKIE)?.value;
  return raw ? decode(raw) : null;
}

export function applySession(res: NextResponse, tokens: StoredTokens): void {
  res.cookies.set(SESSION_COOKIE, encode(tokens), {
    ...baseCookie,
    maxAge: 60 * 60 * 24 * 14, // 14 gün (refresh token ömrü)
  });
}

export function clearSession(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", { ...baseCookie, maxAge: 0 });
}

// --- CSRF state cookie'si ---

export function setState(res: NextResponse, state: string): void {
  res.cookies.set(STATE_COOKIE, state, { ...baseCookie, maxAge: 600 });
}

export function readState(req: NextRequest): string | null {
  return req.cookies.get(STATE_COOKIE)?.value ?? null;
}

export function clearState(res: NextResponse): void {
  res.cookies.set(STATE_COOKIE, "", { ...baseCookie, maxAge: 0 });
}

// --- geçerli access token çözümleme ---

export interface ResolvedToken {
  accessToken: string;
  refreshed: boolean; // true ise cookie yenilenmeli
  tokens: StoredTokens;
}

/**
 * Oturumdaki access token'ı döndürür; süresi (60 sn içinde) dolacaksa refresh
 * token ile yeniler. Oturum yoksa null döner. Yenileme başarısız olursa
 * hata fırlatır (route handler bunu 401'e çevirir).
 */
export async function resolveAccessToken(
  req: NextRequest,
): Promise<ResolvedToken | null> {
  const stored = readTokens(req);
  if (!stored) return null;

  if (stored.expires_at > Date.now() + 60_000) {
    return { accessToken: stored.access_token, refreshed: false, tokens: stored };
  }

  const fresh = await refreshTokens(stored.refresh_token);
  const tokens = tokensFromResponse(fresh);
  return { accessToken: tokens.access_token, refreshed: true, tokens };
}
