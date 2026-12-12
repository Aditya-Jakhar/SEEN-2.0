import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { AIProviderError } from "@/lib/ai/errors";
import { generateUniverse } from "@/lib/ai/universe";
import { securityHeaders } from "@/lib/security";
import { parseWhatsAppExport } from "@/lib/whatsapp/parser";

export const runtime = "nodejs";
function response(body: unknown, status = 200) { const result = NextResponse.json(body, { status }); securityHeaders().forEach((value, key) => result.headers.set(key, value)); return result; }

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if (form.get("permissionConfirmed") !== "true") return response({ error: "Permission confirmation is required before fictional adaptation." }, 400);
    const file = form.get("file");
    const universe = form.get("universe");
    const tone = form.get("tone");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".txt")) return response({ error: "A WhatsApp .txt export is required." }, 400);
    if (typeof universe !== "string" || typeof tone !== "string") return response({ error: "A universe and tone are required." }, 400);
    if (file.size === 0 || file.size > appConfig.maxUploadBytes) return response({ error: "The uploaded file must be between 1 byte and 25 MB." }, 413);
    return response(await generateUniverse(parseWhatsAppExport(await file.text()), universe, tone));
  } catch (error) {
    if (error instanceof AIProviderError) return response({ error: error.message, code: error.code }, 502);
    return response({ error: error instanceof Error ? error.message : "The fictional universe could not be generated safely." }, 400);
  }
}
