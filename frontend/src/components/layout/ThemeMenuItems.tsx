"use client";

import * as React from "react";
import { Laptop, Moon, Sparkles, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import {
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";

type AppTheme = "light" | "dark" | "night" | "system";

const themeOptions: Array<{
  value: AppTheme;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "light",
    label: "Light mode",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark mode",
    icon: Moon,
  },
  {
    value: "night",
    label: "Night mode",
    icon: Sparkles,
  },
  {
    value: "system",
    label: "Use device setting",
    icon: Laptop,
  },
];

export function ThemeMenuItems() {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const selectedTheme = mounted ? ((theme as AppTheme | undefined) ?? "system") : "system";

  return (
    <div className="space-y-1 px-1 py-1">
      <DropdownMenuLabel className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Appearance
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={selectedTheme}
        onValueChange={(value) => setTheme(value as AppTheme)}
      >
        {themeOptions.map((option) => {
          const Icon = option.icon;

          return (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="items-center gap-3 rounded-lg px-3 py-2 pl-9"
            >
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">{option.label}</span>
            </DropdownMenuRadioItem>
          );
        })}
      </DropdownMenuRadioGroup>
    </div>
  );
}
