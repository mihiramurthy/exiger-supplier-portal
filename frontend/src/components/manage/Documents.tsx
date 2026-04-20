import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Upload, Download, Trash2 } from "lucide-react";

// Mock data for documents uploaded by the company
const mockDocuments = [
    { id: "1", name: "Business_License_2024.pdf", type: "PDF", size: "2.4 MB", date: "Mar 20, 2024", uploadedBy: "Theodore Pan" },
    { id: "2", name: "ISO_9001_Certification.pdf", type: "PDF", size: "1.1 MB", date: "Feb 15, 2024", uploadedBy: "Amanda Lin" },
    { id: "3", name: "Q4_Financial_Report.xlsx", type: "Spreadsheet", size: "4.8 MB", date: "Jan 10, 2024", uploadedBy: "System" },
    { id: "4", name: "Supplier_Code_of_Conduct_Signed.pdf", type: "PDF", size: "850 KB", date: "Dec 05, 2023", uploadedBy: "Theodore Pan" },
];

export default function DocumentsTab() {
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">

            {/* Header & Upload Action */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold">Documents</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage and upload your company's documents.
                    </p>
                </div>
                <Button className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Upload Document
                </Button>
            </div>

            {/* Documents List */}
            <Card className="shadow-sm border-gray-200">
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent bg-muted/30">
                                <TableHead className="w-[50%] font-medium">File Name</TableHead>
                                <TableHead className="w-[15%] font-medium">Date Uploaded</TableHead>
                                <TableHead className="w-[15%] font-medium">Uploaded By</TableHead>
                                <TableHead className="w-[10%] font-medium">Size</TableHead>
                                <TableHead className="w-[10%] text-center font-medium">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockDocuments.map((doc) => (
                                <TableRow key={doc.id} className="group">
                                    <TableCell className="font-medium flex items-center gap-3">
                                        <div className="w-8 h-8 rounded bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <FileText className="h-4 w-4" />
                                        </div>
                                        {doc.name}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">{doc.date}</TableCell>
                                    <TableCell className="text-muted-foreground text-sm">{doc.uploadedBy}</TableCell>
                                    <TableCell className="text-muted-foreground text-sm">{doc.size}</TableCell>
                                    <TableCell className="text">
                                        <div className="flex justify-center items-center gap-1 transition-opacity">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" title="Download">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" title="Delete">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    );
}