import { Button } from "@/components/ui/button";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

interface AlphabetFilterProps {
    sortAlpha: boolean;
    onToggleSort: () => void;
    activeLetter: string | null;
    onLetterClick: (letter: string) => void;
}

export function AlphabetFilter({
    sortAlpha,
    onToggleSort,
    activeLetter,
    onLetterClick,
}: AlphabetFilterProps) {
    return (
        <div className="flex items-center gap-2 flex-wrap pt-1">
            <Button
                variant={sortAlpha ? "default" : "outline"}
                size="sm"
                onClick={onToggleSort}
                title="Sort A→Z"
            >
                A-Z
            </Button>

            <div className="h-4 w-px bg-border" />

            {LETTERS.map((letter) => (
                <button
                    key={letter}
                    onClick={() => onLetterClick(letter)}
                    className={`rounded px-1.5 py-0.5 text-sm font-medium transition-colors ${activeLetter === letter
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                >
                    {letter}
                </button>
            ))}
        </div>
    );
}
