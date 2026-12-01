import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { FeaturePaywall } from "./FeaturePaywall";

interface PremiumFeatureGateProps {
  children: ReactNode;
  featureName: string;
  description: string;
}

export function PremiumFeatureGate({
  children,
  featureName,
  description,
}: PremiumFeatureGateProps) {
  const { hasPurchased, loading } = useHasPurchased();

  if (loading) {
    return (
      <DashboardLayout>
        <div
          className="flex min-h-[40vh] items-center justify-center text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          Checking premium access…
        </div>
      </DashboardLayout>
    );
  }

  if (!hasPurchased) {
    return (
      <DashboardLayout>
        <div className="mx-auto w-full max-w-3xl p-4 sm:p-6 lg:p-8">
          <FeaturePaywall
            featureName={featureName}
            description={description}
          />
        </div>
      </DashboardLayout>
    );
  }

  return <>{children}</>;
}