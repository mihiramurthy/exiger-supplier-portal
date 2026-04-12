import { cn } from "@/lib/utils";
import { Conversation } from "./types";
import TagBadge from "./TagBadge";

interface ConversationRowProps {
  conv: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export default function ConversationRow({ conv, isActive, onClick }: ConversationRowProps) {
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
      className={cn(
        "w-full text-left px-4 py-4 transition-colors border-b border-border last:border-b-0",
        isActive ? "bg-accent/60" : "hover:bg-muted/60"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            {initials}
          </div>
          <span className="font-semibold text-sm text-foreground leading-tight">
            {conv.client}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
          {conv.time}
        </span>
      </div>
      <p className="text-sm text-muted-foreground pl-10 truncate mb-2">{conv.preview}</p>
      {conv.tag && (
        <div className="pl-10">
          <TagBadge tag={conv.tag} variant={conv.tagVariant} />
        </div>
      )}
    </button>
  );
}
