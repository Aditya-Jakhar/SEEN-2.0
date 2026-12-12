export type MessageType = "text" | "attachment" | "deleted" | "system";

export interface WhatsAppMessage {
  id: string;
  ordinal: number;
  timestamp: string;
  senderId: string | null;
  senderName: string | null;
  text: string;
  type: MessageType;
  isSystem: boolean;
}

export interface Participant {
  id: string;
  displayName: string;
  messageCount: number;
}

export interface ParsedConversation {
  conversationType: "group" | "direct" | "unknown";
  messages: WhatsAppMessage[];
  participants: Participant[];
  systemEventCount: number;
  warnings: string[];
}
