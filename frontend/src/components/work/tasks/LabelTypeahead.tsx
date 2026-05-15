import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

function normalizeLabel(v: string) {
  return v.trim().toLowerCase();
}

export function LabelTypeahead({
  ariaLabel,
  availableLabels,
  selectedLabels,
  value,
  onValueChange,
  onAddLabel,
}: {
  ariaLabel: string;
  availableLabels: string[];
  selectedLabels: string[];
  value: string;
  onValueChange: (v: string) => void;
  onAddLabel: (v?: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedSet = useMemo(() => new Set(selectedLabels.map((l) => l.toLowerCase())), [selectedLabels]);
  const normalized = normalizeLabel(value);
  const suggestions = availableLabels.filter((l) => !selectedSet.has(l.toLowerCase()) && (!normalized || l.toLowerCase().includes(normalized.toLowerCase())));
  const exactMatch = suggestions.find((l) => l.toLowerCase() === normalized.toLowerCase());
  const canCreate = Boolean(normalized) && !selectedSet.has(normalized.toLowerCase());

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const handleAdd = (label?: string) => {
    onAddLabel(label);
    onValueChange("");
    setIsOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <Input
        value={value}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          onValueChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setIsOpen(false);
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            if (exactMatch) {
              handleAdd(exactMatch);
              return;
            }
            if (suggestions[0]) {
              handleAdd(suggestions[0]);
              return;
            }
            if (canCreate) handleAdd(normalized);
          }
        }}
        placeholder="Add a label"
        aria-label={ariaLabel}
        className="h-11 rounded-xl border-border bg-background/90"
      />
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_48px_rgba(2,6,23,0.48)]">
          <div className="max-h-60 overflow-y-auto p-2">
            {suggestions.slice(0, 8).map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => handleAdd(label)}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <span className="truncate">{label}</span>
              </button>
            ))}
            {canCreate && !exactMatch && (
              <button
                type="button"
                onClick={() => handleAdd(normalized)}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-primary transition-colors hover:bg-accent"
              >
                Add &quot;{normalized}&quot;
              </button>
            )}
            {suggestions.length === 0 && (!canCreate || Boolean(exactMatch)) && (
              <div className="px-3 py-2 text-sm text-muted-foreground">No existing labels match.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
