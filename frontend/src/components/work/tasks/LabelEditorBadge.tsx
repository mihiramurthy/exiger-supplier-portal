import { X } from "lucide-react";

export function LabelEditorBadge({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
      {label}
      <button type="button" onClick={onRemove} className="rounded-full p-0.5 transition-colors hover:bg-sky-100 dark:hover:bg-sky-500/20" aria-label={`Remove ${label}`}>
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
