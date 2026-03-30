import React from "react";
import { LogOut, ChevronDown, UserCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCompany } from "@/components/context/CompanyContext";

function SignOutButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const { relationships } = useCompany();

  const userEmail = relationships[0]?.userEmail ?? null;

  const displayName = userEmail ? userEmail.split("@")[0] : "My Account";

  const initial = userEmail ? userEmail[0].toUpperCase() : null;

  const handleSignOut = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    if (!backendUrl) throw new Error("Missing VITE_BACKEND_URL");
    window.location.assign(`${backendUrl}/logout`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          className={cn(
            "flex items-center gap-2 w-full justify-between px-3 h-9",
            className
          )}
          {...props}
        >
          <span className="flex items-center gap-2 min-w-0">
            { }
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/15 text-primary text-[11px] font-semibold shrink-0 select-none">
              {initial ? (
                initial
              ) : (
                <UserCircle className="w-4 h-4 opacity-40" />
              )}
            </span>
            {/* Username */}
            <span className="text-sm font-medium truncate">
              {displayName}
            </span>
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0 ml-1" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" side="top" sideOffset={6} className="w-[--radix-dropdown-menu-trigger-width] min-w-56">
        {/* User info header */}
        <DropdownMenuLabel className="font-normal py-3 px-3">
          <div className="flex items-center gap-3">
            { }
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/15 text-primary text-base font-semibold shrink-0 select-none">
              {initial ? (
                initial
              ) : (
                <UserCircle className="w-5 h-5 opacity-40" />
              )}
            </span>
            <div className="flex flex-col min-w-0">
              {/* Display username above email */}
              <p className="text-sm font-semibold leading-tight truncate">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {userEmail ?? "—"}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Sign out */}
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer gap-2 mx-1 mb-1"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default SignOutButton; 