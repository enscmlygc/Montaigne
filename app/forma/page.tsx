"use client";

// Autodesk Forma / ACC "Data Management" (Autodesk Docs) dosya tarayıcısı.
// hub → proje → klasör → dosya ağacında gezinir; dosyaları indirir.
// Tüm APS çağrıları /api/aps/* route'ları üzerinden (sunucuda) yapılır.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Cloud,
  Download,
  FileText,
  Folder,
  FolderOpen,
  Home,
  Loader2,
  LogOut,
  PlugZap,
  RefreshCw,
} from "lucide-react";

// Paylaşılan bağlantıdaki proje ve klasör (tek tıkla açmak için).
// https://acc.autodesk.com/docs/files/projects/<PROJECT>?folderUrn=<FOLDER>
const SHARED_PROJECT_ID = "d6a41a46-f4e1-44fb-8e24-f4cc3854318e";
const SHARED_FOLDER_URN = "urn:adsk.wipprod:fs.folder:co.2sKy0V6SS_eiD_b68PZU4Q";

interface Hub {
  id: string;
  name: string;
  region?: string;
}
interface Project {
  id: string;
  name: string;
}
interface Entry {
  id: string;
  kind: "folder" | "file";
  name: string;
  lastModified?: string;
  versionNumber?: number;
  fileType?: string;
  sizeBytes?: number;
}
interface Crumb {
  id: string | null; // null → projenin kök (top) klasörleri
  name: string;
}

type View = "hubs" | "projects" | "browse";

async function api<T>(path: string): Promise<T> {
  const r = await fetch(path, { cache: "no-store" });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(json?.error || `İstek başarısız (${r.status}).`);
    (err as any).status = r.status;
    throw err;
  }
  return json as T;
}

export default function FormaPage() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [connected, setConnected] = useState(false);
  const [booting, setBooting] = useState(true);

  const [view, setView] = useState<View>("hubs");
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [hub, setHub] = useState<Hub | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [path, setPath] = useState<Crumb[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // 401 gelirse oturumu düşür
  const handleError = useCallback((e: unknown) => {
    const msg = e instanceof Error ? e.message : String(e);
    if ((e as any)?.status === 401) setConnected(false);
    setError(msg);
  }, []);

  // --- açılış: durum + varsa callback hatası ---
  useEffect(() => {
    const url = new URL(window.location.href);
    const apsError = url.searchParams.get("aps_error");
    if (apsError) {
      setError(apsError);
      url.searchParams.delete("aps_error");
      window.history.replaceState({}, "", url.toString());
    }
    (async () => {
      try {
        const s = await api<{ configured: boolean; connected: boolean }>(
          "/api/aps/status",
        );
        setConfigured(s.configured);
        setConnected(s.connected);
      } catch (e) {
        handleError(e);
        setConfigured(false);
      } finally {
        setBooting(false);
      }
    })();
  }, [handleError]);

  const loadHubs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { hubs } = await api<{ hubs: Hub[] }>("/api/aps/hubs");
      setHubs(hubs);
      setView("hubs");
      setHub(null);
      setProject(null);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  // bağlıysa hub'ları getir
  useEffect(() => {
    if (connected && !booting) loadHubs();
  }, [connected, booting, loadHubs]);

  const openHub = async (h: Hub) => {
    setLoading(true);
    setError(null);
    try {
      const { projects } = await api<{ projects: Project[] }>(
        `/api/aps/projects?hub=${encodeURIComponent(h.id)}`,
      );
      setHub(h);
      setProjects(projects);
      setView("projects");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const openProjectRoot = async (h: Hub, p: Project) => {
    setLoading(true);
    setError(null);
    try {
      const { entries } = await api<{ entries: Entry[] }>(
        `/api/aps/contents?project=${encodeURIComponent(
          p.id,
        )}&hub=${encodeURIComponent(h.id)}`,
      );
      setProject(p);
      setPath([{ id: null, name: p.name }]);
      setEntries(entries);
      setView("browse");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  // Belirli bir klasörün (ya da null → kök) içeriğini getirir
  const fetchFolder = async (p: Project, folderId: string | null, h: Hub | null) => {
    if (folderId) {
      return api<{ entries: Entry[] }>(
        `/api/aps/contents?project=${encodeURIComponent(
          p.id,
        )}&folder=${encodeURIComponent(folderId)}`,
      );
    }
    if (h) {
      return api<{ entries: Entry[] }>(
        `/api/aps/contents?project=${encodeURIComponent(
          p.id,
        )}&hub=${encodeURIComponent(h.id)}`,
      );
    }
    throw new Error("Kök klasöre dönmek için hub bilgisi gerekli.");
  };

  const descend = async (folder: Entry) => {
    if (!project) return;
    setLoading(true);
    setError(null);
    try {
      const { entries } = await fetchFolder(project, folder.id, hub);
      setPath((prev) => [...prev, { id: folder.id, name: folder.name }]);
      setEntries(entries);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const goToCrumb = async (index: number) => {
    if (!project) return;
    const target = path[index];
    setLoading(true);
    setError(null);
    try {
      const { entries } = await fetchFolder(project, target.id, hub);
      setPath((prev) => prev.slice(0, index + 1));
      setEntries(entries);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const openSharedFolder = async () => {
    setLoading(true);
    setError(null);
    try {
      const p: Project = { id: SHARED_PROJECT_ID, name: "Paylaşılan proje" };
      const { entries } = await api<{ entries: Entry[] }>(
        `/api/aps/contents?project=${encodeURIComponent(
          p.id,
        )}&folder=${encodeURIComponent(SHARED_FOLDER_URN)}`,
      );
      setHub(null);
      setProject(p);
      setPath([{ id: SHARED_FOLDER_URN, name: "Paylaşılan klasör" }]);
      setEntries(entries);
      setView("browse");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const download = async (file: Entry) => {
    if (!project) return;
    setBusyId(file.id);
    setError(null);
    try {
      const { url } = await api<{ name: string; url: string }>(
        `/api/aps/download?project=${encodeURIComponent(
          project.id,
        )}&item=${encodeURIComponent(file.id)}`,
      );
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      handleError(e);
    } finally {
      setBusyId(null);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/aps/logout", { method: "POST" });
    } catch {
      /* yoksay */
    }
    setConnected(false);
    setHubs([]);
    setProjects([]);
    setEntries([]);
    setPath([]);
    setHub(null);
    setProject(null);
  };

  return (
    <div className="min-h-screen pb-16">
      <TopBar
        connected={connected}
        onRefresh={() => {
          if (view === "browse" && path.length) goToCrumb(path.length - 1);
          else loadHubs();
        }}
        onLogout={logout}
      />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {booting ? (
          <Centered>
            <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
          </Centered>
        ) : configured === false ? (
          <SetupCard />
        ) : !connected ? (
          <ConnectCard onShared={openSharedFolder} />
        ) : (
          <>
            {/* Gezinme başlığı */}
            {view === "browse" && project ? (
              <Breadcrumbs
                project={project}
                path={path}
                onHome={loadHubs}
                onCrumb={goToCrumb}
              />
            ) : (
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-ink">
                  {view === "projects" && hub ? hub.name : "Autodesk hub'ları"}
                </h2>
                <div className="flex items-center gap-2">
                  {view === "projects" && (
                    <button onClick={loadHubs} className="btn-ghost">
                      <ArrowLeft className="h-4 w-4" /> Hub&apos;lar
                    </button>
                  )}
                  <button onClick={openSharedFolder} className="btn-ghost">
                    <FolderOpen className="h-4 w-4" />
                    <span className="hidden sm:inline">Paylaşılan klasör</span>
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <Centered>
                <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
              </Centered>
            ) : view === "hubs" ? (
              <CardGrid
                empty="Erişebildiğiniz bir hub bulunamadı. Uygulamanızın ACC hesabında yetkilendirildiğinden emin olun."
                items={hubs}
                render={(h) => (
                  <PickCard
                    key={h.id}
                    icon={<Cloud className="h-5 w-5 text-brand-500" />}
                    title={h.name}
                    subtitle={h.region ? `Bölge: ${h.region}` : undefined}
                    onClick={() => openHub(h)}
                  />
                )}
              />
            ) : view === "projects" ? (
              <CardGrid
                empty="Bu hub'da proje bulunamadı."
                items={projects}
                render={(p) => (
                  <PickCard
                    key={p.id}
                    icon={<Folder className="h-5 w-5 text-indigo-500" />}
                    title={p.name}
                    onClick={() => hub && openProjectRoot(hub, p)}
                  />
                )}
              />
            ) : (
              <EntryList
                entries={entries}
                busyId={busyId}
                onOpenFolder={descend}
                onDownload={download}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

// --------------------------------------------------------------------------
// Alt bileşenler
// --------------------------------------------------------------------------

function TopBar({
  connected,
  onRefresh,
  onLogout,
}: {
  connected: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-white/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-violet-500 text-white shadow-glow">
            <Cloud className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-ink">
                Forma · Data Management
              </h1>
              {connected ? (
                <span className="chip bg-emerald-50 text-emerald-700">Bağlı</span>
              ) : (
                <span className="chip bg-amber-50 text-amber-700">Bağlı değil</span>
              )}
            </div>
            <p className="hidden text-xs text-ink-faint sm:block">
              Autodesk Construction Cloud dosya ve klasörleri
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {connected && (
            <>
              <button onClick={onRefresh} className="btn-ghost" title="Yenile">
                <RefreshCw className="h-4 w-4" />
              </button>
              <button onClick={onLogout} className="btn-ghost" title="Bağlantıyı kes">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            </>
          )}
          <Link href="/" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Ortak Takip</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Breadcrumbs({
  project,
  path,
  onHome,
  onCrumb,
}: {
  project: Project;
  path: Crumb[];
  onHome: () => void;
  onCrumb: (i: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 text-sm font-semibold text-ink-soft">
      <button onClick={onHome} className="flex items-center gap-1 hover:text-brand-600">
        <Home className="h-4 w-4" /> Hub&apos;lar
      </button>
      {path.map((c, i) => (
        <span key={`${c.id ?? "root"}-${i}`} className="flex items-center gap-1">
          <ChevronRight className="h-4 w-4 text-ink-faint" />
          <button
            onClick={() => onCrumb(i)}
            className={
              i === path.length - 1
                ? "text-ink"
                : "text-ink-soft hover:text-brand-600"
            }
          >
            {c.name}
          </button>
        </span>
      ))}
    </div>
  );
}

function EntryList({
  entries,
  busyId,
  onOpenFolder,
  onDownload,
}: {
  entries: Entry[];
  busyId: string | null;
  onOpenFolder: (e: Entry) => void;
  onDownload: (e: Entry) => void;
}) {
  if (!entries.length) {
    return (
      <Centered>
        <p className="text-sm font-semibold text-ink-faint">Bu klasör boş.</p>
      </Centered>
    );
  }
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white/70 shadow-card">
      {entries.map((e) => (
        <li
          key={e.id}
          className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50"
        >
          {e.kind === "folder" ? (
            <button
              onClick={() => onOpenFolder(e)}
              className="flex flex-1 items-center gap-3 text-left"
            >
              <Folder className="h-5 w-5 shrink-0 text-indigo-500" />
              <span className="flex-1 truncate font-semibold text-ink">{e.name}</span>
              <ChevronRight className="h-4 w-4 text-ink-faint" />
            </button>
          ) : (
            <>
              <FileText className="h-5 w-5 shrink-0 text-slate-400" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-ink">{e.name}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-faint">
                  {e.versionNumber != null && <span>v{e.versionNumber}</span>}
                  {e.sizeBytes != null && <span>· {fmtBytes(e.sizeBytes)}</span>}
                  {e.lastModified && <span>· {fmtDate(e.lastModified)}</span>}
                </div>
              </div>
              <button
                onClick={() => onDownload(e)}
                disabled={busyId === e.id}
                className="btn-ghost !px-3 !py-2"
                title="İndir"
              >
                {busyId === e.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function CardGrid<T>({
  items,
  render,
  empty,
}: {
  items: T[];
  render: (item: T) => React.ReactNode;
  empty: string;
}) {
  if (!items.length) {
    return (
      <Centered>
        <p className="max-w-md text-center text-sm font-semibold text-ink-faint">
          {empty}
        </p>
      </Centered>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{items.map(render)}</div>
  );
}

function PickCard({
  icon,
  title,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card-hover flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/70 px-4 py-4 text-left shadow-card"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold text-ink">{title}</div>
        {subtitle && <div className="truncate text-xs text-ink-faint">{subtitle}</div>}
      </div>
      <ChevronRight className="h-5 w-5 text-ink-faint" />
    </button>
  );
}

function ConnectCard({ onShared }: { onShared: () => void }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-card sm:p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-glow">
        <PlugZap className="h-7 w-7" />
      </div>
      <div>
        <h2 className="text-xl font-extrabold text-ink">Autodesk hesabınıza bağlanın</h2>
        <p className="mt-1 text-sm text-ink-soft">
          ACC / Forma &quot;Data Management&quot; dosya ve klasörlerini görmek için
          Autodesk hesabınızla giriş yapın. Yalnızca sizin erişebildiğiniz projeler
          listelenir.
        </p>
      </div>
      <a href="/api/aps/login" className="btn-primary w-full sm:w-auto">
        <Cloud className="h-4 w-4" />
        Autodesk ile bağlan
      </a>
      <p className="text-xs text-ink-faint">
        Bağlandıktan sonra hub → proje → klasör şeklinde gezinebilir ya da doğrudan{" "}
        <button onClick={onShared} className="font-semibold text-brand-600 underline">
          paylaşılan klasörü
        </button>{" "}
        açabilirsiniz.
      </p>
    </div>
  );
}

function SetupCard() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-3xl border border-amber-200 bg-amber-50/60 p-6 shadow-card sm:p-8">
      <div className="flex items-center gap-2 text-amber-800">
        <AlertTriangle className="h-5 w-5" />
        <h2 className="text-lg font-extrabold">APS henüz yapılandırılmadı</h2>
      </div>
      <p className="text-sm text-ink-soft">
        Autodesk Data Management erişimi için bir APS (Autodesk Platform Services)
        uygulaması oluşturup kimlik bilgilerini ortam değişkeni olarak tanımlayın:
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-soft">
        <li>
          <a
            href="https://aps.autodesk.com/myapps"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-600 underline"
          >
            aps.autodesk.com/myapps
          </a>{" "}
          üzerinden bir uygulama oluşturun (Data Management API).
        </li>
        <li>
          Callback URL olarak{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">
            https://ALAN-ADINIZ/api/aps/callback
          </code>{" "}
          ekleyin.
        </li>
        <li>
          ACC hesabında (Account Admin → Settings → Custom Integrations) uygulamanın
          Client ID&apos;sini yetkilendirin.
        </li>
        <li>
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.local</code>{" "}
          içine ekleyin:
          <pre className="mt-2 overflow-x-auto rounded-xl bg-ink px-3 py-2 text-xs text-white">
            {`APS_CLIENT_ID=...\nAPS_CLIENT_SECRET=...\nAPS_CALLBACK_URL=https://ALAN-ADINIZ/api/aps/callback`}
          </pre>
        </li>
      </ol>
      <p className="text-xs text-ink-faint">
        Ayrıntılı adımlar için depo kök dizinindeki README dosyasına bakın.
      </p>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-center py-20">{children}</div>;
}

// --- biçimlendirme ---

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
