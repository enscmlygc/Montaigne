// GET /api/aps/status — arayüzün bağlantı durumunu bilmesi için.
import { NextResponse, type NextRequest } from "next/server";
import { isApsConfigured } from "@/lib/aps";
import { readTokens } from "@/lib/apsSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return NextResponse.json({
    configured: isApsConfigured,
    connected: Boolean(readTokens(req)),
  });
}
