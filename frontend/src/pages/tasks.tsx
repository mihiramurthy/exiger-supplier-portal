import { useCompany } from "@/components/context/CompanyContext";
import { makePossessive } from "@/components/dashboard/TasksCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TasksPage() {
  const { selectedCompanyId, relationships } = useCompany();

  const activeRelationship = relationships.find(
    (rel) => rel.clientId === selectedCompanyId
  );

  const rawClientName = activeRelationship?.clientName || "Unknown Client";

  const companyName =
    selectedCompanyId === "DEFAULT"
      ? "All Customers'"
      : makePossessive(rawClientName);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-semibold">{companyName} Task Overview</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="h-full w-full !p-0">
        <iframe
          className="h-full min-h-[40rem] w-full"
          src="https://decisions-staging.oneexiger.com/Primary/?PageId=01KAY466CVV67PG16BBFRYHJDA&CaseId.Value=01KC294Y6NWRBD8VK1MH3EZXY0&InstanceName=Primary"
        />
      </CardContent>
    </Card>
  );
}