import { analysisObjectKey, conversationObjectKey } from "./keys";
import { getSeenBindings } from "./runtime";
import type { D1DatabaseLike, R2BucketLike } from "./types";
import type { ParsedConversation } from "@/lib/whatsapp/types";

const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const localConversations = new Map<string, Set<string>>();

function isoNow(): string { return new Date().toISOString(); }

export function sessionIdFromCookie(cookie: string | undefined): string | null {
  const value = cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith("seen_session="))?.slice("seen_session=".length);
  const id = value?.split(".")[0];
  return id && /^[a-zA-Z0-9_-]{8,128}$/.test(id) ? id : null;
}

async function ensureSession(db: D1DatabaseLike, sessionId: string): Promise<void> {
  const now = Date.now();
  await db.prepare("INSERT OR IGNORE INTO sessions (id, created_at, expires_at) VALUES (?, ?, ?)")
    .bind(sessionId, new Date(now).toISOString(), new Date(now + SESSION_MAX_AGE_MS).toISOString()).run();
}

export interface StoredConversation {
  conversationId: string;
  durable: boolean;
}

export async function storeConversation(sessionId: string, rawText: string, parsed: ParsedConversation): Promise<StoredConversation> {
  const { DB, UPLOADS } = getSeenBindings();
  if (!DB || !UPLOADS) {
    const conversationId = crypto.randomUUID();
    const sessions = localConversations.get(sessionId) ?? new Set<string>();
    sessions.add(conversationId);
    localConversations.set(sessionId, sessions);
    void rawText;
    void parsed;
    return { conversationId, durable: false };
  }
  const conversationId = crypto.randomUUID();
  const objectKey = conversationObjectKey(sessionId, conversationId);
  const createdAt = isoNow();
  await ensureSession(DB, sessionId);
  await UPLOADS.put(objectKey, rawText, { httpMetadata: { contentType: "text/plain; charset=utf-8" } });
  try {
    await DB.prepare("INSERT INTO conversations (id, session_id, display_name, conversation_type, source_object_key, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(conversationId, sessionId, "WhatsApp conversation", parsed.conversationType, objectKey, createdAt).run();
    for (const message of parsed.messages) {
      await DB.prepare("INSERT INTO messages (id, conversation_id, ordinal, timestamp, sender_id, sender_name, message_type, text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(message.id, conversationId, message.ordinal, message.timestamp, message.senderId, message.senderName, message.type, message.text, createdAt).run();
    }
  } catch (error) {
    await UPLOADS.delete(objectKey).catch(() => undefined);
    throw error;
  }
  return { conversationId, durable: true };
}

export async function storeAnalysis(sessionId: string, conversationId: string, module: string, result: unknown, modelId: string): Promise<void> {
  const { DB } = getSeenBindings();
  if (!DB) return;
  await ensureSession(DB, sessionId);
  const analysisId = crypto.randomUUID();
  const createdAt = isoNow();
  const configurationHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(result)));
  const hash = Array.from(new Uint8Array(configurationHash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  await DB.prepare("INSERT INTO analyses (id, conversation_id, module, prompt_version, model_id, configuration_hash, result_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(analysisId, conversationId, module, "v1", modelId, hash, JSON.stringify(result), createdAt).run();
  const { UPLOADS } = getSeenBindings();
  if (UPLOADS) await UPLOADS.put(analysisObjectKey(sessionId, conversationId, analysisId), JSON.stringify(result), { httpMetadata: { contentType: "application/json" } });
}

export async function deleteConversation(sessionId: string, conversationId: string): Promise<boolean> {
  const { DB, UPLOADS } = getSeenBindings();
  if (!DB) {
    const sessions = localConversations.get(sessionId);
    if (!sessions?.has(conversationId)) return false;
    sessions.delete(conversationId);
    return true;
  }
  const row = await DB.prepare("SELECT id, source_object_key FROM conversations WHERE id = ? AND session_id = ? AND deleted_at IS NULL")
    .bind(conversationId, sessionId).first<{ id: string; source_object_key: string }>();
  if (!row) return false;
  if (UPLOADS) await UPLOADS.delete(row.source_object_key);
  await DB.prepare("UPDATE conversations SET deleted_at = ? WHERE id = ? AND session_id = ?").bind(isoNow(), conversationId, sessionId).run();
  return true;
}
