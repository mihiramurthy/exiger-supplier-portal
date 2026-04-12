import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThirdPartyData } from "@/lib/types";
import { Building2 } from "lucide-react";
import OverviewTab from "@/components/manage/OverviewTab";
import DocumentsTab from "@/components/manage/DocumentsTab"
import CorporateHierarchyTab from "@/components/manage/CorporateHierarchy";
import AuditTab from "@/components/manage/Audit";

// Mock data
const myCompanyData: ThirdPartyData = {
    email: "contact@mycompany.com",
    employer: "My Company Inc",
    id: 1042852,
    name: "My Company Inc", // User's own company
    insightScore: "Low",
    ddiqScore: "Medium",
    insightScoreValue: 4.9,
    website: "https://mycompany.com",
    exigerId: "COMP-001",
    thirdPartyId: 1042852,
    thirdPartyType: "Supplier",
    clientAccountId: 5050,
    relationshipStatus: "Approved",
    alternateNames: ["MyCo"],
    corporateRegistrationNumber: "A1234567",
    address: "123 Main St",
    city: "San Francisco",
    region: "CA",
    postalCode: "94105",
    country: "United States",
    dateUpdated: "Mar 24, 2024",
    requestorFullName: "System Admin",
    requestorEmail: "admin@mycompany.com",
    submissionType: "Internal",
};

export default function ManagePage() {
    const data = myCompanyData;

    return (
        <div className="flex-1 flex flex-col min-h-screen h-full bg-background text-foreground w-full">
            {/* Supplier Header */}
            <Tabs defaultValue="overview" className="w-full flex flex-col flex-1 h-full">
                <div className="px-8 pt-8 pb-0 bg-background border-b shrink-0">

                    {/* Title Row */}
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mr-4">
                            <Building2 className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <h1 className="text-3xl font-bold mr-5">{data.name}</h1>
                        <div className="flex space-x-2 mt-1">
                            <Badge variant="secondary" className="font-semibold text-muted-foreground-600 border-text-200 bg-text-50">{data.thirdPartyType}</Badge>
                            <Badge variant="outline" className="font-semibold text-green-600 border-green-200 bg-green-50">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span> {data.relationshipStatus}
                            </Badge>
                        </div>
                    </div>

                    {/* Meta Information Row */}
                    <div className="flex space-x-25 text-lg text-muted-foreground mb-6">
                        <div>
                            <p className="mb-1 uppercase tracking-wider text-[12px]">Supplier ID</p>
                            <p className="font-medium text-foreground">{data.id}</p>
                        </div>
                        <div>
                            <p className="mb-1 uppercase tracking-wider text-[12px]">Exiger ID</p>
                            <p className="font-medium text-foreground">{data.exigerId}</p>
                        </div>
                        <div>
                            <p className="mb-1 uppercase tracking-wider text-[12px]">Country</p>
                            <p className="font-medium text-foreground">{data.country}</p>
                        </div>
                        <div>
                            <p className="mb-1 uppercase tracking-wider text-[12px]">Date Added</p>
                            <p className="font-medium text-foreground">{data.dateUpdated}</p>
                        </div>
                        <div>
                            <p className="mb-1 uppercase tracking-wider text-[12px]">Last Modified</p>
                            <p className="font-medium text-foreground">Mar 24, 2024, 02:34 PM</p>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="bg-transparent border-b w-full justify-start rounded-none h-auto p-0 space-x-8">
                            <TabsTrigger
                                value="overview"
                                className="text-lg data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent"
                            >
                                Overview
                            </TabsTrigger>
                            <TabsTrigger value="hierarchy" className="text-lg data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Corporate Hierarchy</TabsTrigger>
                            <TabsTrigger value="documents" className="text-lg data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Documents</TabsTrigger>
                            <TabsTrigger value="admin" className="text-lg data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Audit</TabsTrigger>
                        </TabsList>

                        {/* Tab Contents */}
                        <div className="flex-1 h-full bg-background">
                            <TabsContent value="overview" className="mt-0 outline-none">
                                <OverviewTab data={data} />
                            </TabsContent>
                            <TabsContent value="hierarchy" className="p-8 flex justify-center mt-0 outline-none">
                                <CorporateHierarchyTab></CorporateHierarchyTab>
                            </TabsContent>
                            <TabsContent value="documents" className="mt-0 outline-none">
                                <DocumentsTab></DocumentsTab>
                            </TabsContent>
                            <TabsContent value="admin" className="p-8 flex justify-center mt-0 outline-none">
                                <AuditTab></AuditTab>
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </Tabs>
        </div>
    );
}