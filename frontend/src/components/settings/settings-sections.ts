import {
  BarChart3,
  SlidersHorizontal,
  UserRoundCog,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type SettingsSectionSlug = "account" | "general" | "members" | "groups" | "report";

export type SettingsSection = {
  slug: SettingsSectionSlug;
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export const settingsSections: SettingsSection[] = [
  {
    slug: "account",
    label: "My account",
    description: "Manage your profile, notifications, and personal preferences.",
    href: "/settings/account",
    icon: UserRoundCog,
  },
  {
    slug: "general",
    label: "General",
    description: "Set workspace defaults for behavior, formatting, and display.",
    href: "/settings/general",
    icon: SlidersHorizontal,
  },
  {
    slug: "members",
    label: "Members",
    description: "Manage the people who have access to this workspace.",
    href: "/settings/members",
    icon: Users,
  },
  {
    slug: "groups",
    label: "Groups",
    description: "Organize collaborators into groups for ownership and review.",
    href: "/settings/groups",
    icon: UsersRound,
  },
  {
    slug: "report",
    label: "Reporting",
    description: "Configure recurring summaries, metrics, and stakeholder visibility.",
    href: "/settings/report",
    icon: BarChart3,
  },
];

export function getSettingsSection(section: string) {
  const normalizedSection =
    section === "reporting" ? "report" : section === "teams" ? "groups" : section;
  return settingsSections.find((item) => item.slug === normalizedSection);
}
