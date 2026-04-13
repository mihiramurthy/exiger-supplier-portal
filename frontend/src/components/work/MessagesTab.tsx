import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useChat } from "@/contexts/ChatContext";
import ConversationListPanel from "@/components/work/chat/ConversationListPanel";
import ActiveConversationPanel from "@/components/work/chat/ActiveConversationPanel";

export default function ChatTab() {
  const { conversations, sendMessage } = useChat();

  const [searchParams, setSearchParams] = useSearchParams();
  const convIdParam = searchParams.get("convId");

  const [activeId, setActiveId] = useState<string>(
    convIdParam && conversations.some((c) => c.id === convIdParam)
      ? convIdParam
      : conversations[0]?.id ?? ""
  );
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    if (!convIdParam && activeId) {
      setSearchParams({ tab: "Messages", convId: activeId }, { replace: true });
    }
  }, []);

  // /work and expands a different conversation from the floating widget.
  useEffect(() => {
    if (convIdParam && conversations.some((c) => c.id === convIdParam)) {
      setActiveId(convIdParam);
    }
  }, [convIdParam, conversations]);
  const [search, setSearch] = useState("");
  const [inputText, setInputText] = useState("");

  const activeConv = conversations.find((c) => c.id === activeId)!;

  function handleSend() {
    const text = inputText.trim();
    if (!text) return;
    sendMessage(activeId, text);
    setInputText("");
  }

  return (
    <div className="flex h-[calc(100vh-16rem)] min-h-[520px] overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <ConversationListPanel
        conversations={conversations}
        activeId={activeId}
        filter={filter}
        search={search}
        onSelectConversation={(id) => {
          setActiveId(id);
          setSearchParams({ tab: "Messages", convId: id });
        }}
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
