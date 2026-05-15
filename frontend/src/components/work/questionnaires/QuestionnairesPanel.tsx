import { useState, useMemo } from "react";
import { QuestionnaireCard } from "./QuestionnaireCard";
import { QuestionnaireBoardFilterBar } from "./QuestionnaireBoardFilterBar";
import { defaultQuestionnaireBoardFilters, questionnairePageSize } from "./questionnaire.constants";
import type { QuestionnaireRecord, QuestionnaireBoardFilters } from "./questionnaire.types";

export function QuestionnairesPanel({
  questionnaires,
  onSelectQuestionnaire,
}: {
  questionnaires: QuestionnaireRecord[];
  onSelectQuestionnaire: (questionnaire: QuestionnaireRecord) => void;
}) {
  const [filters, setFilters] = useState<QuestionnaireBoardFilters>(defaultQuestionnaireBoardFilters);
  const [currentPage, setCurrentPage] = useState(0);

  const filteredQuestionnaires = useMemo(() => {
    return questionnaires.filter((questionnaire) => {
      if (filters.owner !== "all") {
        if (filters.owner === "mine" && questionnaire.owner !== "mine") {
          return false;
        }
        if (filters.owner === "group" && questionnaire.owner !== "group") {
          return false;
        }
      }

      if (filters.assigneeName !== "ALL" && questionnaire.assigneeName !== filters.assigneeName) {
        return false;
      }

      if (filters.groupId !== "ALL" && questionnaire.group !== filters.groupId) {
        return false;
      }

      if (filters.status !== "ALL" && questionnaire.status !== filters.status) {
        return false;
      }

      if (filters.priority !== "ALL" && questionnaire.priority !== filters.priority) {
        return false;
      }

      return true;
    });
  }, [questionnaires, filters]);

  const paginatedQuestionnaires = useMemo(() => {
    const startIndex = currentPage * questionnairePageSize;
    return filteredQuestionnaires.slice(startIndex, startIndex + questionnairePageSize);
  }, [filteredQuestionnaires, currentPage]);

  const totalPages = Math.ceil(filteredQuestionnaires.length / questionnairePageSize);

  const handleFiltersChange = (newFilters: QuestionnaireBoardFilters) => {
    setFilters(newFilters);
    setCurrentPage(0);
  };

  const hasNoResults = filteredQuestionnaires.length === 0;
  const hasResults = paginatedQuestionnaires.length > 0;

  return (
    <section className="space-y-6">
      <QuestionnaireBoardFilterBar
        questionnaires={questionnaires}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {hasNoResults ? (
        <div className="rounded-2xl border border-border bg-card/50 p-8 text-center sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            No questionnaires
          </p>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            {questionnaires.length > 0
              ? "Try adjusting your filters to find what you're looking for."
              : "Questionnaires will appear here once linked to tasks."}
          </p>
        </div>
      ) : (
        <>
          {hasResults && (
            <div className="space-y-3">
              {paginatedQuestionnaires.map((questionnaire) => (
                <QuestionnaireCard
                  key={questionnaire.id}
                  questionnaire={questionnaire}
                  onOpen={() => onSelectQuestionnaire(questionnaire)}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Page {currentPage + 1} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors disabled:opacity-50 hover:enabled:bg-muted/50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors disabled:opacity-50 hover:enabled:bg-muted/50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {hasResults && (
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Showing {paginatedQuestionnaires.length} of {filteredQuestionnaires.length} questionnaires
        </p>
      )}
    </section>
  );
}
