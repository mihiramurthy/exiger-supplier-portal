import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CatalogSearchBarProps {
    keyword: string;
    onKeywordChange: (value: string) => void;
    idSearch: string;
    onIdSearchChange: (value: string) => void;
    resultCount?: number;
    filtersActive?: boolean;
    onClearFilters?: () => void;
}

export function CatalogSearchBar({
    keyword,
    onKeywordChange,
    idSearch,
    onIdSearchChange,
    resultCount,
    filtersActive,
    onClearFilters,
}: CatalogSearchBarProps) {
    return (
        <div className="flex flex-col gap-1 pt-1">
            <div className="flex items-center gap-2">
                {/* keyword search */}
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                        type="text"
                        placeholder="Search parts, clients, products…"
                        value={keyword}
                        onChange={(e) => onKeywordChange(e.target.value)}
                        className="pl-8"
                    />
                </div>

                {/* part ID search */}
                <div className="relative w-52">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                        type="text"
                        placeholder="Search by part ID…"
                        value={idSearch}
                        onChange={(e) => onIdSearchChange(e.target.value)}
                        className="pl-8"
                    />
                </div>

                {/* filter icon (add filter functionality later) */}
                <Button
                    variant="outline"
                    size="icon"
                    title="Filters (coming soon)"
                    onClick={() => {
                        /* TODO: open filter panel */
                    }}
                >
                    <SlidersHorizontal className="h-4 w-4" />
                </Button>
            </div>

            {/* active filter summary */}
            {filtersActive && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                        {resultCount} result{resultCount !== 1 ? "s" : ""}
                    </span>
                    <button
                        onClick={onClearFilters}
                        className="underline hover:text-foreground transition-colors"
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </div>
    );
}
