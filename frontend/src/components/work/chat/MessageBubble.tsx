import { cn } from "@/lib/utils";
import { ChatMessage } from "./types";

interface MessageBubbleProps {
  msg: ChatMessage;
}

export default function MessageBubble({ msg }: MessageBubbleProps) {
  const isSent = msg.side === "sent";

  return (
    <div className={cn("flex w-full flex-col gap-1", isSent ? "items-end" : "items-start")}>
      {!isSent && msg.sender && (
        <div className="flex items-center gap-2 pl-11">
          <span className="text-xs font-semibold text-primary uppercase tracking-wide">
            {msg.sender.name}
          </span>
          <span className="text-xs text-muted-foreground">•</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wide">
            {msg.sender.role}
          </span>
        </div>
      )}

      <div className={cn("flex max-w-[72%] items-end gap-2.5", isSent && "flex-row-reverse")}>
        {!isSent && msg.sender && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground text-xs font-semibold self-end">
            {msg.sender.initials}
          </div>
        )}
        <div
          className={cn(
            "min-w-0 flex-1 break-words rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
            isSent
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-card text-card-foreground border border-border rounded-bl-sm"
          )}
        >
          {msg.text}
        </div>
      </div>

      <span className={cn("text-[11px] text-muted-foreground", !isSent && "pl-11")}>
        {msg.time}
      </span>
    </div>
  );
}
