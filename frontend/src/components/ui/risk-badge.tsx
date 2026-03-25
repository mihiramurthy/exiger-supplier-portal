import * as React from "react";
import { cn } from "@/lib/utils";

export type RiskLevel = "High" | "Medium" | "Low" | "None";

const DOT_CLASSES: Record<RiskLevel, string> = {
    High: "bg-red-500",
    Medium: "bg-yellow-400",
    Low: "bg-green-500",
    None: "bg-gray-300",
};

interface RiskBadgeProps {
    level: RiskLevel;
    className?: string;
}

function RiskBadge({ level, className }: RiskBadgeProps) {
    return (
        <span className={cn("flex items-center gap-1.5", className)}>
            <span
                className={cn(
                    "inline-block h-2.5 w-2.5 rounded-full shrink-0",
                    DOT_CLASSES[level]
                )}
            />
            <span className="text-sm font-medium">{level}</span>
        </span>
    );
}

export { RiskBadge };
