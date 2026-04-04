import { createContext, useContext, useState, ReactNode } from "react";
import { CONVERSATIONS } from "@/components/work/chat/mockData";
import { Conversation, ChatMessage } from "@/components/work/chat/types";

interface ChatContextType {
  conversations: Conversation[];
  sendMessage: (convId: string, text: string) => void;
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
              unread: 0, //clear unread when user replies
            }
          : c
      )
    );
  }

  return (
    <ChatContext.Provider value={{ conversations, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within a ChatProvider");
  return ctx;
}
