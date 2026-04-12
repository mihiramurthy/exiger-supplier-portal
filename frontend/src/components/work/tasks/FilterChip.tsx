import { X } from "lucide-react";

export function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button type="button" onClick={onClear} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
      <span>{label}</span>
      <X className="h-3.5 w-3.5 text-muted-foreground" />
    </button>
  );
}
