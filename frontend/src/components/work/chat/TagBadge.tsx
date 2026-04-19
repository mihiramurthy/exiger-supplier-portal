import { cn } from "@/lib/utils";

interface TagBadgeProps {
  tag: string;
  variant?: "active" | "logistics" | "default";
}

export default function TagBadge({ tag, variant }: TagBadgeProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
        variant === "active" &&
          "bg-primary/15 text-primary dark:bg-primary/25 dark:text-primary-foreground",
        (variant === "logistics" || !variant || variant === "default") &&
          "bg-muted text-muted-foreground"
      )}
    >
      {tag}
    </span>
  );
}
