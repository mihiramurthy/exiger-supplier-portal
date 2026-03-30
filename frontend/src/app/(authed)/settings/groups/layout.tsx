import { SettingsShell } from "@/components/settings/SettingsShell";

export default function GroupsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsShell activeSection="groups">{children}</SettingsShell>;
}
