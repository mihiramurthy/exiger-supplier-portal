import { createContext, useContext, useState, ReactNode } from "react";
import { CONVERSATIONS } from "@/components/work/chat/mockData";
import { Conversation, ChatMessage } from "@/components/work/chat/types";

interface ChatContextType {
  conversations: Conversation[];
  sendMessage: (convId: string, text: string) => void;
  //creates a new conversation with clientName (or surfaces existing) and returns its id. */
  startConversation: (clientName: string) => string;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);

  function sendMessage(convId: string, text: string) {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      side: "sent",
      text,
      time,
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: [...c.messages, newMsg],
              preview: text,
              time: "Just now",
              unread: 0,
            }
          : c
      )
    );
  }

  function startConversation(clientName: string): string {
    //return existing conversation if one already exists for this client
    const existing = conversations.find(
      (c) => c.client.toLowerCase() === clientName.toLowerCase()
    );
    if (existing) return existing.id;

    //else: create a new conversation and prepend it to the list
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      client: clientName,
      preview: "Start a conversation…",
      time: "Just now",
      messages: [],
      unread: 0,
    };
    setConversations((prev) => [newConv, ...prev]);
    return newId;
  }

  return (
    <ChatContext.Provider value={{ conversations, sendMessage, startConversation }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within a ChatProvider");
  return ctx;
}
