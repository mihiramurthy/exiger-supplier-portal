import React from "react";
import { LogOut, Settings, Sun, Moon, Monitor, Check, UserCircle, ChevronDown } from "lucide-react";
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
import { useTheme } from "@/contexts/themeProvider";
import { useNavigate } from "react-router-dom";

function SignOutButton({ className, ...props }: React.ComponentProps<"button">) {
  const { relationships } = useCompany();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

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
          className={cn("flex items-center gap-2 w-full justify-between px-3 h-9", className)}
          {...props}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/15 text-primary text-[11px] font-semibold shrink-0 select-none">
              {initial ? initial : <UserCircle className="w-4 h-4 opacity-40" />}
            </span>
            <span className="text-sm font-medium truncate">{displayName}</span>
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0 ml-1" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" side="top" sideOffset={8} className="w-64">
        {/* User info header */}
        <DropdownMenuLabel className="font-normal py-3 px-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/15 text-primary text-base font-semibold shrink-0 select-none">
              {initial ? initial : <UserCircle className="w-5 h-5 opacity-40" />}
            </span>
            <div className="flex flex-col min-w-0">
              <p className="text-sm font-semibold leading-tight truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{userEmail ?? "—"}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Appearance */}
        <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-1.5">
          Appearance
        </DropdownMenuLabel>
        <DropdownMenuItem className="cursor-pointer gap-2 mx-1" onClick={() => setTheme("light")}>
          <Sun className="w-4 h-4" />
          Light mode
          {theme === "light" && <Check className="w-3.5 h-3.5 ml-auto" />}
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2 mx-1" onClick={() => setTheme("dark")}>
          <Moon className="w-4 h-4" />
          Dark mode
          {theme === "dark" && <Check className="w-3.5 h-3.5 ml-auto" />}
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2 mx-1" onClick={() => setTheme("system")}>
          <Monitor className="w-4 h-4" />
          Use device setting
          {theme === "system" && <Check className="w-3.5 h-3.5 ml-auto" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Settings */}
        <DropdownMenuItem
          className="cursor-pointer gap-2 mx-1 mt-1"
          onClick={() => navigate("/settings")}
        >
          <Settings className="w-4 h-4" />
          Settings
        </DropdownMenuItem>

        {/* Sign out */}
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer gap-2 mx-1 mb-1"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default SignOutButton;
