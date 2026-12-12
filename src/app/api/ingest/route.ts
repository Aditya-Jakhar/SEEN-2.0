import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { securityHeaders } from "@/lib/security";
import { calculateAnalytics } from "@/lib/whatsapp/analytics";
import { parseWhatsAppExport } from "@/lib/whatsapp/parser";

function response(body: unknown, status = 200) {
  const result = NextResponse.json(body, { status });
  securityHeaders().forEach((value, key) => result.headers.set(key, value));
  return result;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if (form.get("permissionConfirmed") !== "true") return response({ error: "Permission confirmation is required before processing a conversation." }, 400);
    const file = form.get("file");
    if (!(file instanceof File)) return response({ error: "A WhatsApp .txt export is required." }, 400);
    if (!file.name.toLowerCase().endsWith(".txt") || file.type && file.type !== "text/plain") return response({ error: "Only plain-text WhatsApp .txt exports are supported." }, 415);
    if (file.size === 0) return response({ error: "The uploaded file is empty." }, 400);
    if (file.size > appConfig.maxUploadBytes) return response({ error: "The uploaded file exceeds the 25 MB limit." }, 413);
    const parsed = parseWhatsAppExport(await file.text());
    const analytics = calculateAnalytics(parsed);
    return response({ conversation: { type: parsed.conversationType, participants: parsed.participants, systemEventCount: parsed.systemEventCount, warnings: parsed.warnings }, analytics });
  } catch {
    return response({ error: "The conversation could not be processed safely." }, 400);
  }
}
