import { Card, CardContent } from "@/components/ui/card";
import { TextSearch } from "lucide-react";

export default function AuditTab() {
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <Card className="className=shadow-sm border-gray-200">
                <CardContent className="flex flex-col items-center gap-3 px-6 text-center" >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <TextSearch />
                    </div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em]">Audit</h2>
                    <p className="max-w-xl text-sm text-muted-foreground">
                        Audit details are not populated yet. This tab is staged so the `Manage` page matches the
                        new supplier workspace layout.
                    </p>
                </CardContent>
            </Card >
        </div>
    );
}