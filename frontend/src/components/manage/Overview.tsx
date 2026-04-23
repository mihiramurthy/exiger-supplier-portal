import { ThirdPartyData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, ExternalLink } from "lucide-react";

interface OverviewTabProps {
    data: ThirdPartyData;
}

export default function OverviewTab({ data }: OverviewTabProps) {
    const formatLocation = () => {
        const parts = [data.city, data.country];
        return parts.filter(Boolean).join(", ");
    };

    const getFullUrl = (url: string) => {
        if (!url) return "";
        return url.startsWith("http") ? url : `https://${url}`;
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-12 gap-6">

                {/* ROW 1 */}
                {/* Risk Summary */}
                <Card className="col-span-12 md:col-span-4 shadow-sm flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold">Risk Summary</CardTitle>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></Button>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center space-y-3 pb-8 pt-4">
                        <p className="text-sm text-muted-foreground">Not yet assessed</p>
                        <Button>Run Assessment</Button>
                    </CardContent>
                </Card>

                {/* Supplier Information */}
                <Card className="col-span-12 md:col-span-4 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold">Supplier Information</CardTitle>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></Button>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-y-3 text-sm">
                            <div className="text-muted-foreground text-xs">Legal Name</div>
                            <div className="text-right font-medium">{data.name}</div>

                            <div className="text-muted-foreground text-xs">Aliases</div>
                            <div className="text-right text-muted-foreground">{data.alternateNames?.join(", ") || "-"}</div>

                            <div className="text-muted-foreground text-xs">Industry</div>
                            <div className="text-right font-medium">Manufacturing</div>

                            <div className="text-muted-foreground text-xs">Headquarters</div>
                            <div className="text-right font-medium">{formatLocation()}</div>

                            <div className="text-muted-foreground text-xs">Website</div>
                            <div className="text-right">
                                {data.website ? (
                                    <a href={getFullUrl(data.website)} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center justify-end gap-1">
                                        {data.website.replace(/^https?:\/\//, '')} <ExternalLink className="h-3 w-3" />
                                    </a>
                                ) : "-"}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card className="col-span-12 md:col-span-4 shadow-sm flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center pb-8">
                        <p className="text-sm text-muted-foreground">Activity coming soon</p>
                    </CardContent>
                </Card>

                {/* ROW 2 */}
                {/* Supplier Relationship */}
                <Card className="col-span-12 md:col-span-6 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold">Supplier Relationship</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
                            <div>
                                <div className="text-muted-foreground text-xs mb-1">Tier</div>
                                <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded border">Tier 1</span>
                            </div>
                            <div>
                                <div className="text-muted-foreground text-xs mb-1">Status</div>
                                <div className="flex items-center text-sm font-medium">
                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></span> In Good Standing
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6 pt-4 border-t">
                            <div>
                                <div className="text-muted-foreground text-xs mb-1">Total Spend</div>
                                <div className="text-2xl font-bold">$450.0M</div>
                            </div>
                            <div>
                                <div className="text-muted-foreground text-xs mb-1">Partnership Start</div>
                                <div className="text-lg font-semibold">2018-03-15</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Key Personnel & Contacts */}
                <Card className="col-span-12 md:col-span-6 shadow-sm">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-sm font-semibold">Key Personnel & Contacts</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Contact 1 */}
                        <div className="flex items-center justify-between text-sm pb-3 border-b">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-xs">TP</div>
                                <div>
                                    <div className="font-medium">Theodore Pan</div>
                                    <div className="text-xs text-muted-foreground">Primary Contact</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-muted-foreground">Phone</div>
                                <div className="text-primary font-medium">+886 2 2345 6789</div>
                            </div>
                        </div>
                        {/* Contact 2 */}
                        <div className="flex items-center justify-between text-sm pb-3">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-xs">AL</div>
                                <div>
                                    <div className="font-medium">Amanda Lin</div>
                                    <div className="text-xs text-muted-foreground">Account Manager</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-muted-foreground">Email</div>
                                <div className="text-primary hover:underline cursor-pointer">a.lin@example.com</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* ROW 3 */}
                {/* Products & Materials Supplied */}
                <Card className="col-span-12 shadow-sm">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-sm font-semibold">Products & Materials Supplied (1)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="text-xs hover:bg-transparent">
                                    <TableHead className="font-normal">Product / Material</TableHead>
                                    <TableHead className="font-normal">Category</TableHead>
                                    <TableHead className="font-normal text-right">Volume (YTD)</TableHead>
                                    <TableHead className="font-normal text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell className="py-3 flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                                        <span className="font-medium">Sand</span>
                                    </TableCell>
                                    <TableCell className="py-3 text-muted-foreground">Raw Materials</TableCell>
                                    <TableCell className="py-3 text-right">1.2M units</TableCell>
                                    <TableCell className="py-3 text-right">
                                        <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded border border-green-200">Active Supply</span>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}