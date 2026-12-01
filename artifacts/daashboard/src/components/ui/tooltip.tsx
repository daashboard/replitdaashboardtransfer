import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className,
    )}
    {...props}
  />
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

/**
 * Mobile-friendly Tooltip: uses native hover tooltip on desktop,
 * switches to a Popover (tap to open, tap outside to dismiss) on touch devices.
 * 
 * Usage stays the same:
 * <Tooltip>
 *   <TooltipTrigger>...</TooltipTrigger>
 *   <TooltipContent>...</TooltipContent>
 * </Tooltip>
 */
const Tooltip = ({
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Root>) => {
  const [isTouchDevice, setIsTouchDevice] = React.useState(false);

  React.useEffect(() => {
    // Detect touch capability once on mount
    setIsTouchDevice(
      "ontouchstart" in window || navigator.maxTouchPoints > 0
    );
  }, []);

  // On touch devices, render as a Popover for tap-to-open + tap-outside-to-dismiss
  if (isTouchDevice) {
    return <TouchTooltip {...props}>{children}</TouchTooltip>;
  }

  // On desktop, use native Radix tooltip (hover behavior)
  return (
    <TooltipPrimitive.Root {...props}>
      {children}
    </TooltipPrimitive.Root>
  );
};

/**
 * TouchTooltip: Adapts Tooltip children (TooltipTrigger + TooltipContent)
 * into a Popover with tap-to-toggle and tap-outside-to-dismiss.
 */
const TouchTooltip = ({
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Root>) => {
  const [open, setOpen] = React.useState(false);

  // Extract TooltipTrigger and TooltipContent from children
  const triggerChild = React.Children.toArray(children).find(
    (child) => React.isValidElement(child) && child.type === TooltipTrigger
  ) as React.ReactElement | undefined;

  const contentChild = React.Children.toArray(children).find(
    (child) => React.isValidElement(child) && child.type === TooltipContent
  ) as React.ReactElement | undefined;

  // If structure doesn't match, fall back to native tooltip
  if (!triggerChild || !contentChild) {
    return (
      <TooltipPrimitive.Root {...props}>
        {children}
      </TooltipPrimitive.Root>
    );
  }

  const contentProps = contentChild.props as React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        {(triggerChild.props as any).asChild
          ? (triggerChild.props as { children: React.ReactNode }).children
          : <span>{(triggerChild.props as { children: React.ReactNode }).children}</span>
        }
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={contentProps.side || "top"}
          sideOffset={contentProps.sideOffset ?? 4}
          className={cn(
            "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            contentProps.className,
          )}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {contentProps.children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
