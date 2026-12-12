import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { analyzeConversation } from "@/lib/ai/analyze";
import { AIProviderError } from "@/lib/ai/errors";
import { securityHeaders } from "@/lib/security";
import { calculateAnalytics } from "@/lib/whatsapp/analytics";
import { parseWhatsAppExport } from "@/lib/whatsapp/parser";
import { buildLore } from "@/lib/whatsapp/lore";

export const runtime = "nodejs";

function response(body: unknown, status = 200) { const result = NextResponse.json(body, { status }); securityHeaders().forEach((value, key) => result.headers.set(key, value)); return result; }

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if (form.get("permissionConfirmed") !== "true") return response({ error: "Permission confirmation is required before AI processing." }, 400);
    const file = form.get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".txt")) return response({ error: "A WhatsApp .txt export is required." }, 400);
    if (file.size === 0 || file.size > appConfig.maxUploadBytes) return response({ error: "The uploaded file must be between 1 byte and 25 MB." }, 413);
    const parsed = parseWhatsAppExport(await file.text());
    if (parsed.messages.length === 0) return response({ error: "No WhatsApp messages were recognised." }, 422);
    const analysis = await analyzeConversation(parsed);
    const analytics = calculateAnalytics(parsed);
    return response({ conversation: { type: parsed.conversationType, participants: parsed.participants, warnings: parsed.warnings }, analytics, analysis, lore: buildLore(parsed, analytics, analysis.intelligence) });
  } catch (error) {
    if (error instanceof AIProviderError) return response({ error: error.message, code: error.code }, error.code === "MISSING_CONFIGURATION" ? 503 : 502);
    return response({ error: "The conversation could not be analysed safely." }, 400);
  }
}
