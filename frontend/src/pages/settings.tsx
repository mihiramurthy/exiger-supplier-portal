import { useState } from "react";
import { Settings, Users, Group, BarChart2, UserCircle, Pencil, Plus, Search } from "lucide-react";
import { AddUserDialog } from "@/components/auth/AddUserDialog";
import { cn } from "@/lib/utils";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { useCompany } from "@/components/context/CompanyContext";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Section = "account" | "general" | "members" | "groups" | "reporting";

type NavItem = {
  id: Section;
  label: string;
  description: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
};

const allNavItems: NavItem[] = [
  {
    id: "account",
    label: "My account",
    description: "Manage your profile, notifications, and personal preferences.",
    icon: <UserCircle className="w-4 h-4" />,
  },
  {
    id: "general",
    label: "General",
    description: "Set workspace defaults for behavior, formatting, and display.",
    icon: <Settings className="w-4 h-4" />,
  },
  {
    id: "groups",
    label: "Groups",
    description: "Organize collaborators into groups for ownership and review.",
    icon: <Group className="w-4 h-4" />,
  },
  {
    id: "reporting",
    label: "Reporting",
    description: "Configure recurring summaries, metrics, and stakeholder visibility.",
    icon: <BarChart2 className="w-4 h-4" />,
  },
   {
    id: "members",
    label: "Members",
    description: "Manage the people who have access to this workspace.",
    icon: <Users className="w-4 h-4" />,
    adminOnly: true,
  },
];

// ─── Hardcoded member data ───────────────────────────────────────────────────

type MemberData = {
  firstName: string;
  lastName: string;
  email: string;
  role: "Admin" | "Member";
  status: "active" | "deactivated";
};

const MEMBERS: MemberData[] = [
  { firstName: "Audrey",    lastName: "Bennett",   email: "audrey.bennett74@supplycorp.com",   role: "Admin",  status: "active" },
  { firstName: "Bella",     lastName: "James",     email: "bella.james68@supplycorp.com",      role: "Admin",  status: "active" },
  { firstName: "Charlotte", lastName: "Moore",     email: "charlotte.moore14@supplycorp.com",  role: "Admin",  status: "active" },
  { firstName: "Connor",    lastName: "Ross",      email: "connor.ross77@supplycorp.com",      role: "Admin",  status: "active" },
  { firstName: "Daniel",    lastName: "Harris",    email: "daniel.harris17@supplycorp.com",    role: "Admin",  status: "active" },
  { firstName: "Elizabeth", lastName: "Hall",      email: "elizabeth.hall26@supplycorp.com",   role: "Admin",  status: "active" },
  { firstName: "Ella",      lastName: "Green",     email: "ella.green32@supplycorp.com",       role: "Admin",  status: "active" },
  { firstName: "Fiona",     lastName: "Campbell",  email: "fiona.campbell@supplycorp.com",     role: "Admin",  status: "active" },
  { firstName: "George",    lastName: "Mitchell",  email: "george.mitchell@supplycorp.com",    role: "Admin",  status: "active" },
  { firstName: "Hannah",    lastName: "Scott",     email: "hannah.scott@supplycorp.com",       role: "Admin",  status: "active" },
  { firstName: "Isaac",     lastName: "Turner",    email: "isaac.turner@supplycorp.com",       role: "Member", status: "active" },
  { firstName: "Julia",     lastName: "White",     email: "julia.white@supplycorp.com",        role: "Member", status: "active" },
  { firstName: "Kevin",     lastName: "Adams",     email: "kevin.adams@supplycorp.com",        role: "Member", status: "active" },
  { firstName: "Laura",     lastName: "Baker",     email: "laura.baker@supplycorp.com",        role: "Member", status: "active" },
  { firstName: "Marcus",    lastName: "Edwards",   email: "marcus.edwards@supplycorp.com",     role: "Member", status: "active" },
  { firstName: "Nina",      lastName: "Foster",    email: "nina.foster@supplycorp.com",        role: "Member", status: "active" },
  { firstName: "Oscar",     lastName: "Gray",      email: "oscar.gray@supplycorp.com",         role: "Member", status: "active" },
  { firstName: "Paula",     lastName: "Hughes",    email: "paula.hughes@supplycorp.com",       role: "Member", status: "active" },
  { firstName: "Quinn",     lastName: "Ingram",    email: "quinn.ingram@supplycorp.com",       role: "Member", status: "active" },
  { firstName: "Rachel",    lastName: "Jensen",    email: "rachel.jensen@supplycorp.com",      role: "Member", status: "active" },
];

const AVATAR_COLORS = [
  "bg-orange-400 text-white",
  "bg-purple-500 text-white",
  "bg-teal-500 text-white",
  "bg-sky-400 text-white",
  "bg-amber-500 text-white",
  "bg-blue-700 text-white",
  "bg-emerald-500 text-white",
  "bg-rose-500 text-white",
  "bg-indigo-500 text-white",
  "bg-pink-500 text-white",
];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Members section ─────────────────────────────────────────────────────────

function MembersSection() {
  const [tab, setTab] = useState<"active" | "deactivated">("active");
  const [search, setSearch] = useState("");
  const [addUserOpen, setAddUserOpen] = useState(false);

  const filtered = MEMBERS.filter(
    (m) =>
      m.status === tab &&
      (`${m.firstName} ${m.lastName} ${m.email}`
        .toLowerCase()
        .includes(search.toLowerCase()))
  );

  const admins = filtered.filter((m) => m.role === "Admin");
  const members = filtered.filter((m) => m.role === "Member");

  const activeCount = MEMBERS.filter((m) => m.status === "active").length;
  const deactivatedCount = MEMBERS.filter((m) => m.status === "deactivated").length;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Need to invite others to Supplier Portal? Ask a workspace Admin to add them.
      </p>

      {/* Admin-only banner */}
      <div className="rounded-md border border-border bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground">
        Only members with the Admin role can add people to Supplier Portal.
      </div>

      {/* Tabs + Add Member */}
      <div className="flex items-center justify-between border-b border-border pb-0">
        <div className="flex gap-0">
          <button
            onClick={() => setTab("active")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              tab === "active"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Activated <span className="ml-1 text-muted-foreground">{activeCount}</span>
          </button>
          <button
            onClick={() => setTab("deactivated")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              tab === "deactivated"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Deactivated <span className="ml-1 text-muted-foreground">{deactivatedCount}</span>
          </button>
        </div>
        {/* Add Member only pulls up the Add User popup - user still gets added to the Admin Panel, must fix.*/}
        <Button size="sm" className="mb-1 gap-1.5" onClick={() => setAddUserOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Add Member
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="pl-9"
        />
      </div>

      {/* Member groups */}
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">No members found.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {admins.length > 0 && (
            <MemberGroup label="Admin" count={admins.length} members={admins} />
          )}
          {members.length > 0 && (
            <MemberGroup label="Member" count={members.length} members={members} />
          )}
        </div>
      )}
      <AddUserDialog isOpen={addUserOpen} onClose={() => setAddUserOpen(false)} />
    </div>
  );
}

function MemberGroup({ label, count, members }: { label: string; count: number; members: MemberData[] }) {
  return (
    <div>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
        {label} ({count})
      </p>
      <div className="border border-border rounded-lg divide-y divide-border overflow-hidden">
        {members.map((m) => {
          const fullName = `${m.firstName} ${m.lastName}`;
          const initials = `${m.firstName[0]}${m.lastName[0]}`.toUpperCase();
          return (
            <div key={m.email} className="flex items-center justify-between px-4 py-3 hover:bg-accent/40 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "flex items-center justify-center w-9 h-9 rounded-full text-sm font-semibold shrink-0 select-none",
                    avatarColor(fullName)
                  )}
                >
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight truncate">{fullName}</p>
                  <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                <span className="text-sm text-muted-foreground">{m.role}</span>
                <button className="p-1 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── My Account section ───────────────────────────────────────────────────────

function MyAccountSection() {
  const { profile, setProfile } = useUserProfile();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", username: "" });

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : "—";
  const username = profile?.username ?? "—";
  const userEmail = profile?.userEmail ?? "—";
  const initial = displayName && displayName !== "—" ? displayName[0].toUpperCase() : "?";

  function openEdit() {
    setForm({
      firstName: profile?.firstName ?? "",
      lastName: profile?.lastName ?? "",
      username: profile?.username ?? "",
    });
    setError(null);
    setEditOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await fetchWithAuth<typeof profile>({
        path: "/profile",
        options: {
          method: "PATCH",
          body: JSON.stringify({
            firstName: form.firstName || null,
            lastName: form.lastName || null,
            username: form.username || null,
          }),
        },
      });
      if (updated) {
        setProfile(updated as NonNullable<typeof profile>);
        queryClient.setQueryData(["profile"], updated);
      }
      setEditOpen(false);
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Your details */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <div>
            <h2 className="text-base font-semibold">Your details</h2>
            <p className="text-sm text-muted-foreground">
              Update the profile information shown across the portal.
            </p>
          </div>
          <button
            onClick={openEdit}
            className="flex items-center gap-1.5 text-sm border border-border rounded-md px-3 py-1.5 hover:bg-accent transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit details
          </button>
        </div>

        <div className="border border-border rounded-lg mt-4 divide-y divide-border">
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">AVATAR</span>
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground text-lg font-semibold select-none">
              {initial}
            </span>
          </div>
          {/* Hardcoded values for now. Will be replaced with actual profile data */}
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">NAME</span>
            <span className="text-sm">Will Graham</span>
          </div>
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">USERNAME</span>
            <span className="text-sm">home-depot+wgraham1</span>
          </div>
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">EMAIL</span>
            <span className="text-sm">home-depot+wgraham1@gmail.com</span>
          </div>
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">JOB TITLE</span>
            <span className="text-sm text-muted-foreground">—</span>
          </div>
          <div className="flex items-center px-6 py-4 gap-6">
            <span className="text-sm font-medium text-muted-foreground w-28 shrink-0">ROLE</span>
            <span className="text-sm text-muted-foreground">—</span>
          </div>
        </div>
      </div>

      {/* Notification settings */}
      <div>
        <h2 className="text-base font-semibold mb-1">Notification settings</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Customize how supplier portal activity is summarized and delivered to you.
        </p>

        <div className="border border-border rounded-lg divide-y divide-border">
          {[
            { label: "Daily overview", description: "Get a summary of what happened each day." },
            { label: "Insights digest", description: "Summary of trends in customer feedback for the past week." },
            { label: "Task updates", description: "Receive updates when tasks assigned to you change status or ownership." },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 text-muted-foreground">✉</span>
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <button className="w-10 h-5 rounded-full bg-muted flex items-center px-0.5 transition-colors">
                <span className="w-4 h-4 rounded-full bg-background shadow-sm" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit details</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                placeholder="First name"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                placeholder="Last name"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                placeholder="Username"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlaceholderSection({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-base font-semibold">{label}</h2>
      <p className="text-sm text-muted-foreground">This section is coming soon.</p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { relationships, selectedCompanyId } = useCompany();
  const isAdmin = relationships.some(
    (rel) => rel.clientId === selectedCompanyId && rel.userRole === "ADMIN"
  );

  const navItems = allNavItems.filter((item) => !item.adminOnly || isAdmin);

  const [active, setActive] = useState<Section>("account");
  const current = navItems.find((n) => n.id === active) ?? navItems[0];

  // If current section was removed (user lost admin), fall back to account
  const activeSection = navItems.some((n) => n.id === active) ? active : "account";

  return (
    <div className="flex h-full w-full flex-col">
      {/* Page header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <Settings className="w-5 h-5 text-muted-foreground" />
        <div>
          <h1 className="text-xl font-semibold leading-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure your workspace, access model, and reporting defaults from one place.
          </p>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar nav */}
        <nav className="w-64 shrink-0 border-r border-border p-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={cn(
                "flex items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors w-full",
                activeSection === item.id
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-accent/50 text-foreground"
              )}
            >
              <span className="mt-0.5 shrink-0 text-muted-foreground">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight">{item.label}</p>
                <p className="text-xs text-muted-foreground leading-snug mt-0.5 line-clamp-2">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <h1 className="text-xl font-semibold mb-6">{current.label}</h1>
          {activeSection === "account" && <MyAccountSection />}
          {activeSection === "members" && <MembersSection />}
          {activeSection === "general" && <PlaceholderSection label="General" />}
          {activeSection === "groups" && <PlaceholderSection label="Groups" />}
          {activeSection === "reporting" && <PlaceholderSection label="Reporting" />}
        </div>
      </div>
    </div>
  );
}