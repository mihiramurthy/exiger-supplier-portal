"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import { ThemeMenuItems } from "@/components/layout/ThemeMenuItems";
import { Button } from "../ui/button";
import { ChevronDown, LogOut, Settings } from "lucide-react";

type CurrentUser = {
  userEmail: string;
  firstName: string;
  lastName: string;
};

function getInitials(value: string) {
  const parts = value.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "SP";
}

function CustomerDropdown() {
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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" className="h-auto w-full justify-between gap-3 px-3 py-2">
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
              {avatarLabel}
            </span>
            <span className="min-w-0 text-left">
              <span className="block truncate text-sm font-medium text-foreground">
                {displayName}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{emailLabel}</span>
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-2">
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
          <Settings className="h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CustomerDropdown;
