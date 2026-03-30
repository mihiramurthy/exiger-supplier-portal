"use client";
import React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sparkles, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeMode = "light" | "dark" | "night" | "system";

interface ThemeButtonProps {
  mode?: ThemeMode;
  className?: string;
}

const ThemeButton: React.FC<ThemeButtonProps> = ({ mode = "system", className }) => {
  const { setTheme } = useTheme();

  const handleClick = () => setTheme(mode);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "w-8 h-8 cursor-pointer text-primary hover:text-primary/75 transition-colors",
        className
      )}
      aria-label={`Set ${mode} theme`}
    >
      {mode === "light" && <Sun size={16} className="inline-block" />}
      {mode === "dark" && <Moon size={16} className="inline-block" />}
      {mode === "night" && <Sparkles size={16} className="inline-block" />}
      {mode === "system" && <Monitor size={16} className="inline-block" />}
    </button>
  );
};

export default ThemeButton;
