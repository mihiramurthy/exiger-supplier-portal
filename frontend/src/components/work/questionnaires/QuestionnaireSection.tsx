import { cn } from "@/lib/utils";

export function QuestionnaireSection({
  title,
  children,
  description,
  required = false,
}: {
  title: string;
  children: React.ReactNode;
  description?: string;
  required?: boolean;
}) {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[1.05rem] font-semibold leading-7 text-foreground">{title}</h3>
          <span
            className={cn(
              "inline-flex rounded-full px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em]",
              required
                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200"
                : "bg-muted text-muted-foreground"
            )}
          >
            {required ? "Required" : "Optional"}
          </span>
        </div>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
