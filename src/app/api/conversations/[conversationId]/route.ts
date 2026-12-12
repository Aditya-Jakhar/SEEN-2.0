import { NextResponse } from "next/server";
import { securityHeaders } from "@/lib/security";
import { isValidSessionCookie, sessionCookieName } from "@/lib/security/session";
import { deleteConversation, sessionIdFromCookie } from "@/lib/storage/repository";

function response(body: unknown, status = 200) {
  const result = NextResponse.json(body, { status });
  securityHeaders().forEach((value, key) => result.headers.set(key, value));
  return result;
}

export async function DELETE(request: Request, context: { params: Promise<{ conversationId: string }> }) {
  const cookie = request.headers.get("cookie") ?? undefined;
  if (!await isValidSessionCookie(cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${sessionCookieName()}=`))?.split("=").slice(1).join("="))) return response({ error: "A valid session is required." }, 401);
  const sessionId = sessionIdFromCookie(cookie);
  const { conversationId } = await context.params;
  if (!sessionId || !/^[a-zA-Z0-9_-]{8,128}$/.test(conversationId)) return response({ error: "Invalid conversation identity." }, 400);
  try {
    const deleted = await deleteConversation(sessionId, conversationId);
    return deleted ? response({ deleted: true }) : response({ error: "Conversation not found." }, 404);
  } catch {
    return response({ error: "Conversation deletion could not be completed." }, 503);
  }
}
