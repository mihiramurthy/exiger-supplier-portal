import { ChevronDown } from "lucide-react";
import { TypeaheadSelect, TypeaheadOption } from "./TypeaheadSelect";

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  typeahead = false,
  searchPlaceholder,
  emptyMessage,
}: {
  label: string;
  value: string;
  options: TypeaheadOption[];
  onChange: (v: string) => void;
  typeahead?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
}) {
  return (
    <label className="space-y-2">
      <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      {typeahead ? (
        <TypeaheadSelect ariaLabel={label} value={value} options={options} searchPlaceholder={searchPlaceholder} emptyMessage={emptyMessage} onChange={onChange} />
      ) : (
        <div className="relative">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-4 pr-11 text-sm font-medium text-foreground shadow-sm outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30"
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      )}
    </label>
  );
}
