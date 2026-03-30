import Link from "next/link";
import { Settings2 } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  type SettingsSection,
  type SettingsSectionSlug,
  settingsSections,
} from "./settings-sections";

export function SettingsShell({
  activeSection,
  children,
}: {
  activeSection: SettingsSectionSlug;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <section className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Settings2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Settings
              </h1>
              <p className="max-w-2xl text-base text-muted-foreground">
                Configure your workspace, access model, and reporting defaults from one place.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="rounded-[1.5rem] border border-border bg-card p-3 shadow-sm dark:shadow-[0_16px_32px_rgba(2,6,23,0.32)]">
            <nav aria-label="Settings navigation" className="space-y-1">
              {settingsSections.map((section) => (
                <SettingsNavLink
                  key={section.slug}
                  section={section}
                  active={section.slug === activeSection}
                />
              ))}
            </nav>
          </aside>

          <div className="min-w-0">{children}</div>
        </section>
      </div>
    </div>
  );
}

function SettingsNavLink({ section, active }: { section: SettingsSection; active: boolean }) {
  const Icon = section.icon;

  return (
    <Link
      href={section.href}
      className={cn(
        "flex w-full items-start gap-3 rounded-[1rem] px-3 py-3 text-left transition-colors",
        active
          ? "bg-primary/10 text-foreground shadow-[inset_0_0_0_1px_rgba(59,130,246,0.18)]"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
      )}
      aria-current={active ? "page" : undefined}
    >
      <span
        className={cn(
          "mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl",
          active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{section.label}</span>
        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
          {section.description}
        </span>
      </span>
    </Link>
  );
}
