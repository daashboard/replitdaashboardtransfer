import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "primary" | "gold" | "pink" | "blue" | "green";
  tooltip?: string;
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
  tooltip,
  className,
}: KPICardProps) {
  const variantStyles = {
    default: {
      card: "bg-card",
      icon: "bg-secondary text-foreground",
      value: "text-foreground",
    },
    primary: {
      card: "bg-primary text-primary-foreground",
      icon: "bg-primary-foreground/20 text-primary-foreground",
      value: "text-primary-foreground",
    },
    blue: {
      card: "bg-card",
      icon: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
      value: "text-foreground",
    },
    gold: {
      card: "bg-card",
      icon: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
      value: "text-foreground",
    },
    green: {
      card: "bg-card",
      icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
      value: "text-foreground",
    },
    pink: {
      card: "bg-card",
      icon: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400",
      value: "text-foreground",
    },
  };

  const styles = variantStyles[variant];

  return (
    <Card className={cn("border shadow-sm rounded-xl sm:rounded-2xl overflow-hidden card-hover", styles.card, className)}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          <div className={cn("p-2 sm:p-2.5 rounded-lg sm:rounded-xl", styles.icon)}>
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          {trend && (
            <span
              className={cn(
                "text-xs font-medium px-2 py-1 rounded-full",
                trend.isPositive
                  ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
              )}
            >
              {trend.isPositive ? "+" : ""}{trend.value}%
            </span>
          )}
        </div>

        <div className="space-y-0.5 sm:space-y-1">
          <div className="flex items-center gap-1.5">
            <p className={cn("text-[10px] sm:text-xs font-medium uppercase tracking-wider opacity-70", 
              variant === "primary" ? "text-primary-foreground/70" : "text-muted-foreground"
            )}>
              {title}
            </p>
            {tooltip && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className={cn(
                      "h-3 w-3 sm:h-3.5 sm:w-3.5 cursor-help",
                      variant === "primary" ? "text-primary-foreground/50" : "text-muted-foreground/50"
                    )} />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-sm">
                    {tooltip}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <p className={cn("text-2xl sm:text-3xl font-bold tracking-tight", styles.value)}>
            {value}
          </p>
          {subtitle && (
            <p className={cn("text-xs sm:text-sm", 
              variant === "primary" ? "text-primary-foreground/70" : "text-muted-foreground"
            )}>
              {subtitle}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}