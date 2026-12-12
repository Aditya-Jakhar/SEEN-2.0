import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { analyzeConversation } from "@/lib/ai/analyze";
import { AIProviderError } from "@/lib/ai/errors";
import { securityHeaders } from "@/lib/security";
import { calculateAnalytics } from "@/lib/whatsapp/analytics";
import { parseWhatsAppExport } from "@/lib/whatsapp/parser";
import { buildLore } from "@/lib/whatsapp/lore";
import { sessionCookieName, isValidSessionCookie } from "@/lib/security/session";
import { sessionIdFromCookie, storeAnalysis, storeConversation } from "@/lib/storage/repository";
import { hasDurableBindings } from "@/lib/storage/runtime";

export const runtime = "nodejs";

function response(body: unknown, status = 200) { const result = NextResponse.json(body, { status }); securityHeaders().forEach((value, key) => result.headers.set(key, value)); return result; }

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if (form.get("permissionConfirmed") !== "true") return response({ error: "Permission confirmation is required before AI processing." }, 400);
    const file = form.get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".txt")) return response({ error: "A WhatsApp .txt export is required." }, 400);
    if (file.size === 0 || file.size > appConfig.maxUploadBytes) return response({ error: "The uploaded file must be between 1 byte and 25 MB." }, 413);
    const rawText = await file.text();
    const parsed = parseWhatsAppExport(rawText);
    if (parsed.messages.length === 0) return response({ error: "No WhatsApp messages were recognised." }, 422);
    const analysis = await analyzeConversation(parsed);
    const analytics = calculateAnalytics(parsed);
    const cookie = request.headers.get("cookie") ?? undefined;
    const sessionCookie = cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${sessionCookieName()}=`))?.split("=").slice(1).join("=");
    const sessionId = sessionIdFromCookie(cookie);
    if (!sessionId || !await isValidSessionCookie(sessionCookie)) return response({ error: "A valid session is required." }, 401);
    if (process.env.NODE_ENV === "production" && !hasDurableBindings()) return response({ error: "Durable storage is not configured." }, 503);
    const stored = await storeConversation(sessionId, rawText, parsed);
    await storeAnalysis(sessionId, stored.conversationId, "conversation-intelligence", analysis, process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite");
    return response({ conversationId: stored.conversationId, durable: stored.durable, conversation: { type: parsed.conversationType, participants: parsed.participants, warnings: parsed.warnings }, analytics, analysis, lore: buildLore(parsed, analytics, analysis.intelligence) });
  } catch (error) {
    if (error instanceof AIProviderError) return response({ error: error.message, code: error.code }, error.code === "MISSING_CONFIGURATION" ? 503 : 502);
    return response({ error: "The conversation could not be analysed safely." }, 400);
  }
}
