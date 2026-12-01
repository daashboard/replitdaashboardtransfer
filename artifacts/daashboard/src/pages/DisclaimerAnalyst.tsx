import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Shield } from "lucide-react";
import { DisclaimerAnalystPanel } from "@/components/dashboard/DisclaimerAnalystPanel";
import { useSEO } from "@/hooks/useSEO";

export default function DisclaimerAnalyst() {
  useSEO({
    title: "Dealer Disclaimer Analyst | Average Auto Shopper",
    description:
      "Upload dealership ad proof or paste fine print and let daash analyze it for hidden fees, stacked rebates, and bait-and-switch tactics.",
  });

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Shield className="h-7 w-7 text-primary" />
            Dealer Disclaimer Analyst
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload a screenshot or mailer photo as proof, or paste the fine print. Daash reviews legible disclaimer text for hidden fees and deceptive tactics.
          </p>
        </div>

        <DisclaimerAnalystPanel height="calc(100vh - 22rem)" />
      </div>
    </DashboardLayout>
  );
}
