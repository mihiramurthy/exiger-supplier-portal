import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit2,
  Maximize2,
  Paperclip,
  Search,
  Send,
  Smile,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "@/contexts/ChatContext";
import { Conversation } from "@/components/work/chat/types";
import { SUGGESTED_COMPANIES, SuggestedCompany } from "@/components/work/chat/mockData";
import MessageBubble from "@/components/work/chat/MessageBubble";

// ─── Types ────────────────────────────────────────────────────────────────────

type PanelView = "list" | "compose" | "chat";

// ─── Avatar initials helper ───────────────────────────────────────────────────

function AvatarBadge({
  name,
  size = "md",
  online,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === "sm"
      ? "h-8 w-8 text-xs"
      : size === "lg"
      ? "h-12 w-12 text-base"
      : "h-10 w-10 text-sm";

  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold select-none",
          sizeClass
        )}
      >
        {initials}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-card" />
      )}
    </div>
  );
}

// ─── Conversation row (inbox list) ────────────────────────────────────────────

function WidgetConvRow({
  conv,
  onClick,
}: {
  conv: Conversation;
  onClick: () => void;
}) {
  const hasUnread = (conv.unread ?? 0) > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none"
    >
      <AvatarBadge name={conv.client} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              hasUnread ? "font-bold text-foreground" : "font-medium text-foreground"
            )}
          >
            {conv.client}
          </span>
          <span
            className={cn(
              "shrink-0 text-[11px]",
              hasUnread ? "font-semibold text-primary" : "text-muted-foreground"
            )}
          >
            {conv.time}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p
            className={cn(
              "truncate text-xs",
              hasUnread ? "font-semibold text-foreground" : "text-muted-foreground"
            )}
          >
            {conv.preview}
          </p>
          {hasUnread && (
            <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1">
              {conv.unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ─── Suggested company row (compose panel) ────────────────────────────────────

function CompanyRow({
  company,
  onClick,
}: {
  company: SuggestedCompany;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none"
    >
      <AvatarBadge name={company.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {company.name}
        </p>
        <p className="truncate text-xs text-muted-foreground mt-0.5">
          {company.tagline}
        </p>
      </div>
    </button>
  );
}

// ─── Active message view ──────────────────────────────────────────────────────

function WidgetMessageView({
  conv,
  onSend,
}: {
  conv: Conversation;
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conv.messages.length]);

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-background/30">
        {conv.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-8">
            <AvatarBadge name={conv.client} size="lg" online />
            <p className="text-sm font-semibold text-foreground">{conv.client}</p>
            <p className="text-xs text-muted-foreground text-center px-4">
              This is the beginning of your conversation.
            </p>
          </div>
        )}
        {conv.messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border px-3 py-2.5 bg-card">
        <div className="flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1.5">
          <input
            type="text"
            placeholder={`Message ${conv.client}…`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            autoFocus
          />
          <button
            type="button"
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Attach file"
          >
            <Paperclip className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Emoji"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!text.trim()}
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
              text.trim()
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "cursor-not-allowed text-muted-foreground"
            )}
            aria-label="Send"
          >
            <Send className="h-3 w-3" />
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Compose new message view ─────────────────────────────────────────────────

function ComposeView({
  onSelectCompany,
}: {
  onSelectCompany: (company: SuggestedCompany) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = SUGGESTED_COMPANIES.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      {/* "To:" search field */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground shrink-0">To:</span>
        <input
          ref={inputRef}
          type="text"
          placeholder="Type a company name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Suggested label */}
      <p className="px-4 pt-3 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {query ? "Results" : "Suggested"}
      </p>

      {/* Company list */}
      <div className="flex-1 overflow-y-auto divide-y divide-border">
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground text-center">
            No companies found.
          </p>
        ) : (
          filtered.map((company) => (
            <CompanyRow
              key={company.id}
              company={company}
              onClick={() => onSelectCompany(company)}
            />
          ))
        )}
      </div>
    </>
  );
}

// ─── MAIN WIDGET ──────────────────────────────────────────────────────────────

export default function FloatingChatWidget() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { conversations, sendMessage, startConversation } = useChat();

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<PanelView>("list");
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Hide widget when already on the Messages tab of Work page
  const isOnMessagesTab =
    location.pathname.replace(/\/$/, "") === "/work" &&
    searchParams.get("tab")?.toLowerCase() === "messages";

  if (isOnMessagesTab) return null;

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread ?? 0), 0);
  const activeConv = activeConvId
    ? conversations.find((c) => c.id === activeConvId)
    : null;

  const filteredConversations = conversations.filter((c) => {
    if (!search) return true;
    return (
      c.client.toLowerCase().includes(search.toLowerCase()) ||
      c.preview.toLowerCase().includes(search.toLowerCase())
    );
  });

  function handleExpand(convId?: string) {
    const params = new URLSearchParams({ tab: "Messages" });
    if (convId) params.set("convId", convId);
    navigate(`/work?${params.toString()}`);
    setIsOpen(false);
  }

  function handleClose() {
    setIsOpen(false);
    setActiveConvId(null);
    setView("list");
    setSearch("");
  }

  function handleOpenConv(id: string) {
    setActiveConvId(id);
    setView("chat");
    setSearch("");
  }

  function handleBackToList() {
    setActiveConvId(null);
    setView("list");
  }

  function handleOpenCompose() {
    setView("compose");
    setActiveConvId(null);
  }

  /** Called when a company is chosen in the compose panel */
  function handleSelectCompany(company: SuggestedCompany) {
    const convId = startConversation(company.name);
    setActiveConvId(convId);
    setView("chat");
  }

  // ── Panel header ─────────────────────────────────────────────────────────────

  const PanelHeader = () => {
    if (view === "compose") {
      return (
        <div className="flex items-center h-12 px-3 gap-2 border-b border-border bg-card shrink-0">
          <span className="flex-1 text-sm font-bold text-foreground pl-1">
            New message
          </span>
          <button
            type="button"
            onClick={handleBackToList}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Close compose"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (view === "chat" && activeConv) {
      return (
        <div className="flex items-center h-12 px-3 gap-2 border-b border-border bg-card shrink-0">
          <button
            type="button"
            onClick={handleBackToList}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Back to conversations"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <AvatarBadge name={activeConv.client} size="sm" online />

          <span className="flex-1 truncate text-sm font-semibold text-foreground">
            {activeConv.client}
          </span>

          <button
            type="button"
            onClick={() => handleExpand(activeConv.id)}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Open full view"
            title="Open full view"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Collapse"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      );
    }

    // Default: list view header — mirrors the collapsed bar exactly
    return (
      <div className="flex items-center px-4 py-1.5 gap-2 border-b border-border bg-card shrink-0">
        {/* Same avatar + label + badge as the collapsed tab */}
        <AvatarBadge name={conversations[0]?.client ?? "U"} size="sm" online />

        <span className="text-sm font-semibold text-foreground">Messaging</span>

        {totalUnread > 0 && (
          <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1">
            {totalUnread}
          </span>
        )}

        {/* Action icons pushed to the right */}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={handleOpenCompose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="New message"
            title="New message"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleExpand()}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Maximize messages"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Collapse"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  // ── Collapsed tab ─────────────────────────────────────────────────────────────

  if (!isOpen) {
    return (
      <div className="fixed bottom-0 right-6 z-50 w-[320px]">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-t-xl border border-b-0 border-border bg-card px-4 py-1.5",
            "shadow-[0_-2px_12px_rgba(0,0,0,0.08)] transition-all duration-200",
            "hover:bg-muted/40 hover:shadow-[0_-4px_18px_rgba(0,0,0,0.12)]"
          )}
        >
          <AvatarBadge name={conversations[0]?.client ?? "U"} size="sm" online />

          <span className="text-sm font-semibold text-foreground">Messaging</span>

          {totalUnread > 0 && (
            <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1">
              {totalUnread}
            </span>
          )}

          <ChevronUp className="ml-auto h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    );
  }

  // ── Expanded panel ─────────────────────────────────────────────────────────────

  return (
    <div
      className={cn(
        "fixed bottom-0 right-6 z-50 flex flex-col overflow-hidden",
        "w-[320px] rounded-t-xl border border-b-0 border-border bg-card",
        "shadow-[0_-4px_24px_rgba(0,0,0,0.12)]"
      )}
      style={{ height: view === "chat" ? 460 : 480, maxHeight: "calc(100vh - 80px)" }}
    >
      <PanelHeader />

      {view === "compose" && (
        <ComposeView onSelectCompany={handleSelectCompany} />
      )}

      {view === "chat" && activeConv && (
        <WidgetMessageView
          conv={activeConv}
          onSend={(text) => sendMessage(activeConv.id, text)}
        />
      )}

      {view === "list" && (
        <>
          {/* Inbox search */}
          <div className="relative px-3 py-2.5 border-b border-border">
            <Search className="absolute left-6 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search messages"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full bg-muted/70 py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {filteredConversations.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">
                No conversations found.
              </p>
            ) : (
              filteredConversations.map((conv) => (
                <WidgetConvRow
                  key={conv.id}
                  conv={conv}
                  onClick={() => handleOpenConv(conv.id)}
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
