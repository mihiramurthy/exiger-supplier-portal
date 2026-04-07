import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronUp,
  Maximize2,
  MessageSquare,
  Paperclip,
  Send,
  Smile,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "@/contexts/ChatContext";
import { Conversation } from "@/components/work/chat/types";
import MessageBubble from "@/components/work/chat/MessageBubble";

//compact conversation row

function WidgetConvRow({
  conv,
  onClick,
}: {
  conv: Conversation;
  onClick: () => void;
}) {
  const initials = conv.client
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-muted/40 last:border-b-0"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-semibold text-sm text-foreground">
            {conv.client}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground">{conv.time}</span>
        </div>
        <p className="truncate text-sm text-muted-foreground">{conv.preview}</p>
      </div>
      {(conv.unread ?? 0) > 0 && (
        <div className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1">
          {conv.unread}
        </div>
      )}
    </button>
  );
}

//message view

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
      <div className="max-h-[320px] flex-1 overflow-y-auto bg-background/50 px-4 py-3 space-y-4">
        {conv.messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border px-3 py-2.5">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
          <input
            type="text"
            placeholder={`Reply to ${conv.client}...`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Attach file"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Emoji"
          >
            <Smile className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!text.trim()}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
              text.trim()
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "cursor-not-allowed bg-muted text-muted-foreground"
            )}
            aria-label="Send"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}


export default function FloatingChatWidget() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { conversations, sendMessage } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);

  //hide the widget if we are already on the Messages tab in the Work page
  const isOnMessagesTab = 
    location.pathname.replace(/\/$/, "") === "/work" && 
    searchParams.get("tab")?.toLowerCase() === "messages";

  const visibilityClasses = cn(
    "transition-all duration-500 ease-in-out",
    isOnMessagesTab ? "opacity-0 pointer-events-none translate-y-4" : "opacity-100 pointer-events-auto translate-y-0"
  );

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread ?? 0), 0);
  const activeConv = activeConvId
    ? conversations.find((c) => c.id === activeConvId)
    : null;

  function handleExpand(convId?: string) {
    const params = new URLSearchParams({ tab: "Messages" });
    if (convId) params.set("convId", convId);
    navigate(`/work?${params.toString()}`);
    setIsOpen(false);
  }

  function handleClose() {
    setIsOpen(false);
    setActiveConvId(null);
  }

  //collapsed bar
  if (!isOpen) {
    return (
      <div className={cn("fixed bottom-6 right-6 z-50", visibilityClasses)}>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg transition-all duration-200 hover:bg-muted/50"
        >
          <MessageSquare className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Messages</span>
          {totalUnread > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {totalUnread}
            </span>
          )}
          <ChevronUp className="ml-1 h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    );
  }

  //expanded panel
  return (
    <div className={cn("fixed bottom-6 right-6 z-50 flex w-[360px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl", visibilityClasses)}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        {activeConv ? (
          <>
            <button
              type="button"
              onClick={() => setActiveConvId(null)}
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="flex-1 truncate font-semibold text-sm text-foreground">
              {activeConv.client}
            </span>
            <button
              type="button"
              onClick={() => handleExpand(activeConv.id)}
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Open this conversation in full view"
              title="Open full view"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => handleExpand()}
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Open full messages view"
              title="Open full view"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <MessageSquare className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">Messages</span>
            {totalUnread > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {totalUnread}
              </span>
            )}
            <div className="flex-1" />
          </>
        )}

        <button
          type="button"
          onClick={handleClose}
          className="ml-auto rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"
          aria-label="Close messages"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {activeConv ? (
        <WidgetMessageView
          conv={activeConv}
          onSend={(text) => sendMessage(activeConv.id, text)}
        />
      ) : (
        <div className="max-h-[420px] overflow-y-auto">
          {conversations.map((conv) => (
            <WidgetConvRow
              key={conv.id}
              conv={conv}
              onClick={() => setActiveConvId(conv.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
