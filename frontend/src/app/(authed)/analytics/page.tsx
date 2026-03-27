import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <main className="space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Analytics</h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Reporting, trend analysis, and operational insights will appear here.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Supplier Risk Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Historical risk movement and threshold changes will be surfaced here.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compliance Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Completion rates, overdue actions, and operational bottlenecks will appear here.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Upload volume, archive activity, and file engagement metrics will appear here.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
