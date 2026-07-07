// GET /api/aps/contents — klasör içeriğini (alt klasörler + dosyalar) listeler.
//   ?project=<id>&folder=<urn>          → o klasörün içeriği
//   ?project=<id>&hub=<hubId>           → projenin kök (top) klasörleri
//
// project kimliği "b." önekli değilse otomatik eklenir (ACC URL'sinden gelen
// çıplak GUID'ler için).
import { NextResponse, type NextRequest } from "next/server";
import { listFolderContents, listTopFolders, toApiId } from "@/lib/aps";
import { apsError, apsJson, requireAps } from "@/lib/apsRoute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAps(req);
  if (auth instanceof Response) return auth;

  const params = new URL(req.url).searchParams;
  const project = params.get("project");
  const folder = params.get("folder");
  const hub = params.get("hub");

  if (!project) {
    return NextResponse.json(
      { error: "project parametresi gerekli." },
      { status: 400 },
    );
  }
  const projectId = toApiId(project);

  try {
    if (folder) {
      const entries = await listFolderContents(auth.accessToken, projectId, folder);
      return apsJson({ entries }, auth);
    }
    if (hub) {
      const entries = await listTopFolders(auth.accessToken, hub, projectId);
      return apsJson({ entries }, auth);
    }
    return NextResponse.json(
      { error: "folder ya da hub parametrelerinden biri gerekli." },
      { status: 400 },
    );
  } catch (e) {
    return apsError(e);
  }
}
