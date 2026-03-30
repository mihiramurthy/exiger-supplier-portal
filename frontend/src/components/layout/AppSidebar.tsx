"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChartColumn,
  Bell,
  Bot,
  Boxes,
  BriefcaseBusiness,
  ChevronDown,
  LogOut,
  PackageSearch,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { fetchWithAuthClient } from "@/lib/fetch.client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeMenuItems } from "@/components/layout/ThemeMenuItems";
import { cn } from "@/lib/utils";

type CurrentUser = {
  userEmail: string;
  firstName: string;
  lastName: string;
};

type RailItem = {
  title: string;
  icon: LucideIcon;
  href?: string;
  badge?: number;
  isActive?: (pathname: string) => boolean;
};

const brandSquares = new Set([0, 1, 3, 5, 7, 8]);

const primaryRailItems: RailItem[] = [
  {
    title: "Manage",
    href: "/manage",
    isActive: (pathname) => pathname === "/manage" || pathname.startsWith("/manage/"),
    icon: Boxes,
  },
  {
    title: "Work",
    href: "/work",
    icon: BriefcaseBusiness,
  },
  {
    title: "Orders",
    icon: PackageSearch,
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: ChartColumn,
  },
];

const utilityRailItems: RailItem[] = [
  {
    title: "Search",
    icon: Search,
  },
  {
    title: "Notifications",
    icon: Bell,
    badge: 3,
  },
  {
    title: "AI Chat",
    icon: Bot,
  },
];

function matchesPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(value: string) {
  const parts = value.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "SP";
}

function RailButton({ item, active = false }: { item: RailItem; active?: boolean }) {
  const Icon = item.icon;

  const content = (
    <div
      className={cn(
        "relative flex w-full flex-col items-center gap-1.5 rounded-[18px] px-1 py-2.5 text-center transition-all",
        active
          ? "bg-muted text-foreground shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
          : item.href
            ? "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            : "text-muted-foreground/90"
      )}
    >
      <div className="relative">
        <Icon className={cn("size-5", active ? "stroke-[2.2]" : "stroke-[1.9]")} />
        {item.badge ? (
          <span className="absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
            {item.badge}
          </span>
        ) : null}
      </div>
      <span className="max-w-[60px] text-[11px] font-medium leading-[1.05rem] tracking-[-0.01em] text-current">
        {item.title}
      </span>
    </div>
  );

  if (!item.href) {
    return (
      <button
        type="button"
        aria-disabled="true"
        title={`${item.title} coming soon`}
        className="block w-full cursor-default"
      >
        {content}
      </button>
    );
  }

  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className="block w-full">
      {content}
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const authDisabled = process.env.NEXT_PUBLIC_DISABLE_AUTH === "true";
  const [currentUser, setCurrentUser] = React.useState<CurrentUser | null>(null);

  React.useEffect(() => {
    let isActive = true;

    void fetchWithAuthClient<CurrentUser>({
      path: "/api/user/me",
      method: "GET",
    }).then((result) => {
      if (!isActive || !result.ok) {
        return;
      }

      setCurrentUser(result.data);
    });

    return () => {
      isActive = false;
    };
  }, []);

  const displayName = currentUser
    ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
    : "Supplier User";
  const emailLabel = currentUser?.userEmail ?? "Authenticated account";
  const avatarLabel = getInitials(displayName || emailLabel);

  const handleSignOut = React.useCallback(() => {
    if (authDisabled) {
      router.push("/");
      return;
    }

    router.push(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`);
  }, [authDisabled, router]);

  const handleSettingsOpen = React.useCallback(() => {
    router.push("/settings/account");
  }, [router]);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-20 flex-col border-r border-border bg-card px-3 py-4 md:w-[88px]">
      <div className="flex flex-col items-center gap-5">
        <div
          aria-label="Supplier Portal"
          className="grid grid-cols-3 gap-1 rounded-xl bg-background px-2 py-2 shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
        >
          {Array.from({ length: 9 }).map((_, index) => (
            <span
              key={index}
              className={cn(
                "h-2.5 w-2.5 rounded-[2px]",
                brandSquares.has(index) ? "bg-foreground" : "bg-transparent"
              )}
            />
          ))}
        </div>

        <nav aria-label="Primary" className="w-full">
          <ul className="flex flex-col items-center gap-1">
            {primaryRailItems.map((item) => {
              const active =
                item.isActive?.(pathname) ?? (item.href ? matchesPath(pathname, item.href) : false);

              return (
                <li key={item.title} className="w-full">
                  <RailButton item={item} active={active} />
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="mt-auto flex flex-col items-center gap-1">
        <nav aria-label="Utility" className="w-full">
          <ul className="flex flex-col items-center gap-1">
            {utilityRailItems.map((item) => (
              <li key={item.title} className="w-full">
                <RailButton item={item} />
              </li>
            ))}
          </ul>
        </nav>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="mt-3 flex w-full items-center justify-center gap-1 rounded-full border border-border bg-background px-2 py-2 text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
              aria-label="Open user menu"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                {avatarLabel}
              </span>
              <ChevronDown className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="end"
            sideOffset={14}
            className="w-72 rounded-2xl p-2"
          >
            <div className="flex items-center gap-3 px-2 py-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
                {avatarLabel}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                <p className="truncate text-xs text-muted-foreground">{emailLabel}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <ThemeMenuItems />
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleSettingsOpen}>
              <Settings />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleSignOut}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
