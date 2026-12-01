import * as React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const NOT_FOUND = "Not Found";

export const isNotFound = (v: string | null | undefined) =>
  (v ?? "").trim().toLowerCase() === NOT_FOUND.toLowerCase();

/** Returns null if the value is "Not Found" or empty; otherwise the trimmed value. */
export const cleanNotFound = (v: string | null | undefined): string | null => {
  const s = (v ?? "").trim();
  if (!s || isNotFound(s)) return null;
  return s;
};

interface NotFoundInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  /** Optional label for the toast/tooltip context; not rendered. */
  fieldLabel?: string;
}

/**
 * Input that flags "Not Found" auto-fill values in amber and makes overriding trivial:
 * - Amber background + icon while value === "Not Found"
 * - Click "Edit" (or the input itself) to clear and type your own value
 * - Manually entered values inherit the app's default emerald "filled" style,
 *   giving clear visual confirmation your override will persist on Save
 */
export const NotFoundInput = React.forwardRef<HTMLInputElement, NotFoundInputProps>(
  ({ value, onChange, className, placeholder, ...props }, ref) => {
    const notFound = isNotFound(value);

    const clear = () => onChange("");

    return (
      <div className="relative">
        <Input
          ref={ref}
          {...props}
          value={value}
          placeholder={placeholder}
          onFocus={(e) => {
            if (isNotFound(e.currentTarget.value)) onChange("");
            props.onFocus?.(e);
          }}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            notFound &&
              "!bg-amber-50 dark:!bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 italic pr-16",
            className,
          )}
          aria-invalid={notFound || undefined}
        />
        {notFound && (
          <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 mr-0.5" aria-hidden />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-amber-700 hover:text-amber-900 hover:bg-amber-100 dark:text-amber-300"
              onClick={clear}
              title="Clear and enter your own value"
              aria-label="Clear Not Found and enter value"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
        {!notFound && value && (
          <button
            type="button"
            onClick={clear}
            className="absolute inset-y-0 right-2 my-auto h-6 w-6 flex items-center justify-center rounded text-muted-foreground/70 hover:text-foreground hover:bg-secondary opacity-0 focus:opacity-100 group-hover:opacity-100"
            tabIndex={-1}
            aria-label="Clear field"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    );
  },
);
NotFoundInput.displayName = "NotFoundInput";
