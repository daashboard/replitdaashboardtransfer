import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, DollarSign, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useLifetimePrice } from "@/hooks/useLifetimePrice";
import {
  LIFETIME_ACCESS_PRICE,
  calculateRoi,
  formatMoney,
  formatPercent,
  formatPrice,
} from "@/lib/pricing";

const SAMPLE_SAVINGS = 1000;

export const PricingManager = () => {
  const { price, loading, publish } = useLifetimePrice();
  const [draft, setDraft] = useState("");
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!loading) setDraft(price.toFixed(2));
  }, [loading, price]);

  const parsed = parseFloat(draft);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const preview = calculateRoi(SAMPLE_SAVINGS, valid ? parsed : price);
  const dirty = valid && parsed.toFixed(2) !== price.toFixed(2);

  const handlePublish = async () => {
    if (!valid) {
      toast.error("Enter a price greater than $0.00");
      return;
    }
    setPublishing(true);
    try {
      await publish(Number(parsed.toFixed(2)));
      toast.success(`Published ${formatPrice(parsed)} lifetime price`, {
        description: "The pricing card and Stripe checkout now use this amount.",
      });
    } catch (err: any) {
      console.error("Publish price error:", err);
      toast.error("Couldn't publish the new price. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card overflow-hidden">
        <CardHeader className="glass-card-header">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Pricing Card
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          <div className="space-y-2 max-w-xs">
            <Label htmlFor="lifetime-price">Lifetime access price (USD)</Label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">$</span>
              <Input
                id="lifetime-price"
                type="number"
                min={0.5}
                step={0.5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => {
                  const v = parseFloat(draft);
                  if (Number.isFinite(v)) setDraft(v.toFixed(2));
                }}
                placeholder="0.00"
                className="text-right font-semibold"
                disabled={loading}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Currently published: <span className="font-semibold">{formatPrice(price)}</span>
              {" · "}Default: {formatPrice(LIFETIME_ACCESS_PRICE)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2 max-w-sm">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Live preview (based on {formatMoney(SAMPLE_SAVINGS)} savings)
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Price shown</span>
              <span className="font-semibold">{formatPrice(valid ? parsed : price)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Net profit</span>
              <span className="font-semibold">{formatMoney(preview.netGain)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">ROI</span>
              <span className="font-semibold">{formatPercent(preview.roiPercent)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Multiple</span>
              <span className="font-semibold">{preview.multiple}x</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={handlePublish} disabled={publishing || !dirty}>
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Publish price
            </Button>
            <Button
              variant="ghost"
              onClick={() => setDraft(price.toFixed(2))}
              disabled={!dirty || publishing}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Publishing updates the price everywhere it appears (homepage pricing card,
            upgrade page, paywalls) and the amount charged at checkout.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
