import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Info, ExternalLink, TrendingDown, TrendingUp, Loader2, Search, Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AiAvailabilityNotice } from "./AiAvailabilityNotice";
import { isAiAvailabilityError } from "@/lib/aiAvailability";

interface VinPriceCapture {
  id: string;
  vin: string;
  listing_url: string | null;
  msrp: number | null;
  rebates_total: number | null;
  discounts_total: number | null;
  selling_price: number | null;
  disclaimer_text: string | null;
  price_breakdown: Record<string, unknown>;
  is_listed: boolean;
  captured_at: string;
}

interface VinPriceTrackerProps {
  vehicleProfileId: string;
  listingUrl: string | null;
  vinTrackingEnabled: boolean;
  onTrackingToggle: (enabled: boolean) => void;
  onListingUrlChange: (url: string) => Promise<void>;
  onListingUrlClear?: () => Promise<void>;
}

export function VinPriceTracker({
  vehicleProfileId,
  listingUrl,
  vinTrackingEnabled,
  onTrackingToggle,
  onListingUrlChange,
  onListingUrlClear,
}: VinPriceTrackerProps) {
  const [captures, setCaptures] = useState<VinPriceCapture[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<unknown>(null);
  const [urlInput, setUrlInput] = useState(listingUrl || "");
  const [savingUrl, setSavingUrl] = useState(false);

  useEffect(() => {
    setUrlInput(listingUrl || "");
  }, [listingUrl]);

  useEffect(() => {
    fetchCaptures();
  }, [vehicleProfileId]);

  const fetchCaptures = async () => {
    try {
      const { data, error } = await supabase
        .from("vin_price_captures")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .order("captured_at", { ascending: true });

      if (error) throw error;
      setCaptures((data as unknown as VinPriceCapture[]) || []);
    } catch (error) {
      console.error("Error fetching VIN captures:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      toast.error("Please enter a listing URL");
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }
    setSavingUrl(true);
    try {
      await onListingUrlChange(trimmed);
      toast.success("Listing URL saved");
    } catch (error) {
      toast.error("Failed to save listing URL", { description: String(error) });
    } finally {
      setSavingUrl(false);
    }
  };

  const handleResetTracking = async () => {
    try {
      const { error } = await supabase
        .from("vin_price_captures")
        .delete()
        .eq("vehicle_profile_id", vehicleProfileId);
      if (error) throw error;
      setCaptures([]);
      setUrlInput("");
      onTrackingToggle(false);
      await onListingUrlClear?.();
      toast.success("Tracking reset successfully");
    } catch (error) {
      console.error("Error resetting tracking:", error);
      toast.error("Failed to reset tracking");
    }
  };

  const handleManualSearch = async () => {
    if (!listingUrl) {
      toast.error("Please save a dealer listing URL first");
      return;
    }
    setAvailabilityError(null);
    setSearching(true);
    try {
      const { data, error } = await supabase.functions.invoke("vin-price-tracker", {
        body: { vehicle_profile_id: vehicleProfileId },
      });

      if (error) throw error;
      toast.success("VIN price search completed");
      await fetchCaptures();
    } catch (error) {
      console.error("Error running manual search:", error);
      if (isAiAvailabilityError(error)) {
        setAvailabilityError(error);
        return;
      }
      toast.error("Failed to search VIN price");
    } finally {
      setSearching(false);
    }
  };

  const handleDeleteCapture = async (captureId: string) => {
    try {
      const { error } = await supabase
        .from("vin_price_captures")
        .delete()
        .eq("id", captureId);
      if (error) throw error;
      setCaptures((prev) => prev.filter((c) => c.id !== captureId));
      toast.success("Capture deleted");
    } catch (error) {
      console.error("Error deleting capture:", error);
      toast.error("Failed to delete capture");
    }
  };

  const handleDeleteAllCaptures = async () => {
    try {
      const { error } = await supabase
        .from("vin_price_captures")
        .delete()
        .eq("vehicle_profile_id", vehicleProfileId);
      if (error) throw error;
      setCaptures([]);
      toast.success("All captures deleted");
    } catch (error) {
      console.error("Error deleting captures:", error);
      toast.error("Failed to delete captures");
    }
  };

  const handleToggle = async (checked: boolean) => {
    if (checked && !listingUrl) {
      toast.error("Please save a dealer listing URL first");
      return;
    }
    onTrackingToggle(checked);
  };

  const latestCapture = captures.length > 0 ? captures[captures.length - 1] : null;

  const chartData = useMemo(() => {
    return captures
      .filter((c) => c.selling_price != null)
      .map((c) => ({
        date: new Date(c.captured_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        price: c.selling_price,
      }));
  }, [captures]);

  const chartConfig = {
    price: {
      label: "Selling Price",
      color: "hsl(var(--primary))",
    },
  };

  const priceChange = useMemo(() => {
    const priced = captures.filter((c) => c.selling_price != null);
    if (priced.length < 2) return null;
    const first = priced[0].selling_price!;
    const last = priced[priced.length - 1].selling_price!;
    return last - first;
  }, [captures]);

  return (
    <div>
      <div className="flex flex-row items-center justify-between space-y-0 pb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
           <Search className="h-4 w-4" />
           Listing Price Tracker
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                 <p>
                   Scrapes the dealer listing URL daily at 8am ET for the current price.
                   Tracking stops automatically when the listing is no longer found.
                 </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </h3>
        <div className="flex items-center gap-2">
          <Label htmlFor="vin-tracking" className="text-sm text-muted-foreground">
            Daily Tracking
          </Label>
          <Switch
            id="vin-tracking"
            checked={vinTrackingEnabled}
            onCheckedChange={handleToggle}
          />
        </div>
      </div>
      <div className="space-y-6">
        {/* Status Badge */}
        {latestCapture && (
          <div className="flex items-center gap-2">
            <Badge variant={latestCapture.is_listed ? "default" : "destructive"} className="text-xs">
              {latestCapture.is_listed ? "Listed" : "No Longer Listed"}
            </Badge>
          </div>
        )}

        {/* Listing URL Input */}
        <div className="space-y-2">
          <Label htmlFor="listing-url" className="text-sm font-medium flex items-center gap-1.5">
            <Link2 className="h-4 w-4" />
            Dealer Listing URL
          </Label>
          <div className="flex gap-2">
            <Input
              id="listing-url"
              type="url"
              placeholder="https://www.dealer.com/vehicle/vin123..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline" size="sm" onClick={handleSaveUrl} disabled={savingUrl} className="shrink-0">
              {savingUrl ? "Saving..." : "Save"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Paste the direct link to the vehicle listing on the dealer's website.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualSearch}
            disabled={searching || !listingUrl}
            className="rounded-lg"
          >
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin mr-1" />
            ) : (
              <Search className="h-4 w-4 mr-1" />
            )}
            Search Now
          </Button>

          {(listingUrl || captures.length > 0) && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive rounded-lg">
                  Reset Tracking
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset VIN tracking?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will clear the listing URL, disable daily tracking, and delete all price capture history. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetTracking} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {availabilityError !== null && (
          <AiAvailabilityNotice
            error={availabilityError}
            feature="VIN Price Tracker"
            onRetry={() => void handleManualSearch()}
            retrying={searching}
          />
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : captures.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground mb-3">
              No price captures yet. Add the dealer listing URL and click "Search Now" to start.
            </p>
          </div>
        ) : (
          <>
            {/* Price Chart */}
            {chartData.length > 1 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium">Daily Price History</h4>
                  {priceChange !== null && (
                    <div className="flex items-center gap-1 text-sm">
                      {priceChange < 0 ? (
                        <TrendingDown className="h-4 w-4 text-emerald-500" />
                      ) : priceChange > 0 ? (
                        <TrendingUp className="h-4 w-4 text-red-500" />
                      ) : null}
                      <span className={priceChange < 0 ? "text-emerald-500" : priceChange > 0 ? "text-red-500" : "text-muted-foreground"}>
                        {priceChange > 0 ? "+" : ""}${Math.abs(priceChange).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" className="text-xs" tick={{ fontSize: 11 }} />
                    <YAxis
                      tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                      className="text-xs"
                      tick={{ fontSize: 11 }}
                      width={50}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => [`$${Number(value).toLocaleString()}`, "Selling Price"]}
                        />
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ChartContainer>
              </div>
            )}

            {/* Latest Capture Details */}
            {latestCapture && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Latest Capture</h4>
                  <span className="text-xs text-muted-foreground">
                    {new Date(latestCapture.captured_at).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZoneName: "short",
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {latestCapture.msrp != null && (
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">MSRP</p>
                      <p className="text-sm font-semibold">${latestCapture.msrp.toLocaleString()}</p>
                    </div>
                  )}
                  {latestCapture.discounts_total != null && latestCapture.discounts_total > 0 && (
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Discounts</p>
                      <p className="text-sm font-semibold text-emerald-600">-${latestCapture.discounts_total.toLocaleString()}</p>
                    </div>
                  )}
                  {latestCapture.rebates_total != null && latestCapture.rebates_total > 0 && (
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Rebates</p>
                      <p className="text-sm font-semibold text-emerald-600">-${latestCapture.rebates_total.toLocaleString()}</p>
                    </div>
                  )}
                  {latestCapture.selling_price != null && (
                    <div className="bg-primary/10 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Selling Price</p>
                      <p className="text-sm font-bold">${latestCapture.selling_price.toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {latestCapture.listing_url && (
                  <a
                    href={latestCapture.listing_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Dealer Listing
                  </a>
                )}

                {latestCapture.disclaimer_text && latestCapture.is_listed && latestCapture.selling_price != null && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">Disclaimer</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{latestCapture.disclaimer_text}</p>
                  </div>
                )}
              </div>
            )}

            {/* Capture History */}
            {captures.length >= 1 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium">Capture History ({captures.length})</h4>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive h-7 px-2 text-xs">
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete All
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete all captures?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete all {captures.length} price captures for this VIN. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteAllCaptures} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete All
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {[...captures].reverse().map((capture) => (
                    <div
                      key={capture.id}
                      className="flex items-center justify-between text-sm bg-secondary/20 rounded-lg px-3 py-2"
                    >
                      <span className="text-xs text-muted-foreground">
                        {new Date(capture.captured_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                      <div className="flex items-center gap-2">
                        {capture.selling_price != null ? (
                          <span className="font-medium">${capture.selling_price.toLocaleString()}</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                        {capture.is_listed && capture.selling_price != null && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Listed
                          </Badge>
                        )}
                        {!capture.is_listed && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                            Unlisted
                          </Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteCapture(capture.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
