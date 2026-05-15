export type MessageSide = "sent" | "received";

export interface ChatMessage {
  id: string;
  side: MessageSide;
  text: string;
  time: string;
  sender?: {
    name: string;
    role: string;
    avatarUrl?: string;
    initials: string;
  };
}

export interface Conversation {
  id: string;
  client: string;
  preview: string;
  time: string;
  tag?: string;
  tagVariant?: "active" | "logistics" | "default";
  unread?: number;
  messages: ChatMessage[];
}
