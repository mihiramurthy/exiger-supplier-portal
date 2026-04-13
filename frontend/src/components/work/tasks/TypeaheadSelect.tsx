import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type TypeaheadOption = { value: string; label: string; searchText?: string };

export function TypeaheadSelect({
  ariaLabel,
  onChange,
  options,
  searchPlaceholder = "Search...",
  emptyMessage = "No matches found.",
  triggerVariant = "field",
  value,
}: {
  ariaLabel: string;
  onChange: (value: string) => void;
  options: TypeaheadOption[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  triggerVariant?: "field" | "inline";
  value: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((o) => o.value === value);
  const nq = query.trim().toLowerCase();
  const filtered = nq.length === 0 ? options : options.filter((o) => [o.label, o.value, o.searchText].filter(Boolean).join(" ").toLowerCase().includes(nq));

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return;
    }
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const triggerCls =
    triggerVariant === "inline"
      ? "flex w-full items-center gap-1 rounded-lg px-0 py-0 text-left text-base font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      : "flex h-11 w-full items-center justify-between rounded-xl border border-border bg-background/90 px-3 text-sm font-semibold text-foreground shadow-sm transition-[border-color,box-shadow] hover:border-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-background/60";

  const handleSelect = (v: string) => {
    onChange(v);
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((o) => !o)}
        className={triggerCls}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", isOpen ? "rotate-180" : "rotate-0")} />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full z-30 mt-2 w-full overflow-hidden rounded-[1rem] border border-border bg-card shadow-[0_18px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_48px_rgba(2,6,23,0.48)]">
          <div className="border-b border-border p-3">
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  setIsOpen(false);
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  const next = filtered.find((o) => o.label.toLowerCase() === nq) ?? filtered[0];
                  if (next) handleSelect(next.value);
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={ariaLabel}
              className="h-10 rounded-lg border-border bg-background/90"
            />
          </div>
          <div role="listbox" className="max-h-60 overflow-y-auto p-2">
            {filtered.length > 0 ? (
              filtered.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => handleSelect(o.value)}
                  className={cn(
                    "flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                    o.value === value ? "bg-accent/70 text-foreground" : "text-foreground"
                  )}
                >
                  <span className="truncate">{o.label}</span>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground">{emptyMessage}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
