import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThirdPartyData } from "@/lib/types";
import OverviewTab from "@/components/manage/OverviewTab";
import DocumentsTab from "@/components/manage/DocumentsTab"
import { Building2 } from "lucide-react";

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
        <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9fa] text-foreground">
            {/* Supplier Header */}
            <div className="px-8 pt-6 pb-0 bg-background border-b">

                {/* Title Row */}
                <div className="flex items-center mb-4">
                    <div className="w-6 h-6 bg-muted rounded flex items-center justify-center mr-3">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <h1 className="text-xl font-semibold mr-4">{data.name}</h1>
                    <div className="flex space-x-2">
                        <Badge variant="secondary" className="font-normal text-muted-foreground">Manufacturer</Badge>
                        <Badge variant="outline" className="font-normal text-orange-600 border-orange-200 bg-orange-50">
                            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-1.5"></span> {data.relationshipStatus}
                        </Badge>
                    </div>
                </div>

                {/* Meta Information Row */}
                <div className="flex space-x-12 text-xs text-muted-foreground mb-6">
                    <div>
                        <p className="mb-1 uppercase tracking-wider text-[10px]">Supplier ID</p>
                        <p className="font-medium text-foreground">{data.exigerId}</p>
                    </div>
                    <div>
                        <p className="mb-1 uppercase tracking-wider text-[10px]">Stage In</p>
                        <p className="font-medium text-foreground">Sourcing</p>
                    </div>
                    <div>
                        <p className="mb-1 uppercase tracking-wider text-[10px]">Lifecycle</p>
                        <p className="font-medium text-foreground">{data.relationshipStatus}</p>
                    </div>
                    <div>
                        <p className="mb-1 uppercase tracking-wider text-[10px]">Date Added</p>
                        <p className="font-medium text-foreground">{data.dateUpdated}</p>
                    </div>
                    <div>
                        <p className="mb-1 uppercase tracking-wider text-[10px]">Last Modified</p>
                        <p className="font-medium text-foreground">Mar 24, 2024, 02:34 PM</p>
                    </div>
                </div>

                {/* Tab Navigation */}
                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="bg-transparent border-b w-full justify-start rounded-none h-auto p-0 space-x-8">
                        <TabsTrigger
                            value="overview"
                            className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent"
                        >
                            Overview
                        </TabsTrigger>
                        <TabsTrigger value="products" className="rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Products</TabsTrigger>
                        <TabsTrigger value="hierarchy" className="rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Corporate Hierarchy</TabsTrigger>
                        <TabsTrigger value="documents" className="rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Documents</TabsTrigger>
                        <TabsTrigger value="admin" className="rounded-none px-0 pb-3 data-[state=active]:shadow-none bg-transparent">Audit</TabsTrigger>
                    </TabsList>

                    {/* Tab Contents */}
                    <TabsContent value="overview" className="mt-0 outline-none">
                        <OverviewTab data={data} />
                    </TabsContent>
                    <TabsContent value="products" className="p-8 flex justify-center mt-0 outline-none text-muted-foreground">Products</TabsContent>
                    <TabsContent value="hierarchy" className="p-8 flex justify-center mt-0 outline-none text-muted-foreground">Corporate Hierarchy</TabsContent>
                    <TabsContent value="documents" className="p-8 flex justify-center mt-0 outline-none text-muted-foreground">
                        <DocumentsTab></DocumentsTab>
                    </TabsContent>
                    <TabsContent value="admin" className="p-8 flex justify-center mt-0 outline-none text-muted-foreground">Audit</TabsContent>
                </Tabs>

            </div>
        </div>
    );
}