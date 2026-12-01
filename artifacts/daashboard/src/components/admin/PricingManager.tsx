import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Ticket } from "lucide-react";

export const PricingManager = () => {
  return (
    <div className="space-y-6">
      <Card className="glass-card overflow-hidden">
        <CardHeader className="glass-card-header">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Ticket className="h-4 w-4" />
            Access program
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          <div className="rounded-xl border border-border bg-muted/40 p-4 max-w-xl">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Beta access
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Access is managed through beta applications and access tokens.
              Historical completed purchases remain recognized as entitled access.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
