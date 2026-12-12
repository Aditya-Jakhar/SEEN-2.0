import { createHash } from "node:crypto";
import type { MessageType, ParsedConversation, WhatsAppMessage, Participant } from "./types";

const HEADER_PATTERN = /^\s*\[?(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?\s?(?:AM|PM|am|pm)?)\]?\s*(?:[-–—]\s*)?(.*)$/;
const ATTACHMENT_PATTERN = /<attached:\s*[^>]+>|\u200e?(?:image|video|audio|document|sticker) omitted\u200e?/i;
const DELETED_PATTERN = /(?:this message was deleted|you deleted this message|message deleted)/i;

interface HeaderMatch { date: string; time: string; remainder: string; }

function parseHeader(line: string): HeaderMatch | null {
  const match = HEADER_PATTERN.exec(line);
  if (!match) return null;
  return { date: match[1], time: match[2], remainder: match[3] };
}

function splitSender(remainder: string): { senderName: string | null; text: string; isSystem: boolean } {
  const separator = remainder.indexOf(": ");
  if (separator < 1) return { senderName: null, text: remainder.trim(), isSystem: true };
  const senderName = remainder.slice(0, separator).trim();
  const text = remainder.slice(separator + 2).trim();
  if (!senderName || senderName.length > 160) return { senderName: null, text: remainder.trim(), isSystem: true };
  return { senderName, text, isSystem: false };
}

function stableId(prefix: string, value: string): string {
  return `${prefix}_${createHash("sha256").update(value).digest("hex").slice(0, 20)}`;
}

function classify(text: string, isSystem: boolean): MessageType {
  if (isSystem) return "system";
  if (DELETED_PATTERN.test(text)) return "deleted";
  if (ATTACHMENT_PATTERN.test(text)) return "attachment";
  return "text";
}

export function parseWhatsAppExport(input: string): ParsedConversation {
  const normalized = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const messages: WhatsAppMessage[] = [];
  const warnings: string[] = [];
  let current: { header: HeaderMatch; senderName: string | null; text: string; isSystem: boolean } | null = null;

  const flush = () => {
    if (!current) return;
    const timestamp = `${current.header.date} ${current.header.time}`;
    const ordinal = messages.length;
    const senderId = current.senderName ? stableId("participant", current.senderName.normalize("NFKC")) : null;
    const id = stableId("message", `${ordinal}|${timestamp}|${senderId ?? "system"}|${current.text}`);
    messages.push({ id, ordinal, timestamp, senderId, senderName: current.senderName, text: current.text, type: classify(current.text, current.isSystem), isSystem: current.isSystem });
    current = null;
  };

  for (const [lineIndex, line] of lines.entries()) {
    const header = parseHeader(line);
    if (header) {
      flush();
      const parsed = splitSender(header.remainder);
      current = { header, ...parsed };
    } else if (current && line.trim()) {
      current.text += `\n${line}`;
    } else if (line.trim()) {
      warnings.push(`Ignored line without a recognised message header at line ${lineIndex + 1}.`);
    }
  }
  flush();

  const participantMap = new Map<string, Participant>();
  let systemEventCount = 0;
  for (const message of messages) {
    if (message.isSystem || !message.senderId || !message.senderName) { systemEventCount += 1; continue; }
    const existing = participantMap.get(message.senderId);
    if (existing) existing.messageCount += 1;
    else participantMap.set(message.senderId, { id: message.senderId, displayName: message.senderName, messageCount: 1 });
  }
  const participants = [...participantMap.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
  const conversationType = participants.length > 2 ? "group" : participants.length === 2 ? "direct" : "unknown";
  if (messages.length === 0) warnings.push("No WhatsApp messages were recognised.");
  return { conversationType, messages, participants, systemEventCount, warnings: [...new Set(warnings)] };
}
