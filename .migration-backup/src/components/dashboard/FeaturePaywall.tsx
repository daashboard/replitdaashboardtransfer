import { Ban } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLifetimePrice } from "@/hooks/useLifetimePrice";

interface FeaturePaywallProps {
  featureName: string;
  description?: string;
  compact?: boolean;
}

export const FeaturePaywall = ({
  featureName,
  description,
  compact = false,
}: FeaturePaywallProps) => {
  const { priceLabel } = useLifetimePrice();
  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 dark:bg-amber-900/10 dark:border-amber-800/40 ${
        compact ? "p-3" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
          <Ban className="h-4 w-4 text-amber-700 dark:text-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">
            {featureName} is a premium feature
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {description ??
              `Pay one-time ${priceLabel} for lifetime access to unlock ${featureName} and every other premium tool.`}
          </p>
        </div>
      </div>
      <Button asChild size="sm" className="w-full sm:w-auto sm:self-start rounded-lg">
        <Link to="/upgrade">Upgrade for {priceLabel}</Link>
      </Button>
    </div>
  );
};
