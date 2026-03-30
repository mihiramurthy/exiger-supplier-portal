import { notFound, redirect } from "next/navigation";
import { UserCog, UsersRound, type LucideIcon } from "lucide-react";

import MembersSettings from "@/components/settings/MembersSettings";
import MyAccountSettings from "@/components/settings/MyAccountSettings";
import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  getSettingsSection,
  type SettingsSectionSlug,
} from "@/components/settings/settings-sections";

const placeholderContent: Record<
  Exclude<SettingsSectionSlug, "account" | "general" | "members" | "report">,
  Array<{ title: string; description: string; icon: LucideIcon }>
> = {
  groups: [
    {
      title: "Group ownership",
      description: "Map functional groups to task assignment, routing, and operational ownership.",
      icon: UsersRound,
    },
    {
      title: "Working groups",
      description: "Create cross-functional groups for assessments, escalations, and reviews.",
      icon: UsersRound,
    },
    {
      title: "Assignment rules",
      description: "Set how work is distributed to groups as new items move through workflows.",
      icon: UserCog,
    },
  ],
};

export default async function SettingsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  if (section === "reporting") {
    redirect("/settings/report");
  }

  if (section === "teams") {
    redirect("/settings/groups");
  }

  const activeSection = getSettingsSection(section);

  if (!activeSection) {
    notFound();
  }

  return (
    <SettingsShell activeSection={activeSection.slug}>
      {activeSection.slug === "account" ? (
        <MyAccountSettings />
      ) : activeSection.slug === "general" ? (
        <section aria-label="General settings placeholder" className="min-h-[24rem]" />
      ) : activeSection.slug === "members" ? (
        <MembersSettings />
      ) : activeSection.slug === "report" ? (
        <section aria-label="Reporting settings placeholder" className="min-h-[24rem]" />
      ) : (
        <SectionPlaceholder section={activeSection.slug} />
      )}
    </SettingsShell>
  );
}

function SectionPlaceholder({
  section,
}: {
  section: Exclude<SettingsSectionSlug, "account" | "general" | "members" | "report">;
}) {
  const cards = placeholderContent[section];
  const heading = cards[0] ? (getSettingsSection(section)?.label ?? "Settings") : "Settings";
  const description = getSettingsSection(section)?.description ?? "";

  return (
    <section className="space-y-5">
      <div className="rounded-[1.6rem] border border-border bg-card p-6 shadow-sm dark:shadow-[0_18px_36px_rgba(2,6,23,0.36)]">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h2>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className="rounded-[1.35rem] border border-border bg-card p-5 shadow-sm dark:shadow-[0_16px_32px_rgba(2,6,23,0.32)]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">{card.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{card.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
