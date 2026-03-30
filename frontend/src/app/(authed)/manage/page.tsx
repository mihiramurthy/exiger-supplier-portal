import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  FlaskConical,
  Package,
  type LucideIcon,
  Wrench,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrganizationManageHref, organizationDirectory } from "@/lib/organizations";
import { cn } from "@/lib/utils";

type MetricCardData = {
  title: string;
  count: number;
  icon: LucideIcon;
  href?: string;
  valueClassName: string;
  iconClassName: string;
  iconBackgroundClassName: string;
  linkClassName: string;
};

type TableRowData = {
  name: string;
  type: string;
  updated: string;
  href?: string;
};

type OrganizationsView = "overview" | "all";

type PurchaseOrderItem = {
  orderNumber: string;
  organizationId: string;
  time: string;
};

type OrganizationActivity = {
  organizationId: string;
  detail: string;
  time: string;
};

const organizationsOverviewHref = "/manage?tab=organizations";
const organizationsAllHref = "/manage?tab=organizations&view=all";
const manageOrganizations = organizationDirectory;

const organizationSizeBuckets = [
  { label: "Enterprise", barClassName: "bg-blue-600", textClassName: "text-blue-600" },
  { label: "Large", barClassName: "bg-cyan-600", textClassName: "text-cyan-700" },
  { label: "Mid-Market", barClassName: "bg-violet-500", textClassName: "text-violet-600" },
  { label: "Small", barClassName: "bg-emerald-500", textClassName: "text-emerald-600" },
] as const;

function parseEmployeeCount(value: string) {
  const digits = value.replace(/[^\d]/g, "");

  return digits ? Number(digits) : 0;
}

function getOrganizationSizeLabel(employeeCount: number) {
  if (employeeCount >= 250_000) {
    return "Enterprise";
  }

  if (employeeCount >= 50_000) {
    return "Large";
  }

  if (employeeCount >= 10_000) {
    return "Mid-Market";
  }

  return "Small";
}

function getOrganizationStatusClasses(
  tone: (typeof manageOrganizations)[number]["relationshipStatusTone"]
) {
  if (tone === "amber") {
    return "bg-amber-50 text-amber-700";
  }

  if (tone === "blue") {
    return "bg-blue-50 text-blue-700";
  }

  if (tone === "green") {
    return "bg-emerald-50 text-emerald-700";
  }

  return "bg-muted text-muted-foreground";
}

const organizationSizeDistribution = organizationSizeBuckets.map((bucket) => ({
  ...bucket,
  count: manageOrganizations.filter(
    (organization) =>
      getOrganizationSizeLabel(parseEmployeeCount(organization.employees)) === bucket.label
  ).length,
}));

const manageMetrics: MetricCardData[] = [
  {
    title: "Organizations",
    count: manageOrganizations.length,
    icon: Building2,
    href: organizationsOverviewHref,
    valueClassName: "text-blue-600",
    iconClassName: "text-blue-600",
    iconBackgroundClassName: "bg-blue-50",
    linkClassName: "text-blue-600",
  },
  {
    title: "Products",
    count: 0,
    valueClassName: "text-violet-600",
    iconClassName: "text-violet-600",
    iconBackgroundClassName: "bg-violet-50",
    linkClassName: "text-violet-600",
    icon: Package,
  },
  {
    title: "Parts",
    count: 68,
    valueClassName: "text-cyan-700",
    iconClassName: "text-cyan-700",
    iconBackgroundClassName: "bg-cyan-50",
    linkClassName: "text-cyan-700",
    icon: Wrench,
  },
  {
    title: "Materials",
    count: 12,
    valueClassName: "text-orange-600",
    iconClassName: "text-orange-600",
    iconBackgroundClassName: "bg-orange-50",
    linkClassName: "text-orange-600",
    icon: FlaskConical,
  },
];

const onboardingItems: TableRowData[] = [
  ...manageOrganizations
    .filter((organization) => organization.relationshipStatus !== "Active")
    .map((organization, index) => ({
      name: organization.name,
      type: "Organization",
      updated: `${45 + index * 3}m ago`,
      href: getOrganizationManageHref(organization.id),
    })),
];

const recentActivityItems: TableRowData[] = [
  { name: "Precision Circuit Board", type: "Product", updated: "6m ago" },
  ...manageOrganizations.slice(0, 8).map((organization, index) => ({
    name: organization.name,
    type: "Organization",
    updated: `${12 + index * 7}m ago`,
    href: getOrganizationManageHref(organization.id),
  })),
];

const recentPurchaseOrders: PurchaseOrderItem[] = [
  { orderNumber: "PO-10482", organizationId: manageOrganizations[0].id, time: "8h ago" },
  { orderNumber: "PO-10479", organizationId: manageOrganizations[1].id, time: "13h ago" },
  { orderNumber: "PO-10471", organizationId: manageOrganizations[2].id, time: "19h ago" },
  { orderNumber: "PO-10455", organizationId: manageOrganizations[3].id, time: "1d ago" },
];

const organizationActivity: OrganizationActivity[] = [
  {
    organizationId: manageOrganizations[0].id,
    detail: "Risk assessment completed by Sarah Chen",
    time: "3d ago",
  },
  {
    organizationId: manageOrganizations[1].id,
    detail: "Profile updated by James Li",
    time: "22d ago",
  },
  {
    organizationId: manageOrganizations[2].id,
    detail: "Compliance review initiated by Maria Lopez",
    time: "22d ago",
  },
  {
    organizationId: manageOrganizations[3].id,
    detail: "Tier classification changed by David Park",
    time: "22d ago",
  },
  {
    organizationId: manageOrganizations[4].id,
    detail: "New contact added by Emily Watson",
    time: "22d ago",
  },
];

function formatMetricCount(value: number) {
  return value.toLocaleString();
}

function ManageMetricCard({ metric }: { metric: MetricCardData }) {
  const Icon = metric.icon;

  return (
    <Card className="gap-4 border border-border py-5 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pb-0">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl",
              metric.iconBackgroundClassName
            )}
          >
            <Icon className={cn("size-4.5", metric.iconClassName)} />
          </div>
          <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">
            {metric.title}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-5">
        <p
          className={cn(
            "text-[2.5rem] font-semibold leading-none tracking-[-0.05em]",
            metric.valueClassName
          )}
        >
          {formatMetricCount(metric.count)}
        </p>

        <div>
          <Link
            href={metric.href ?? "/manage"}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80",
              metric.linkClassName
            )}
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function TableNameCell({ row }: { row: TableRowData }) {
  if (!row.href) {
    return <span className="font-medium text-primary">{row.name}</span>;
  }

  return (
    <Link href={row.href} className="font-medium text-primary hover:underline">
      {row.name}
    </Link>
  );
}

function OrganizationsBreadcrumb() {
  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
      <Link href="/manage" className="transition-colors hover:text-foreground">
        Manage
      </Link>
      <ChevronRight className="size-4" />
      <span className="font-medium text-foreground">Organizations</span>
    </nav>
  );
}

function OrganizationsSubnav({ view }: { view: OrganizationsView }) {
  const items = [
    { label: "Overview", href: organizationsOverviewHref, active: view === "overview" },
    { label: "All", href: organizationsAllHref, active: view === "all" },
  ];

  return (
    <div className="border-b border-border">
      <div className="flex items-center gap-6">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "border-b-2 px-1 py-3 text-sm font-medium transition-colors",
              item.active
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function OrganizationBySizePanel() {
  const maxCount = Math.max(...organizationSizeDistribution.map((item) => item.count));

  return (
    <Card className="gap-0 border border-border py-0 shadow-none">
      <CardHeader className="px-5 py-5">
        <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">
          Organization By Size
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-7 px-5 pb-6 pt-0">
        {organizationSizeDistribution.map((item) => {
          const count = item.count;
          const width = maxCount > 0 ? (count / maxCount) * 100 : 0;

          return (
            <div
              key={item.label}
              className="grid grid-cols-[88px_minmax(0,1fr)_36px] items-center gap-4"
            >
              <span className="text-sm text-foreground">{item.label}</span>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", item.barClassName)}
                  style={{ width: `${width}%` }}
                />
              </div>
              <span className={cn("text-right text-sm font-semibold", item.textClassName)}>
                {count}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function RecentPurchaseOrdersPanel() {
  return (
    <Card className="gap-0 border border-border py-0 shadow-none">
      <CardHeader className="px-5 py-5">
        <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">
          Recent Purchase Orders
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6 px-5 pb-6 pt-0">
        {recentPurchaseOrders.map((order, index) => {
          const organization = manageOrganizations.find(
            (entry) => entry.id === order.organizationId
          );

          if (!organization) {
            return null;
          }

          return (
            <div
              key={`${order.orderNumber}-${order.time}-${index}`}
              className="flex items-start gap-3"
            >
              <span className="mt-1.5 size-2 rounded-full bg-slate-500" />
              <div className="space-y-1">
                <p className="text-[1rem] font-medium tracking-[-0.01em] text-foreground">
                  {order.orderNumber}
                </p>
                <p className="text-sm text-muted-foreground">
                  <Link
                    href={getOrganizationManageHref(organization.id)}
                    className="text-primary hover:underline"
                  >
                    {organization.name}
                  </Link>
                  <span> · {order.time}</span>
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function RecentOrganizationActivityPanel() {
  return (
    <Card className="gap-0 border border-border py-0 shadow-none">
      <CardHeader className="flex flex-row items-center gap-2 px-5 py-5">
        <Clock3 className="size-4 text-indigo-500" />
        <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">
          Recent Organization Activity
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-7 px-5 pb-6 pt-0">
        {organizationActivity.map((item, index) => {
          const organization = manageOrganizations.find(
            (entry) => entry.id === item.organizationId
          );

          if (!organization) {
            return null;
          }

          return (
            <div
              key={`${organization.name}-${item.time}-${index}`}
              className="flex items-start gap-4"
            >
              <div className="mt-1 flex flex-col items-center">
                <span className="size-2.5 rounded-full bg-blue-600" />
                {index !== organizationActivity.length - 1 ? (
                  <span className="mt-2 h-12 w-px bg-border" />
                ) : null}
              </div>

              <div className="space-y-1">
                <p className="text-[1rem] leading-7 text-foreground">
                  <Link
                    href={getOrganizationManageHref(organization.id)}
                    className="font-medium text-primary hover:underline"
                  >
                    {organization.name}
                  </Link>
                  <span className="text-muted-foreground"> — {item.detail}</span>
                </p>
                <p className="text-sm text-muted-foreground">{item.time}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function OrganizationsListCard() {
  return (
    <Card className="gap-0 overflow-hidden border border-border py-0 shadow-none">
      <div className="hidden border-b border-border bg-muted/30 px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground md:grid md:grid-cols-[minmax(0,1.5fr)_0.9fr_0.9fr_0.9fr_0.9fr] md:gap-4">
        <span>Organization Name</span>
        <span>Type</span>
        <span>Country</span>
        <span>Date Added</span>
        <span>Status</span>
      </div>

      <div>
        {manageOrganizations.map((organization, index) => (
          <div
            key={organization.id}
            className={cn(
              "px-4 py-4 text-sm",
              index !== manageOrganizations.length - 1 && "border-b border-border"
            )}
          >
            <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_0.9fr_0.9fr_0.9fr_0.9fr] md:items-center md:gap-4">
              <div className="min-w-0">
                <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:hidden">
                  Organization Name
                </p>
                <Link
                  href={getOrganizationManageHref(organization.id)}
                  className="font-medium text-primary hover:underline"
                >
                  {organization.name}
                </Link>
              </div>

              <div>
                <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:hidden">
                  Type
                </p>
                <span className="text-foreground">{organization.typeLabel}</span>
              </div>

              <div>
                <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:hidden">
                  Country
                </p>
                <span className="text-muted-foreground">{organization.country}</span>
              </div>

              <div>
                <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:hidden">
                  Date Added
                </p>
                <span className="text-muted-foreground">{organization.dateAdded}</span>
              </div>

              <div>
                <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:hidden">
                  Status
                </p>
                <span
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                    getOrganizationStatusClasses(organization.relationshipStatusTone)
                  )}
                >
                  <Circle className="size-2.5 fill-current text-current" />
                  {organization.relationshipStatus}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ManageLandingPage() {
  return (
    <main className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-8">
        <div className="space-y-2">
          <h1 className="text-[2.2rem] font-semibold tracking-[-0.04em] text-foreground">Manage</h1>
          <p className="text-base text-muted-foreground">
            View and manage your organizations, products, parts, materials and markets.
          </p>
        </div>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {manageMetrics.map((metric) => (
            <ManageMetricCard key={metric.title} metric={metric} />
          ))}
        </section>

        <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <DataTableCard
            title="In Onboarding"
            countLabel={String(onboardingItems.length)}
            totalCount={onboardingItems.length}
            rows={onboardingItems}
            showPagination
          />
          <DataTableCard title="Recent Activity" rows={recentActivityItems} />
        </section>
      </div>
    </main>
  );
}

function ManageOrganizationsPage({ view }: { view: OrganizationsView }) {
  return (
    <main className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-8">
        <div className="space-y-4">
          <OrganizationsBreadcrumb />

          <div className="space-y-2">
            <h1 className="text-[2.2rem] font-semibold tracking-[-0.04em] text-foreground">
              My Organizations
            </h1>
            <p className="text-base text-muted-foreground">
              Manage and monitor your organization relationships.
            </p>
          </div>

          <OrganizationsSubnav view={view} />
        </div>

        {view === "overview" ? (
          <>
            <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
              <OrganizationBySizePanel />
              <RecentPurchaseOrdersPanel />
            </section>

            <section>
              <RecentOrganizationActivityPanel />
            </section>
          </>
        ) : (
          <section className="space-y-3">
            <div className="flex items-center gap-1.5 text-[1.15rem] font-semibold tracking-[-0.02em] text-foreground">
              <h2>All Organizations</h2>
              <span className="font-medium text-muted-foreground">
                ({manageOrganizations.length})
              </span>
            </div>
            <OrganizationsListCard />
          </section>
        )}
      </div>
    </main>
  );
}

function DataTableCard({
  title,
  rows,
  countLabel,
  totalCount,
  showPagination = false,
}: {
  title: string;
  rows: TableRowData[];
  countLabel?: string;
  totalCount?: number;
  showPagination?: boolean;
}) {
  const resolvedTotalCount = totalCount ?? rows.length;
  const visibleCount = Math.min(rows.length, resolvedTotalCount);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 text-[1.15rem] font-semibold tracking-[-0.02em] text-foreground">
        <h2>{title}</h2>
        {countLabel ? (
          <span className="font-medium text-muted-foreground">({countLabel})</span>
        ) : null}
      </div>

      <Card className="gap-0 overflow-hidden border border-border py-0 shadow-none">
        <div className="grid grid-cols-[minmax(0,1.6fr)_140px_110px] border-b border-border bg-muted/30 px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <span>Item Name</span>
          <span>Item Type</span>
          <span>Updated</span>
        </div>

        <div>
          {rows.map((row, index) => (
            <div
              key={`${row.name}-${row.updated}`}
              className={cn(
                "grid grid-cols-[minmax(0,1.6fr)_140px_110px] items-center gap-4 px-4 py-4 text-sm",
                index !== rows.length - 1 && "border-b border-border"
              )}
            >
              <TableNameCell row={row} />
              <span className="text-muted-foreground">{row.type}</span>
              <span className="text-muted-foreground">{row.updated}</span>
            </div>
          ))}
        </div>

        {showPagination ? (
          <div className="flex items-center justify-between border-t border-border px-4 py-4 text-sm text-muted-foreground">
            <span>{`Showing 1-${visibleCount} of ${resolvedTotalCount}`}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous page"
                className="rounded-md p-1 transition-colors hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span>1 / 1</span>
              <button
                type="button"
                aria-label="Next page"
                className="rounded-md p-1 transition-colors hover:bg-muted hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}

export default async function ManagePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; view?: string }>;
}) {
  const params = await searchParams;
  const activeTab = params.tab === "organizations" ? "organizations" : "dashboard";
  const organizationsView: OrganizationsView = params.view === "all" ? "all" : "overview";

  if (activeTab === "organizations") {
    return <ManageOrganizationsPage view={organizationsView} />;
  }

  return <ManageLandingPage />;
}
