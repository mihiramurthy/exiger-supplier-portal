import type { QuestionnaireTemplate, QuestionnairePageDefinition, QuestionnaireFormState } from "./questionnaire.types";

const questionnaireIntro =
  "The Third Party Risk Management Inherent Risk Questionnaire (IRQ) is a mechanism aimed to identify and evaluate the risks associated with AWS leveraging a supplier for the procurement of goods, services and software. The IRQ focuses on the unique aspects of the AWS-supplier relationship, including access to sensitive data, internal and external impact of supplier failure, supplier replaceability, and ongoing monitoring expectations.";

export const questionnaireTemplates: QuestionnaireTemplate[] = [
  {
    title: "Inherent Risk Questionnaire (IRQ)",
    listDescription: questionnaireIntro,
    visibleQuestions: 14,
  },
  {
    title: "Supplier Due Diligence Questionnaire",
    listDescription: "Initial due diligence review for supplier onboarding and risk intake.",
    visibleQuestions: 4,
  },
  {
    title: "Privacy Impact Questionnaire",
    listDescription:
      "Privacy review to confirm the categories of personal and regulated data the vendor may access.",
    visibleQuestions: 11,
  },
  {
    title: "Security Controls Questionnaire",
    listDescription: "Security controls validation for hosted integrations and operational access.",
    visibleQuestions: 16,
  },
  {
    title: "Operational Resilience Questionnaire",
    listDescription:
      "Resilience review covering continuity planning and critical dependency management.",
    visibleQuestions: 9,
  },
  {
    title: "Ethics & Compliance Questionnaire",
    listDescription: "Ethics and compliance attestation for supplier code-of-conduct alignment.",
    visibleQuestions: 7,
    sectionCount: 2,
  },
];

export const questionnaireServiceOptions = [
  "Software development services",
  "Manufacturing components",
  "Professional consulting services",
  "Managed operations support",
];

export const questionnaireAwsDataOptions = [
  "Business data (e.g. business plans, financial information, suppliers)",
  "Customer data (e.g. account information, content)",
  "Employee personally identified information (PII) (e.g. SSN, bank account, home address)",
  "Intellectual property (e.g. K2 cards, server designs, data center designs)",
  "None of the above",
];

export const questionnaireDataCenterOptions = [
  "Yes, to the red zone",
  "Yes, to the yellow zone (i.e. inside the data center, but not to the red zone)",
  "Yes, to the green zone (i.e. outside the building, but inside the access-controlled area between the outer perimeter fence line and the building)",
  "No",
];

export const questionnaireCriticalityOptions = [
  "Yes, the supplier supports a critical business function",
  "No, this supplier does not support a critical business function",
];

export const questionnaireEngagementModelOptions = [
  "New supplier onboarding",
  "Existing supplier expansion",
  "Renewal or commercial amendment",
];

export const questionnaireCountryOptions = [
  "United States",
  "United Kingdom",
  "Germany",
  "India",
  "Singapore",
  "Brazil",
];

export const questionnaireMonitoringFrequencyOptions = [
  "Monthly control review",
  "Quarterly supplier checkpoint",
  "Biannual assurance review",
  "Annual review only",
];

export const questionnaireCertificationOptions = [
  "ISO 27001",
  "SOC 2 Type II",
  "PCI DSS",
  "HIPAA",
  "None currently held",
];

export const questionnaireIncidentProcessOptions = [
  "Immediate escalation to Supplier Risk",
  "Security mailbox review within 24 hours",
  "Business owner triage first",
];

export const emptyQuestionnaireFormState: QuestionnaireFormState = {
  serviceType: "",
  engagementModel: "",
  businessSponsor: "",
  operatingCountries: [],
  awsDataSelections: [],
  dataCenterAccess: "",
  criticality: "",
  accessNotes: "",
  securityOwner: "",
  monitoringFrequency: "",
  certifications: [],
  incidentProcess: "",
  contractValue: "",
  plannedStartDate: "",
  onboardingSummary: "",
  additionalNotes: "",
};

export const questionnairePageDefinitions: QuestionnairePageDefinition[] = [
  {
    id: "scope",
    title: "Supplier scope",
    description: "Capture the commercial context and primary business sponsor.",
    questionCount: 4,
    requiredFields: ["serviceType", "engagementModel"],
  },
  {
    id: "data-access",
    title: "Data and access",
    description: "Understand the data profile and physical or logical access needed.",
    questionCount: 4,
    requiredFields: ["awsDataSelections", "criticality"],
  },
  {
    id: "controls",
    title: "Operational controls",
    description: "Document ownership, monitoring cadence, and incident handling.",
    questionCount: 4,
    requiredFields: ["securityOwner", "monitoringFrequency", "incidentProcess"],
  },
  {
    id: "review",
    title: "Commercial review",
    description: "Summarize the intake and confirm the submission is ready.",
    questionCount: 4,
    requiredFields: ["contractValue", "onboardingSummary"],
  },
];

export const questionnaireTotalQuestionCount = questionnairePageDefinitions.reduce(
  (totalQuestions, page) => totalQuestions + page.questionCount,
  0
);

export const questionnairePageSize = 50;

export const defaultQuestionnaireBoardFilters = {
  owner: "all" as const,
  groupId: "ALL",
  organizationId: "DEFAULT",
  assigneeName: "ALL",
  status: "ALL" as const,
  priority: "ALL" as const,
};
