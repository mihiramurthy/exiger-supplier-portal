import { useRef, useEffect } from "react";
import { Circle, MoreVertical, Plus, Send, Smile, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { Conversation } from "./types";
import MessageBubble from "./MessageBubble";

interface ActiveConversationPanelProps {
  conversation: Conversation;
  inputText: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
}

export default function ActiveConversationPanel({
  conversation,
  inputText,
  onInputChange,
  onSend,
}: ActiveConversationPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  //scroll to bottom whenever the active conversation or message count changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.id, conversation.messages.length]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
      inputRef.current?.focus();
    }
  }

  const clientInitials = conversation.client
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-bold">
            {clientInitials}
          </div>
          <div>
            <p className="font-semibold text-sm text-foreground leading-tight">Supplier Portal</p>
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase tracking-wide">
              <Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" />
              Conversation with {conversation.client}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <button
            type="button"
            className="rounded-lg p-1.5 hover:bg-muted transition-colors"
            aria-label="Video call"
          >
            <Video className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-lg p-1.5 hover:bg-muted transition-colors"
            aria-label="More options"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-background/50">
        {conversation.messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
          <button
            type="button"
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-0.5"
            aria-label="Attach"
          >
            <Plus className="h-5 w-5" />
          </button>

          <input
            ref={inputRef}
            type="text"
            placeholder="Type your message..."
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          <button
            type="button"
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-0.5"
            aria-label="Emoji"
          >
            <Smile className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onSend}
            disabled={!inputText.trim()}
            className={cn(
              "ml-1 flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors",
              inputText.trim()
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            <Send className="h-3.5 w-3.5" />
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
}
