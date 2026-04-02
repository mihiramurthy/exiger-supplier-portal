import * as React from "react";

import { cn } from "@/lib/utils";
import { XIcon } from "lucide-react";

function Input({ className, type, ref: externalRef, ...props }: React.ComponentProps<"input">) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Merge our internal ref with any external ref (e.g. from RHF's register())
  const mergedRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      (inputRef as React.RefObject<HTMLInputElement | null>).current = node;
      if (typeof externalRef === "function") externalRef(node);
      else if (externalRef) (externalRef as React.RefObject<HTMLInputElement | null>).current = node;
    },
    [externalRef]
  );

  const [hasValue, setHasValue] = React.useState(
    () => Boolean(props.value ?? props.defaultValue ?? "")
  );

  React.useEffect(() => {
    if (inputRef.current?.value) setHasValue(true);
  }, []);

  React.useEffect(() => {
    if (props.value !== undefined) setHasValue(Boolean(props.value));
  }, [props.value]);

  function handleClear() {
    if (!inputRef.current) return;
    inputRef.current.value = "";
    setHasValue(false);
    props.onChange?.({
      target: inputRef.current,
      currentTarget: inputRef.current,
    } as React.ChangeEvent<HTMLInputElement>);
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(e.target.value.length > 0);
    props.onChange?.(e);
  };

  return (
    <div className="relative h-9 w-full min-w-0">
    <input
      ref={mergedRef}
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-background border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-primary focus-visible:ring-primary/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
      onChange={handleChange}
    />
    {hasValue && (
      <button
        type="button"
        className="ring-offset-background focus:ring-ring data-[state=open]:bg-primary data-[state=open]:text-muted-foreground absolute top-2.5 right-2.5 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer"
        onClick={handleClear}
      >
        <XIcon />
      </button>
    )}
    </div>
  );
}

export { Input };
