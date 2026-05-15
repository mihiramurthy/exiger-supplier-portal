import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { QuestionnaireSection } from "./QuestionnaireSection";
import {
  questionnairePageDefinitions,
  questionnaireTotalQuestionCount,
  emptyQuestionnaireFormState,
  questionnaireServiceOptions,
  questionnaireEngagementModelOptions,
  questionnaireCountryOptions,
  questionnaireAwsDataOptions,
  questionnaireDataCenterOptions,
  questionnaireCriticalityOptions,
  questionnaireMonitoringFrequencyOptions,
  questionnaireIncidentProcessOptions,
  questionnaireCertificationOptions,
} from "./questionnaire.constants";
import { getQuestionnaireFormErrors } from "./questionnaire.utils";
import type { QuestionnaireRecord, QuestionnaireFormState, QuestionnaireFieldKey } from "./questionnaire.types";

export function QuestionnaireDetail({
  questionnaire,
  onBack,
  fullscreen = false,
}: {
  questionnaire: QuestionnaireRecord;
  onBack: () => void;
  fullscreen?: boolean;
}) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [touchedPages, setTouchedPages] = useState<number[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [formState, setFormState] = useState<QuestionnaireFormState>(emptyQuestionnaireFormState);

  useEffect(() => {
    setCurrentPageIndex(0);
    setTouchedPages([]);
    setHasSubmitted(false);
    setFormState(emptyQuestionnaireFormState);
  }, [questionnaire.id]);

  const updateFormField = <FieldKey extends QuestionnaireFieldKey>(
    field: FieldKey,
    value: QuestionnaireFormState[FieldKey]
  ) => {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
    setHasSubmitted(false);
  };

  const toggleSelection = (
    selectedValues: string[],
    nextValue: string,
    field: Extract<
      QuestionnaireFieldKey,
      "operatingCountries" | "awsDataSelections" | "certifications"
    >
  ) => {
    const nextValues = selectedValues.includes(nextValue)
      ? selectedValues.filter((value) => value !== nextValue)
      : [...selectedValues, nextValue];

    updateFormField(field, nextValues);
  };

  const formErrors = useMemo(() => getQuestionnaireFormErrors(formState), [formState]);
  const totalPages = questionnairePageDefinitions.length;
  const currentPage =
    questionnairePageDefinitions[currentPageIndex] ?? questionnairePageDefinitions[0];
  const showCurrentPageErrors = touchedPages.includes(currentPageIndex);
  const progressPercent = ((currentPageIndex + 1) / totalPages) * 100;
  const isLastPage = currentPageIndex === totalPages - 1;

  const markPageTouched = (pageIndex: number) => {
    setTouchedPages((currentPages) =>
      currentPages.includes(pageIndex) ? currentPages : [...currentPages, pageIndex]
    );
  };

  const getInvalidPageIndexes = () =>
    questionnairePageDefinitions.flatMap((page, pageIndex) =>
      page.requiredFields.some((field) => formErrors[field]) ? [pageIndex] : []
    );

  const handleNextPage = () => {
    const pageHasErrors = currentPage.requiredFields.some((field) => formErrors[field]);

    if (pageHasErrors) {
      markPageTouched(currentPageIndex);
      return;
    }

    setCurrentPageIndex((currentIndex) => Math.min(currentIndex + 1, totalPages - 1));
  };

  const handleSubmit = () => {
    const invalidPageIndexes = getInvalidPageIndexes();

    if (invalidPageIndexes.length > 0) {
      setTouchedPages((currentPages) =>
        Array.from(new Set([...currentPages, ...invalidPageIndexes]))
      );
      setCurrentPageIndex(invalidPageIndexes[0] ?? 0);
      return;
    }

    setHasSubmitted(true);
  };

  const fieldClassName = (hasError = false) =>
    cn(
      "h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30",
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""
    );
  const textAreaClassName = (hasError = false) =>
    cn(
      "min-h-[9rem] w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30",
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""
    );

  const renderFieldError = (field: QuestionnaireFieldKey) =>
    showCurrentPageErrors && formErrors[field] ? (
      <p className="text-sm font-medium text-red-600 dark:text-red-300">{formErrors[field]}</p>
    ) : null;

  return (
    <section className={cn("space-y-8", fullscreen ? "w-full" : "")}>
      <div className="space-y-5 border-b border-border pb-6">
        <div className="space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to questionnaires
          </button>

          <div className="space-y-2">
            <h2 className="max-w-5xl text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.85rem]">
              {questionnaire.referenceTitle}
            </h2>
            <p className="max-w-5xl text-[0.98rem] leading-7 text-muted-foreground">
              {questionnaire.description}
            </p>
          </div>
        </div>
      </div>

      <div className={cn("space-y-3", fullscreen ? "max-w-[112rem]" : "")}>
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>
            Page {currentPageIndex + 1} of {totalPages}
          </span>
          <span>{questionnaireTotalQuestionCount} total questions</span>
        </div>
        <div className="h-2 rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div
        className={cn(
          "mx-auto overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:shadow-[0_28px_64px_rgba(2,6,23,0.52)]",
          fullscreen ? "w-full max-w-[112rem]" : "max-w-[860px]"
        )}
      >
        <div className="border-b border-border bg-gradient-to-r from-slate-100 via-slate-50 to-white px-6 py-6 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-[1.55rem] font-semibold tracking-[-0.03em] text-foreground sm:text-[1.65rem]">
                IRQ
              </h3>
              <div className="space-y-1">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                  {currentPage.title}
                </p>
                <p className="max-w-3xl text-sm text-muted-foreground">{currentPage.description}</p>
              </div>
            </div>
            <span className="inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {currentPage.questionCount} questions on this page
            </span>
          </div>
        </div>

        <div className={cn("space-y-10 px-6 py-10", fullscreen ? "lg:px-8 xl:px-10" : "")}>
          {hasSubmitted ? (
            <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-200">
                Submission recorded
              </p>
              <p className="mt-2 text-base leading-7 text-emerald-900/85 dark:text-emerald-100/85">
                This placeholder questionnaire has been submitted locally. You can still review the
                answers on each page before navigating back.
              </p>
            </div>
          ) : null}

          {currentPage.id === "scope" ? (
            <>
              <QuestionnaireSection
                title="What will the supplier primarily provide?"
                description="Choose the main service category for this intake."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.serviceType}
                    onChange={(event) => updateFormField("serviceType", event.target.value)}
                    className={fieldClassName(!!(showCurrentPageErrors && formErrors.serviceType))}
                  >
                    <option value="">Select...</option>
                    {questionnaireServiceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("serviceType")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Which engagement model best fits this work?"
                description="This helps route the review to the right workflow."
                required
              >
                <div className="grid gap-3 lg:grid-cols-3">
                  {questionnaireEngagementModelOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-foreground transition-colors",
                        formState.engagementModel === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.engagementModel ? "border-red-300" : ""
                      )}
                    >
                      <input
                        type="radio"
                        name="engagementModel"
                        checked={formState.engagementModel === option}
                        onChange={() => updateFormField("engagementModel", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("engagementModel")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Business sponsor"
                description="Optional internal owner requesting or sponsoring the supplier."
              >
                <input
                  type="text"
                  value={formState.businessSponsor}
                  onChange={(event) => updateFormField("businessSponsor", event.target.value)}
                  placeholder="e.g. Priya Shah"
                  className={fieldClassName()}
                />
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Primary operating countries"
                description="Optional. Select any countries materially involved in delivery."
              >
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {questionnaireCountryOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                        formState.operatingCountries.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.operatingCountries.includes(option)}
                        onChange={() =>
                          toggleSelection(
                            formState.operatingCountries,
                            option,
                            "operatingCountries"
                          )
                        }
                        className="h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="text-sm font-medium text-foreground">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "data-access" ? (
            <>
              <QuestionnaireSection
                title="What data types could the supplier access?"
                description="At least one selection is required."
                required
              >
                <div className="space-y-3">
                  {questionnaireAwsDataOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-[1.02rem] text-foreground transition-colors",
                        formState.awsDataSelections.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.awsDataSelections
                          ? "border-red-300"
                          : ""
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.awsDataSelections.includes(option)}
                        onChange={() =>
                          toggleSelection(formState.awsDataSelections, option, "awsDataSelections")
                        }
                        className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("awsDataSelections")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Will the supplier require data center or physical site access?"
                description="Optional. Choose the closest match if any physical access is required."
              >
                <div className="space-y-3">
                  {questionnaireDataCenterOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-foreground transition-colors",
                        formState.dataCenterAccess === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="radio"
                        name="dataCenterAccess"
                        checked={formState.dataCenterAccess === option}
                        onChange={() => updateFormField("dataCenterAccess", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title='Does the supplier support a "critical business function"?'
                description="This is required to determine the depth of review."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.criticality}
                    onChange={(event) => updateFormField("criticality", event.target.value)}
                    className={fieldClassName(!!(showCurrentPageErrors && formErrors.criticality))}
                  >
                    <option value="">Select...</option>
                    {questionnaireCriticalityOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("criticality")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Access notes"
                description="Optional context about privileged access, shared environments, or edge cases."
              >
                <textarea
                  value={formState.accessNotes}
                  onChange={(event) => updateFormField("accessNotes", event.target.value)}
                  placeholder="Describe any notable access assumptions or constraints..."
                  className={textAreaClassName()}
                />
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "controls" ? (
            <>
              <QuestionnaireSection
                title="Internal security owner"
                description="Who will own ongoing oversight once the supplier is onboarded?"
                required
              >
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formState.securityOwner}
                    onChange={(event) => updateFormField("securityOwner", event.target.value)}
                    placeholder="e.g. Jordan Lee"
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.securityOwner)
                    )}
                  />
                  {renderFieldError("securityOwner")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Monitoring frequency"
                description="Required. Select how often the supplier should be reviewed."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.monitoringFrequency}
                    onChange={(event) => updateFormField("monitoringFrequency", event.target.value)}
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.monitoringFrequency)
                    )}
                  >
                    <option value="">Select...</option>
                    {questionnaireMonitoringFrequencyOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("monitoringFrequency")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Incident escalation path"
                description="Required. Choose the primary path for security or resilience incidents."
                required
              >
                <div className="grid gap-3 lg:grid-cols-3">
                  {questionnaireIncidentProcessOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-foreground transition-colors",
                        formState.incidentProcess === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.incidentProcess ? "border-red-300" : ""
                      )}
                    >
                      <input
                        type="radio"
                        name="incidentProcess"
                        checked={formState.incidentProcess === option}
                        onChange={() => updateFormField("incidentProcess", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("incidentProcess")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Supplier certifications"
                description="Optional. Choose any certifications currently held by the supplier."
              >
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {questionnaireCertificationOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                        formState.certifications.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.certifications.includes(option)}
                        onChange={() =>
                          toggleSelection(formState.certifications, option, "certifications")
                        }
                        className="h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="text-sm font-medium text-foreground">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "review" ? (
            <>
              <QuestionnaireSection
                title="Estimated annual contract value"
                description="Required. A simple placeholder value is enough for now."
                required
              >
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formState.contractValue}
                    onChange={(event) => updateFormField("contractValue", event.target.value)}
                    placeholder="e.g. $250,000"
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.contractValue)
                    )}
                  />
                  {renderFieldError("contractValue")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Planned start date"
                description="Optional. Capture the expected start date if it is already known."
              >
                <Input
                  type="date"
                  value={formState.plannedStartDate}
                  onChange={(event) => updateFormField("plannedStartDate", event.target.value)}
                  className={fieldClassName()}
                />
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Onboarding summary"
                description="Required. Summarize why this supplier is needed and what happens next."
                required
              >
                <div className="space-y-3">
                  <textarea
                    value={formState.onboardingSummary}
                    onChange={(event) => updateFormField("onboardingSummary", event.target.value)}
                    placeholder="Summarize the scope, risk posture, and next approvals..."
                    className={textAreaClassName(
                      !!(showCurrentPageErrors && formErrors.onboardingSummary)
                    )}
                  />
                  {renderFieldError("onboardingSummary")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Additional notes"
                description="Optional final notes for reviewers."
              >
                <textarea
                  value={formState.additionalNotes}
                  onChange={(event) => updateFormField("additionalNotes", event.target.value)}
                  placeholder="Anything else the next reviewer should know?"
                  className={textAreaClassName()}
                />
              </QuestionnaireSection>

              <section className="rounded-[1.5rem] border border-border bg-muted/40 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Review snapshot
                </p>
                <dl className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Service type
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.serviceType || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Criticality
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.criticality || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Security owner
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.securityOwner || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Contract value
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.contractValue || "Not answered"}
                    </dd>
                  </div>
                </dl>
              </section>
            </>
          ) : null}
        </div>
      </div>

      <div className="space-y-4 border-t border-border bg-background px-2 pt-4">
        {showCurrentPageErrors && currentPage.requiredFields.some((field) => formErrors[field]) ? (
          <p className="text-sm text-red-600 dark:text-red-300">
            Complete the required questions on this page before continuing.
          </p>
        ) : hasSubmitted ? (
          <p className="text-sm text-muted-foreground">
            All required questions are complete and the questionnaire has been submitted.
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          {currentPageIndex === 0 ? (
            <Button variant="outline" onClick={onBack} className="rounded-md px-5">
              Back to questionnaires
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setCurrentPageIndex((currentIndex) => Math.max(currentIndex - 1, 0))}
              className="rounded-md px-5"
            >
              Previous
            </Button>
          )}

          {isLastPage ? (
            <Button onClick={handleSubmit} className="rounded-full px-6">
              {hasSubmitted ? "Submitted" : "Submit"}
            </Button>
          ) : (
            <Button onClick={handleNextPage} className="rounded-full px-6">
              Next
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
