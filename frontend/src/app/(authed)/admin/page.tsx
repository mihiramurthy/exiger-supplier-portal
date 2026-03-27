"use client";

import { useState } from "react";
import {
  Circle,
  Factory,
  type LucideIcon,
  Pencil,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ManageTab =
  | "Overview"
  | "Products"
  | "Corporate Hierarchy"
  | "Documents"
  | "Audit";

const manageTabs: ManageTab[] = [
  "Overview",
  "Products",
  "Corporate Hierarchy",
  "Documents",
  "Audit",
];

const supplierSnapshot = {
  name: "Zhao Manufacturing Ltd",
  supplierId: "SUP-ENT",
  exigerId: "Pending",
  country: "Taiwan",
  dateAdded: "Mar 24, 2026",
  lastUpdated: "Mar 24, 2026, 02:34 PM",
  website: "https://example.com",
};

const supplierInformation = [
  { label: "Legal Name", value: "Zhao Manufacturing Limited" },
  { label: "Industry", value: "Manufacturing" },
  { label: "Website", value: supplierSnapshot.website, href: supplierSnapshot.website },
  { label: "HQ Address", value: "Taipei, East Asia, Taiwan" },
  { label: "Year Established", value: "1995-06-01" },
  { label: "Employees", value: "~12,000" },
];

const keyPersonnel = [
  { label: "CEO", value: "Wei Zhao" },
  { label: "CFO", value: "Mei Lin" },
];

const primaryContact = [
  { label: "Name", value: "Wei Zhao" },
  { label: "Email", value: "wei.zhao@zhaomfg.com" },
  { label: "Phone", value: "+886-2-2345-6789" },
];

function MetaItem({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("text-[1.08rem] font-medium tracking-[-0.01em] text-foreground", muted && "text-muted-foreground")}>
        {value}
      </p>
    </div>
  );
}

function SectionCard({
  title,
  actions,
  children,
  className,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("gap-4 border border-border py-5 shadow-none", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pb-0">
        <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">{title}</CardTitle>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </CardHeader>
      <CardContent className="px-5">{children}</CardContent>
    </Card>
  );
}

function MiniActionButton({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <Button variant="outline" size="sm" className="h-8 rounded-md px-3 text-xs font-medium text-muted-foreground">
      <Icon className="size-3.5" />
      {children}
    </Button>
  );
}

function PlaceholderTabPanel({ tab }: { tab: Exclude<ManageTab, "Overview"> }) {
  return (
    <Card className="border border-dashed border-border py-10 shadow-none">
      <CardContent className="flex flex-col items-center gap-3 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Sparkles className="size-5" />
        </div>
        <h2 className="text-xl font-semibold tracking-[-0.02em]">{tab}</h2>
        <p className="max-w-xl text-sm text-muted-foreground">
          {tab} details are not populated yet. This tab is staged so the `Manage` page
          matches the new supplier workspace layout.
        </p>
      </CardContent>
    </Card>
  );
}

function OverviewPanel() {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.05fr_1.05fr_1fr]">
        <SectionCard
          title="Risk Summary"
          actions={<MiniActionButton icon={RefreshCw}>Reassess</MiniActionButton>}
          className="min-h-[250px]"
        >
          <div className="flex min-h-[170px] flex-col items-center justify-center gap-4 text-center">
            <p className="text-lg text-muted-foreground">Not yet assessed</p>
            <Button className="h-10 rounded-md px-5 text-sm font-semibold">
              Run Assessment
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title="Supplier Information"
          actions={
            <>
              <MiniActionButton icon={RefreshCw}>Refresh</MiniActionButton>
              <MiniActionButton icon={Pencil}>Edit</MiniActionButton>
            </>
          }
          className="min-h-[250px]"
        >
          <div className="grid gap-4">
            {supplierInformation.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 text-sm md:grid-cols-[160px_minmax(0,1fr)]"
              >
                <span className="text-muted-foreground">{item.label}</span>
                {item.href ? (
                  <a
                    href={item.href}
                    className="truncate text-right text-primary underline-offset-4 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.value}
                  </a>
                ) : (
                  <span className="text-right font-medium text-foreground">{item.value}</span>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Recent Activity" className="min-h-[250px]">
          <div className="flex min-h-[170px] flex-col items-center justify-center gap-3 text-center">
            <p className="text-2xl font-medium tracking-[-0.02em] text-muted-foreground">
              Activity coming soon
            </p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Supplier activity related to this entity will appear here.
            </p>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <SectionCard title="Supplier Relationship" className="min-h-[272px]">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-7">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Tier Level</p>
                <div className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  Tier 1
                </div>
                <p className="text-sm text-muted-foreground">Direct supplier</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Annual Contract Value</p>
                <p className="text-[2rem] font-semibold tracking-[-0.03em]">$450.0M</p>
              </div>
            </div>

            <div className="space-y-7">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Relationship Status</p>
                <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                  <Circle className="size-2.5 fill-current text-current" />
                  In Onboarding
                </div>
                <p className="text-sm text-muted-foreground">Due to associated risks</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Relationship Since</p>
                <p className="text-[2rem] font-semibold tracking-[-0.03em]">2018-03-15</p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Key Personnel & Contacts" className="min-h-[272px]">
          <div className="space-y-6">
            <div className="space-y-4">
              {keyPersonnel.map((person) => (
                <div
                  key={person.label}
                  className="grid grid-cols-[90px_minmax(0,1fr)] gap-4 text-sm md:grid-cols-[100px_minmax(0,1fr)]"
                >
                  <span className="text-muted-foreground">{person.label}</span>
                  <span className="text-right font-medium text-foreground">{person.value}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-5">
              <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Primary Contact
              </p>
              <div className="space-y-4">
                {primaryContact.map((contact) => (
                  <div
                    key={contact.label}
                    className="grid grid-cols-[90px_minmax(0,1fr)] gap-4 text-sm md:grid-cols-[100px_minmax(0,1fr)]"
                  >
                    <span className="text-muted-foreground">{contact.label}</span>
                    <span className="text-right font-medium text-foreground">
                      {contact.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Products & Materials Supplied (1)">
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[minmax(0,1fr)_160px_130px] items-center border-b border-border bg-muted/40 px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span>Product Name</span>
            <span>Category</span>
            <span>Status</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_160px_130px] items-center px-4 py-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="size-2 rounded-full bg-primary" />
              <a href={supplierSnapshot.website} className="font-medium text-primary hover:underline">
                Precision Circuit Board
              </a>
            </div>
            <span className="text-muted-foreground">Electronics</span>
            <span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                Active
              </span>
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<ManageTab>("Overview");

  return (
    <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6">
        <section className="space-y-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
                <Factory className="size-7" />
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <h1 className="text-[2.2rem] font-semibold tracking-[-0.04em] text-foreground">
                    {supplierSnapshot.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
                      Manufacturer
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      <Circle className="size-2.5 fill-current text-current" />
                      In Onboarding
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                  <MetaItem label="Supplier ID" value={supplierSnapshot.supplierId} />
                  <MetaItem label="Exiger ID" value={supplierSnapshot.exigerId} muted />
                  <MetaItem label="Country" value={supplierSnapshot.country} />
                  <MetaItem label="Date Added" value={supplierSnapshot.dateAdded} />
                  <MetaItem label="Last Updated" value={supplierSnapshot.lastUpdated} />
                </div>
              </div>
            </div>

            <nav className="border-b border-border">
              <ul className="flex flex-wrap gap-7 text-sm text-muted-foreground">
                {manageTabs.map((tab) => (
                  <li key={tab}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "border-b-2 px-0 pb-3.5 pt-1 text-base transition-colors",
                        activeTab === tab
                          ? "border-foreground font-medium text-foreground"
                          : "border-transparent hover:text-foreground"
                      )}
                    >
                      {tab}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        {activeTab === "Overview" ? <OverviewPanel /> : <PlaceholderTabPanel tab={activeTab} />}
      </div>
    </div>
  );
}
