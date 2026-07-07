// Autodesk Platform Services (APS) — Data Management API istemcisi.
// YALNIZCA SUNUCU tarafında kullanılır (client secret içerir).
//
// Autodesk Forma / Autodesk Construction Cloud (ACC) "Data Management"
// (Autodesk Docs) katmanındaki hub → proje → klasör → dosya ağacına
// 3-legged OAuth ile, kullanıcının kendi izinleriyle erişir.
//
// Gerekli ortam değişkenleri (.env.local):
//   APS_CLIENT_ID      — APS uygulamanızın Client ID'si
//   APS_CLIENT_SECRET  — APS uygulamanızın Client Secret'ı
//   APS_CALLBACK_URL   — (ops.) OAuth geri dönüş adresi;
//                        verilmezse istek origin'inden "/api/aps/callback" türetilir
//
// Not: ACC proje verisine erişmek için uygulamanın Client ID'si ilgili ACC
// hesabında "Custom Integration" olarak yetkilendirilmelidir
// (Account Admin → Settings → Custom Integrations).

const APS_BASE = "https://developer.api.autodesk.com";

// offline_access → refresh token; data:read → dosya/klasör okuma;
// account:read → bazı ACC hesaplarında hub listelemeyi kolaylaştırır.
export const APS_SCOPES = "data:read account:read offline_access";

export const isApsConfigured = Boolean(
  process.env.APS_CLIENT_ID && process.env.APS_CLIENT_SECRET,
);

export class ApsError extends Error {
  status: number;
  detail?: unknown;
  constructor(message: string, status = 500, detail?: unknown) {
    super(message);
    this.name = "ApsError";
    this.status = status;
    this.detail = detail;
  }
}

function clientId(): string {
  const id = process.env.APS_CLIENT_ID;
  if (!id) throw new ApsError("APS_CLIENT_ID tanımlı değil.", 503);
  return id;
}

function basicAuthHeader(): string {
  const secret = process.env.APS_CLIENT_SECRET;
  if (!secret) throw new ApsError("APS_CLIENT_SECRET tanımlı değil.", 503);
  const raw = `${clientId()}:${secret}`;
  return "Basic " + Buffer.from(raw, "utf8").toString("base64");
}

/** APS_CALLBACK_URL verilmişse onu, yoksa origin + /api/aps/callback döndürür. */
export function resolveCallbackUrl(origin: string): string {
  return process.env.APS_CALLBACK_URL || `${origin}/api/aps/callback`;
}

// --------------------------------------------------------------------------
// OAuth (3-legged / Authorization Code)  ·  Authentication API v2
// --------------------------------------------------------------------------

export interface ApsTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number; // saniye
  token_type: string;
}

export function buildAuthorizeUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId(),
    redirect_uri: redirectUri,
    scope: APS_SCOPES,
    state,
  });
  return `${APS_BASE}/authentication/v2/authorize?${params.toString()}`;
}

export function exchangeCodeForTokens(
  code: string,
  redirectUri: string,
): Promise<ApsTokenResponse> {
  return tokenRequest(
    new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  );
}

export function refreshTokens(refreshToken: string): Promise<ApsTokenResponse> {
  return tokenRequest(
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      scope: APS_SCOPES,
    }),
  );
}

async function tokenRequest(body: URLSearchParams): Promise<ApsTokenResponse> {
  const r = await fetch(`${APS_BASE}/authentication/v2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: basicAuthHeader(),
      Accept: "application/json",
    },
    body: body.toString(),
    cache: "no-store",
  });
  const json = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) {
    const msg =
      (json.error_description as string) ||
      (json.error as string) ||
      r.statusText;
    throw new ApsError(`APS kimlik doğrulama hatası: ${msg}`, r.status, json);
  }
  return json as unknown as ApsTokenResponse;
}

// --------------------------------------------------------------------------
// Data Management API
// --------------------------------------------------------------------------

async function dmGet<T>(path: string, accessToken: string): Promise<T> {
  const r = await fetch(`${APS_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const json = (await r.json().catch(() => ({}))) as Record<string, any>;
  if (!r.ok) {
    const detail =
      json?.errors?.[0]?.detail ||
      json?.developerMessage ||
      json?.reason ||
      r.statusText;
    throw new ApsError(`APS Data Management hatası: ${detail}`, r.status, json);
  }
  return json as unknown as T;
}

/**
 * ACC arayüzündeki proje/hub kimlikleri Data Management API'de "b." önekiyle
 * kullanılır (ör. paylaşılan URL'deki "d6a41a46-..." → "b.d6a41a46-...").
 */
export function toApiId(id: string): string {
  return id.startsWith("b.") ? id : `b.${id}`;
}

/** Data Management kimliğindeki "b." önekini kaldırır (arayüzde göstermek için). */
export function stripBPrefix(id: string): string {
  return id.startsWith("b.") ? id.slice(2) : id;
}

export interface Hub {
  id: string;
  name: string;
  region?: string;
}

export interface Project {
  id: string;
  name: string;
  rootFolderId?: string;
}

export interface Entry {
  id: string;
  kind: "folder" | "file";
  name: string;
  lastModified?: string;
  createTime?: string;
  versionNumber?: number;
  fileType?: string;
  sizeBytes?: number;
}

// JSON:API ham tipleri (yalnızca kullandığımız alanlar)
interface JsonApiResource {
  id: string;
  type: string;
  attributes?: Record<string, any>;
  relationships?: Record<string, any>;
}
interface JsonApiList {
  data?: JsonApiResource[];
  included?: JsonApiResource[];
}

export async function listHubs(accessToken: string): Promise<Hub[]> {
  const res = await dmGet<JsonApiList>("/project/v1/hubs", accessToken);
  return (res.data || []).map((h) => ({
    id: h.id,
    name: h.attributes?.name ?? h.id,
    region: h.attributes?.region,
  }));
}

export async function listProjects(
  accessToken: string,
  hubId: string,
): Promise<Project[]> {
  const res = await dmGet<JsonApiList>(
    `/project/v1/hubs/${encodeURIComponent(hubId)}/projects`,
    accessToken,
  );
  return (res.data || []).map((p) => ({
    id: p.id,
    name: p.attributes?.name ?? p.id,
    rootFolderId: p.relationships?.rootFolder?.data?.id,
  }));
}

export async function listTopFolders(
  accessToken: string,
  hubId: string,
  projectId: string,
): Promise<Entry[]> {
  const res = await dmGet<JsonApiList>(
    `/project/v1/hubs/${encodeURIComponent(hubId)}/projects/${encodeURIComponent(
      projectId,
    )}/topFolders`,
    accessToken,
  );
  return (res.data || []).map(mapFolder);
}

export async function listFolderContents(
  accessToken: string,
  projectId: string,
  folderId: string,
): Promise<Entry[]> {
  const res = await dmGet<JsonApiList>(
    `/data/v1/projects/${encodeURIComponent(
      projectId,
    )}/folders/${encodeURIComponent(folderId)}/contents`,
    accessToken,
  );
  const included = res.included || [];
  const entries = (res.data || []).map((r) =>
    r.type === "folders" ? mapFolder(r) : mapItem(r, included),
  );
  // Klasörler önce, ardından alfabetik
  return entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    return a.name.localeCompare(b.name, "tr");
  });
}

function mapFolder(r: JsonApiResource): Entry {
  return {
    id: r.id,
    kind: "folder",
    name: r.attributes?.displayName || r.attributes?.name || "(klasör)",
    createTime: r.attributes?.createTime,
    lastModified: r.attributes?.lastModifiedTime,
  };
}

function mapItem(item: JsonApiResource, included: JsonApiResource[]): Entry {
  const tipId = item.relationships?.tip?.data?.id;
  const tip = included.find((x) => x.id === tipId && x.type === "versions");
  const attrs = tip?.attributes ?? item.attributes ?? {};
  return {
    id: item.id,
    kind: "file",
    name:
      item.attributes?.displayName ||
      attrs.displayName ||
      attrs.name ||
      "(dosya)",
    lastModified: attrs.lastModifiedTime || item.attributes?.lastModifiedTime,
    createTime: attrs.createTime || item.attributes?.createTime,
    versionNumber: attrs.versionNumber,
    fileType: attrs.fileType,
    sizeBytes: typeof attrs.storageSize === "number" ? attrs.storageSize : undefined,
  };
}

/**
 * Bir öğenin en güncel sürümü için imzalı (geçici) indirme bağlantısı üretir.
 * Depo nesnesini OSS signeds3download uç noktasıyla imzalar.
 */
export async function getItemDownloadUrl(
  accessToken: string,
  projectId: string,
  itemId: string,
): Promise<{ name: string; url: string }> {
  const versions = await dmGet<JsonApiList>(
    `/data/v1/projects/${encodeURIComponent(
      projectId,
    )}/items/${encodeURIComponent(itemId)}/versions`,
    accessToken,
  );
  const tip = versions.data?.[0];
  if (!tip) throw new ApsError("Öğenin sürümü bulunamadı.", 404);

  const name =
    tip.attributes?.displayName || tip.attributes?.name || "indirilen-dosya";
  const storageId: string | undefined =
    tip.relationships?.storage?.data?.id;
  if (!storageId) {
    throw new ApsError(
      "Bu öğe indirilebilir bir depoya sahip değil (ör. klasör kısayolu / bağlı model).",
      422,
    );
  }

  // urn:adsk.objects:os.object:<bucketKey>/<objectKey>
  const m = storageId.match(/^urn:adsk\.objects:os\.object:([^/]+)\/(.+)$/);
  if (!m) throw new ApsError("Depo kimliği çözümlenemedi.", 500, storageId);
  const [, bucketKey, objectKey] = m;

  const signed = await dmGet<{ url?: string }>(
    `/oss/v2/buckets/${encodeURIComponent(
      bucketKey,
    )}/objects/${encodeURIComponent(objectKey)}/signeds3download`,
    accessToken,
  );
  if (!signed.url) throw new ApsError("İmzalı indirme bağlantısı alınamadı.", 502);
  return { name, url: signed.url };
}
