import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuestionnaireRecord } from "./questionnaire.types";
import { getQuestionnaireStatusClasses, getQuestionnaireStatusLabel, formatQuestionnaireCompletedTimestamp } from "./questionnaire.utils";

export function QuestionnaireCard({
  questionnaire,
  onOpen,
}: {
  questionnaire: QuestionnaireRecord;
  onOpen: (id: string) => void;
}) {
  const questionnaireMeta = `${questionnaire.assigneeName} · ${questionnaire.dueLabel} · ${questionnaire.priority} priority · ${questionnaire.sectionCount} ${
    questionnaire.sectionCount === 1 ? "section" : "sections"
  } · ${questionnaire.visibleQuestions} ${
    questionnaire.visibleQuestions === 1 ? "question" : "questions"
  }`;
  const completedDateLabel = formatQuestionnaireCompletedTimestamp(questionnaire);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(questionnaire.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(questionnaire.id);
        }
      }}
      className="cursor-pointer rounded-[1.35rem] border border-border bg-card px-4 py-4 text-left shadow-sm transition-all hover:border-ring/40 hover:shadow-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="space-y-2">
            <h3 className="text-[1.12rem] font-semibold leading-7 text-foreground">
              {questionnaire.referenceTitle}
            </h3>
            <p className="text-base leading-8 text-muted-foreground">
              {questionnaire.listDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">{questionnaireMeta}</p>
            {completedDateLabel ? (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                Completed {completedDateLabel}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start">
          <span
            className={cn(
              "inline-flex h-8 items-center rounded-full border px-3 text-sm font-medium",
              getQuestionnaireStatusClasses(questionnaire.status)
            )}
          >
            {getQuestionnaireStatusLabel(questionnaire.status)}
          </span>
          <Button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(questionnaire.id);
            }}
            className="h-8 rounded-full px-4 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Open
          </Button>
        </div>
      </div>
    </article>
  );
}
