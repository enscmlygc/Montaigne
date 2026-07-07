// APS Data Management route handler'ları için ortak yardımcılar.

import { NextResponse, type NextRequest } from "next/server";
import { ApsError } from "./aps";
import {
  applySession,
  resolveAccessToken,
  type ResolvedToken,
} from "./apsSession";

/**
 * İsteği kimlik doğrulamadan geçirir. Başarılıysa çözümlenmiş token'ı,
 * değilse doğrudan döndürülecek bir 401/hata yanıtı verir.
 */
export async function requireAps(
  req: NextRequest,
): Promise<ResolvedToken | NextResponse> {
  let auth: ResolvedToken | null;
  try {
    auth = await resolveAccessToken(req);
  } catch {
    // refresh başarısız → oturumu geçersiz say
    return NextResponse.json(
      { error: "Oturum süresi doldu, lütfen tekrar bağlanın." },
      { status: 401 },
    );
  }
  if (!auth) {
    return NextResponse.json(
      { error: "Autodesk hesabına bağlı değilsiniz." },
      { status: 401 },
    );
  }
  return auth;
}

/** Veri yanıtını üretir; token yenilenmişse cookie'yi tazeler. */
export function apsJson(data: unknown, auth: ResolvedToken): NextResponse {
  const res = NextResponse.json(data);
  if (auth.refreshed) applySession(res, auth.tokens);
  return res;
}

/** ApsError'ı uygun HTTP durum koduyla JSON'a çevirir. */
export function apsError(e: unknown): NextResponse {
  if (e instanceof ApsError) {
    const status = e.status >= 400 && e.status < 600 ? e.status : 500;
    return NextResponse.json({ error: e.message, detail: e.detail }, { status });
  }
  return NextResponse.json(
    { error: "Beklenmeyen bir hata oluştu.", detail: String(e) },
    { status: 500 },
  );
}
