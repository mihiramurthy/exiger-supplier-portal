export function LabelBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
      {label}
    </span>
  );
}
