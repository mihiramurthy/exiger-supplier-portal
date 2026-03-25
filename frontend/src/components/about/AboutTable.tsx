import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { ThirdPartyData } from "@/lib/types";
import { CalendarDays, User, Mail, FileText, Globe } from "lucide-react";
import { getInsightScoreShape } from "@/lib/utils/insightScore";

type AboutTableProps = Pick<
  ThirdPartyData,
  | "name"
  | "alternateNames"
  | "corporateRegistrationNumber"
  | "address"
  | "country"
  | "website"
  | "relationshipStatus"
  | "thirdPartyId"
  | "postalCode"
  | "city"
  | "region"
  | "insightScore"
  | "dateUpdated"
  | "requestorFullName"
  | "requestorEmail"
  | "submissionType"
>;

function AboutTable(props: AboutTableProps) {
  const { name, website, insightScore, dateUpdated, requestorFullName, requestorEmail, submissionType } = props;

  const formatAddress = () => {
    const parts = [props.address, props.city, props.region, props.postalCode, props.country];
    return parts.filter(part => part && part.trim() !== "").join(", ");
  };

  const details = [
    { label: "Company Name", value: name },
    { label: "Alternate Name(s)", value: props.alternateNames?.filter(n => n).join(", ") },
    { label: "Registration No.", value: props.corporateRegistrationNumber },
    { label: "Address", value: formatAddress() },
    { label: "Relationship Status", value: props.relationshipStatus },
    { label: "3rd-Party ID", value: String(props.thirdPartyId) },
  ];

  const getFullUrl = (url: string) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `https://${url}`;
  };

  return (
    <Card className="h-full overflow-hidden border-none shadow-md">
      <CardHeader className="px-6 py-4">
        <div className="flex items-center gap-4">
          <div className={`h-16 w-16 shrink-0 ${getInsightScoreShape(insightScore || "Pending")}`} />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Supplier Profile</span>
            <CardTitle className="text-2xl font-bold">{name || "Supplier Details"}</CardTitle>
          
            {website && (
              <a
                href={getFullUrl(website)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <Globe className="h-3.5 w-3.5" />
                {website}
              </a>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid grid-cols-1 divide-y border-b">
          {details.map((item) => (
            <div key={item.label} className="grid grid-cols-[180px_1fr] px-6 py-3 hover:bg-muted/30 transition-colors">
              <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
              <span className="text-sm font-semibold text-foreground">{item.value || "—"}</span>
            </div>
          ))}
        </div>
        <div className="bg-muted/40 px-6 py-4">
          <h4 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Administration Info</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetaBlock icon={<CalendarDays className="h-4 w-4" />} label="Last Updated" value={dateUpdated} />
            <MetaBlock icon={<User className="h-4 w-4" />} label="Requested By" value={requestorFullName} />
            <MetaBlock icon={<Mail className="h-4 w-4" />} label="Profile Owner" value={requestorEmail} />
            <MetaBlock icon={<FileText className="h-4 w-4" />} label="Submission" value={submissionType} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MetaBlock({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 text-muted-foreground/60">{icon}</div>
      <div className="flex flex-col">
        <span className="text-[10px] font-bold uppercase text-muted-foreground/60 leading-tight">{label}</span>
        <span className="text-xs font-medium text-foreground truncate max-w-[150px]">{value || "—"}</span>
      </div>
    </div>
  );
}

export default AboutTable;
