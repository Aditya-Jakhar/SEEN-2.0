import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { answerQuestion } from "@/lib/ai/ask";
import { AIProviderError } from "@/lib/ai/errors";
import { securityHeaders } from "@/lib/security";
import { parseWhatsAppExport } from "@/lib/whatsapp/parser";

export const runtime = "nodejs";
function response(body: unknown, status = 200) { const result = NextResponse.json(body, { status }); securityHeaders().forEach((value, key) => result.headers.set(key, value)); return result; }

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if (form.get("permissionConfirmed") !== "true") return response({ error: "Permission confirmation is required before Ask AI processing." }, 400);
    const file = form.get("file");
    const question = form.get("question");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".txt")) return response({ error: "A WhatsApp .txt export is required." }, 400);
    if (typeof question !== "string") return response({ error: "A question is required." }, 400);
    if (file.size === 0 || file.size > appConfig.maxUploadBytes) return response({ error: "The uploaded file must be between 1 byte and 25 MB." }, 413);
    const parsed = parseWhatsAppExport(await file.text());
    return response(await answerQuestion(parsed, question));
  } catch (error) {
    if (error instanceof AIProviderError) return response({ error: error.message, code: error.code }, 502);
    return response({ error: error instanceof Error ? error.message : "The question could not be answered safely." }, 400);
  }
}
