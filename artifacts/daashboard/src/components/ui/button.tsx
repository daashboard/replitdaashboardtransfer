import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button system — "Soft Precision Utility"
 * Single source of truth for every button in the app.
 *
 * Hierarchy:
 *   default      → main CTA / submit (one per view)        bg-primary
 *   secondary    → supporting action                       bg-secondary (slate-100)
 *   outline      → neutral action on white                 border + white
 *   ghost        → tertiary / toolbar / icon               transparent → slate-100 hover
 *   destructive  → delete / irreversible                   soft red → solid red hover
 *   link         → inline navigation                       blue underline-on-hover
 *
 * Sizes share a vertical rhythm: sm 32, default 40, lg 48, icon 40.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-border bg-background text-foreground hover:bg-secondary hover:border-slate-300",
        ghost:
          "text-muted-foreground hover:bg-secondary hover:text-foreground",
        destructive:
          "border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground hover:border-destructive",
        link:
          "h-auto p-0 text-primary underline-offset-4 hover:underline hover:text-primary/80 active:scale-100",
      },
      size: {
        default: "h-10 px-4 text-sm",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-sm",
        icon: "h-10 w-10",
      },
    },
    compoundVariants: [
      // Link ignores size paddings/heights
      { variant: "link", size: "default", class: "h-auto px-0" },
      { variant: "link", size: "sm", class: "h-auto px-0 text-xs" },
      { variant: "link", size: "lg", class: "h-auto px-0 text-base" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
