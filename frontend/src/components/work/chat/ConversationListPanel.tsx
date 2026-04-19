import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Conversation } from "./types";
import ConversationRow from "./ConversationRow";

interface ConversationListPanelProps {
  conversations: Conversation[];
  activeId: string;
  filter: "all" | "unread";
  search: string;
  onSelectConversation: (id: string) => void;
  onFilterChange: (filter: "all" | "unread") => void;
  onSearchChange: (value: string) => void;
}

export default function ConversationListPanel({
  conversations,
  activeId,
  filter,
  search,
  onSelectConversation,
  onFilterChange,
  onSearchChange,
}: ConversationListPanelProps) {
  const filtered = conversations.filter((c) => {
    const matchesSearch =
      search === "" ||
      c.client.toLowerCase().includes(search.toLowerCase()) ||
      c.preview.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || (c.unread ?? 0) > 0;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex w-72 shrink-0 flex-col border-r border-border">
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-base font-semibold text-foreground">Messages</h2>
        </div>

        <div className="relative mb-2.5">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg bg-muted py-1.5 pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFilterChange(f)}
              className={cn(
                "rounded-full px-4 py-1 text-sm font-medium capitalize transition-colors",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "all" ? "All" : "Unread"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No conversations found.</p>
        ) : (
          filtered.map((conv) => (
            <ConversationRow
              key={conv.id}
              conv={conv}
              isActive={conv.id === activeId}
              onClick={() => onSelectConversation(conv.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
