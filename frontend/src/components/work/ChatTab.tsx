import { useState } from "react";
import { CONVERSATIONS } from "./chat/mockData";
import { Conversation, ChatMessage } from "./chat/types";
import ConversationListPanel from "./chat/ConversationListPanel";
import ActiveConversationPanel from "./chat/ActiveConversationPanel";

export default function ChatTab() {
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [activeId, setActiveId] = useState<string>(CONVERSATIONS[0].id);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [search, setSearch] = useState("");
  const [inputText, setInputText] = useState("");

  const activeConv = conversations.find((c) => c.id === activeId)!;

  function handleSend() {
    const text = inputText.trim();
    if (!text) return;

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      side: "sent",
      text,
      time,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? { ...c, messages: [...c.messages, newMsg], preview: text, time: "Just now" }
          : c
      )
    );
    setInputText("");
  }

  return (
    <div className="flex h-[calc(100vh-16rem)] min-h-[520px] overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <ConversationListPanel
        conversations={conversations}
        activeId={activeId}
        filter={filter}
        search={search}
        onSelectConversation={setActiveId}
        onFilterChange={setFilter}
        onSearchChange={setSearch}
      />
      <ActiveConversationPanel
        conversation={activeConv}
        inputText={inputText}
        onInputChange={setInputText}
        onSend={handleSend}
      />
    </div>
  );
}
