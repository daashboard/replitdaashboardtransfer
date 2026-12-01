import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Car, Plus, X, ExternalLink, Sparkles, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import { useDealerships } from "@/hooks/useDealerships";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { NotFoundInput, cleanNotFound, isNotFound } from "@/components/dashboard/NotFoundInput";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

const NewVehicleProfile = () => {
  const navigate = useNavigate();
  const { profiles, createProfile } = useVehicleProfiles();
  const { dealerships, createDealership } = useDealerships();
  const { user, loading } = useAuth();
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoDealershipId, setAutoDealershipId] = useState<string | null>(null);

  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    condition: "new",
    acquisition_type: "finance",
    model_year: String(new Date().getFullYear()),
    make: "",
    model: "",
    trim: "",
    stock_number: "",
    vin: "",
    dealer_listing_url: "",
    exterior_color: "",
    interior_color: "",
    drivetrain: "",
    transmission: "",
    engine: "",
    fuel_efficiency: "",
    wants: "",
    needs: "",
    dealership_name: "",
    dealership_address: "",
    dealership_city: "",
    dealership_state: "",
    salesperson_name: "",
    salesperson_phone: "",
    salesperson_email: "",
    trade_in_vehicle: "",
    trade_in_value: "",
    notes: "",
  });
  const [nameAutoFilled, setNameAutoFilled] = useState(true);

  const [valuationLinks, setValuationLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      navigate("/sign-in", { replace: true });
    }
  }, [user, loading, navigate]);

  // Cap free users at 1 vehicle profile
  useEffect(() => {
    if (loading || purchaseLoading) return;
    if (!user) return;
    if (!hasPurchased && profiles.length >= 1) {
      toast.info("Free accounts can save 1 vehicle profile", {
        description: "Upgrade to add unlimited vehicles.",
      });
      navigate("/upgrade");
    }
  }, [user, loading, purchaseLoading, hasPurchased, profiles.length, navigate]);


  // Prefill dealership state from the user's most recently added dealership.
  useEffect(() => {
    if (dealerships.length > 0 && !formData.dealership_state) {
      const recent = dealerships[0];
      if (recent?.state) {
        setFormData((prev) =>
          prev.dealership_state ? prev : { ...prev, dealership_state: recent.state! }
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealerships]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("Please enter a profile name");
      return;
    }

    setIsSubmitting(true);

    const { error } = await createProfile({
      name: formData.name,
      condition: formData.condition as "new" | "pre-owned" | null || null,
      acquisition_type: formData.acquisition_type as "lease" | "finance" | "cash" | null || null,
      model_year: formData.model_year && !/not\s*found/i.test(formData.model_year) ? parseInt(formData.model_year) : null,
      make: cleanNotFound(formData.make),
      model: cleanNotFound(formData.model),
      trim: cleanNotFound(formData.trim),
      stock_number: cleanNotFound(formData.stock_number),
      vin: cleanNotFound(formData.vin),
      wants: formData.wants || null,
      needs: formData.needs || null,
      dealership_name: cleanNotFound(formData.dealership_name),
      dealership_address: cleanNotFound(formData.dealership_address),
      dealership_city: cleanNotFound(formData.dealership_city),
      dealership_state: cleanNotFound(formData.dealership_state),
      salesperson_name: formData.salesperson_name || null,
      salesperson_phone: cleanNotFound(formData.salesperson_phone),
      salesperson_email: formData.salesperson_email || null,
      trade_in_vehicle: formData.trade_in_vehicle || null,
      trade_in_value: formData.trade_in_value ? parseFloat(formData.trade_in_value) : null,
      trade_in_valuation_notes: null,
      trade_in_payoff: null,
      valuation_links: valuationLinks.length > 0 ? valuationLinks : null,
      review_links: null,
      notes: formData.notes || null,
      test_drive_notes: null,
      image_url: null,
      current_progress: 1,
      credit_score: null,
      credit_bureau: null,
      vin_tracking_enabled: false,
      dealership_id: autoDealershipId,
      dealer_listing_url: formData.dealer_listing_url || null,
      exterior_color: cleanNotFound(formData.exterior_color),
      interior_color: cleanNotFound(formData.interior_color),
      drivetrain: cleanNotFound(formData.drivetrain),
      transmission: cleanNotFound(formData.transmission),
      engine: cleanNotFound(formData.engine),
      fuel_efficiency: cleanNotFound(formData.fuel_efficiency),
    });

    setIsSubmitting(false);

    if (error) {
      toast.error("Failed to create vehicle profile", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } else {
      toast.success(`Vehicle profile "${formData.name}" created`, {
        description: "You can now add OTD quotes, track the VIN, and build your deal.",
        duration: 5000,
      });
      navigate("/daashboard");
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // Clear lease if switching to pre-owned
      if (field === "condition" && value === "pre-owned" && prev.acquisition_type === "lease") {
        updated.acquisition_type = "";
      }
      // Track manual name edits so we stop auto-composing
      if (field === "name") {
        setNameAutoFilled(value.trim() === "");
      }
      // Auto-compose profile name from year/make/model/trim while user hasn't typed one
      if (["model_year", "make", "model", "trim"].includes(field)) {
        const shouldAuto = nameAutoFilled || prev.name.trim() === "";
        if (shouldAuto) {
          const parts = [updated.model_year, updated.make, updated.model, updated.trim]
            .map((v) => cleanNotFound(v) ?? "")
            .filter((v) => v && v.trim().length > 0);
          const composed = parts.join(" ").trim();
          if (composed) {
            updated.name = composed;
            setNameAutoFilled(true);
          }
        }
      }
      return updated;
    });
  };

  const addValuationLink = () => {
    if (!newLink.trim()) return;
    if (valuationLinks.length >= 5) {
      toast.error("Maximum of 5 valuation links allowed");
      return;
    }
    try {
      new URL(newLink);
      setValuationLinks((prev) => [...prev, newLink.trim()]);
      setNewLink("");
    } catch {
      toast.error("Please enter a valid URL");
    }
  };

  const removeValuationLink = (index: number) => {
    setValuationLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFetchDetails = async () => {
    const url = formData.dealer_listing_url.trim();
    if (!url) {
      toast.error("Paste the dealer listing URL first");
      return;
    }
    try { new URL(url); } catch {
      toast.error("Please enter a valid URL");
      return;
    }
    setIsFetchingDetails(true);
    try {
      const { data, error } = await supabase.functions.invoke("fetch-vehicle-details", {
        body: { listing_url: url },
      });
      if (error) throw error;
      const d = data?.details;
      if (!d) {
        toast.error("Couldn't extract details from that page");
        return;
      }
      const merged = {
        ...formData,
        model_year: d.model_year ? String(d.model_year) : formData.model_year || "Not Found",
        make: d.make || formData.make || "Not Found",
        model: d.model || formData.model || "Not Found",
        trim: d.trim || formData.trim || "Not Found",
        stock_number: d.stock_number || formData.stock_number || "Not Found",
        vin: d.vin || formData.vin || "Not Found",
        exterior_color: d.exterior_color || formData.exterior_color || "Not Found",
        interior_color: d.interior_color || formData.interior_color || "Not Found",
        drivetrain: d.drivetrain || formData.drivetrain || "Not Found",
        transmission: d.transmission || formData.transmission || "Not Found",
        engine: d.engine || formData.engine || "Not Found",
        fuel_efficiency: d.fuel_efficiency || formData.fuel_efficiency || "Not Found",
        // Dealership auto-fill (only overwrite when field is currently blank)
        dealership_name: formData.dealership_name || d.dealership_name || "Not Found",
        dealership_address: formData.dealership_address || d.dealership_address || "Not Found",
        dealership_city: formData.dealership_city || d.dealership_city || "Not Found",
        dealership_state: formData.dealership_state || d.dealership_state || "Not Found",
        salesperson_phone: formData.salesperson_phone || d.sales_phone || "Not Found",
      };
      // Auto-generate a profile name from year/make/model/trim if user hasn't set one
      if (!merged.name.trim()) {
        const auto = [merged.model_year, merged.make, merged.model, merged.trim]
          .filter(Boolean)
          .join(" ")
          .trim();
        if (auto) merged.name = auto;
      }
      setFormData(merged);

      // Create/find a Dealership entry from the auto-filled info and tag this profile
      if (d.dealership_name && !isNotFound(d.dealership_name)) {
        const name = String(d.dealership_name).trim();
        const city = d.dealership_city && !isNotFound(d.dealership_city) ? String(d.dealership_city).trim() : null;
        const state = d.dealership_state && !isNotFound(d.dealership_state) ? String(d.dealership_state).trim() : null;
        const existing = dealerships.find(
          (x) =>
            x.name.trim().toLowerCase() === name.toLowerCase() &&
            (x.state ?? "").trim().toLowerCase() === (state ?? "").toLowerCase(),
        );
        if (existing) {
          setAutoDealershipId(existing.id);
          toast.success(`Linked to existing dealership: ${existing.name}`);
        } else {
          const { data: newD, error: dErr } = await createDealership({
            name,
            address: d.dealership_address && !isNotFound(d.dealership_address) ? String(d.dealership_address).trim() : null,
            city,
            state,
            salesperson_name: null,
            salesperson_phone: d.sales_phone && !isNotFound(d.sales_phone) ? String(d.sales_phone).trim() : null,
            salesperson_email: null,
          });
          if (!dErr && newD) {
            setAutoDealershipId(newD.id);
            toast.success(`Added dealership: ${newD.name}`);
          }
        }
      }

      toast.success("Vehicle details pulled in — review and save");


    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to fetch vehicle details",
      );
    } finally {
      setIsFetchingDetails(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 pb-28 lg:p-8 lg:pb-28 max-w-2xl mx-auto">
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm">
          <div className="container mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">Ready when you are</p>
              <p
                className="truncate text-xs text-muted-foreground"
                aria-live="polite"
                data-testid="status-vehicle-profile-save"
              >
                {isSubmitting
                  ? "Saving your vehicle profile..."
                  : "You can save without completing every optional field."}
              </p>
            </div>
            <Button
              type="submit"
              form="new-vehicle-profile-form"
              disabled={isSubmitting}
              className="shrink-0"
              data-testid="button-save-vehicle-profile-sticky"
            >
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? "Saving..." : "Save Vehicle Profile"}
            </Button>
          </div>
        </div>

        {/* Back Link */}
        <Link
          to="/daashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to daashboard
        </Link>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Car className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">New Vehicle Profile</h1>
            <p className="text-muted-foreground">Track a vehicle you're interested in</p>
          </div>
        </div>

        <form
          id="new-vehicle-profile-form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Basic Profile Info */}
          <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
            <h2 className="font-bold mb-4">Basic Profile Information</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Profile Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Dream SUV, Daily Driver"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Select value={formData.condition} onValueChange={(v) => updateField("condition", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="pre-owned">Pre-Owned</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="acquisition_type">Acquisition Type</Label>
                    <Select value={formData.acquisition_type} onValueChange={(v) => updateField("acquisition_type", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {formData.condition !== "pre-owned" && (
                          <SelectItem value="lease">Lease</SelectItem>
                        )}
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Vehicle Details */}
            <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="font-bold mb-4">Vehicle Details</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dealer_listing_url">Dealer Listing URL</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Paste the vehicle detail page link from the dealership website to auto-fill specs.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      id="dealer_listing_url"
                      placeholder="https://www.dealer.com/inventory/..."
                      value={formData.dealer_listing_url}
                      onChange={(e) => updateField("dealer_listing_url", e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleFetchDetails}
                      disabled={isFetchingDetails}
                      className="flex-shrink-1"
                    >
                      <Sparkles className={`h-4 w-4 mr-1 ${isFetchingDetails ? "animate-auto-fill" : ""}`} />
                      {isFetchingDetails ? "Fetching..." : "Auto-fill"}
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Any spec we can't detect is marked <span className="font-medium text-amber-700 dark:text-amber-400">Not Found</span>. Click the pencil in a field to override it with your own value — only your saved text persists.
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="model_year">Year</Label>
                    <NotFoundInput
                      id="model_year"
                      type="number"
                      placeholder="2024"
                      value={formData.model_year}
                      onChange={(v) => updateField("model_year", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="make">Make</Label>
                    <NotFoundInput
                      id="make"
                      placeholder="Honda"
                      value={formData.make}
                      onChange={(v) => updateField("make", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="model">Model</Label>
                    <NotFoundInput
                      id="model"
                      placeholder="Accord"
                      value={formData.model}
                      onChange={(v) => updateField("model", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="trim">Trim</Label>
                    <NotFoundInput
                      id="trim"
                      placeholder="EX-L"
                      value={formData.trim}
                      onChange={(v) => updateField("trim", v)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="stock_number">Stock #</Label>
                    <NotFoundInput
                      id="stock_number"
                      placeholder="TJ855047"
                      value={formData.stock_number}
                      onChange={(v) => updateField("stock_number", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="vin">VIN</Label>
                    <NotFoundInput
                      id="vin"
                      placeholder="17-character VIN"
                      maxLength={17}
                      value={formData.vin}
                      onChange={(v) => updateField("vin", v.toUpperCase())}
                    />
                  </div>
                  <div>
                    <Label htmlFor="exterior_color">Exterior Color</Label>
                    <NotFoundInput
                      id="exterior_color"
                      placeholder="Crystal Black Pearl"
                      value={formData.exterior_color}
                      onChange={(v) => updateField("exterior_color", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="interior_color">Interior Color / Material</Label>
                    <NotFoundInput
                      id="interior_color"
                      placeholder="Black Leather"
                      value={formData.interior_color}
                      onChange={(v) => updateField("interior_color", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="drivetrain">Drivetrain</Label>
                    <NotFoundInput
                      id="drivetrain"
                      placeholder="AWD"
                      value={formData.drivetrain}
                      onChange={(v) => updateField("drivetrain", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="transmission">Transmission</Label>
                    <NotFoundInput
                      id="transmission"
                      placeholder="10-Speed Automatic"
                      value={formData.transmission}
                      onChange={(v) => updateField("transmission", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="engine">Engine / Battery</Label>
                    <NotFoundInput
                      id="engine"
                      placeholder="2.0L Turbo I4 / 77 kWh"
                      value={formData.engine}
                      onChange={(v) => updateField("engine", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="fuel_efficiency">Fuel Efficiency / Range</Label>
                    <NotFoundInput
                      id="fuel_efficiency"
                      placeholder="28/36 MPG or 300 mi range"
                      value={formData.fuel_efficiency}
                      onChange={(v) => updateField("fuel_efficiency", v)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Needs and Wants */}
            <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="font-bold mb-4">Needs and Wants</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="needs">Needs (Must have)</Label>
                  <Textarea
                    id="needs"
                    placeholder="AWD, safety features, good fuel economy..."
                    value={formData.needs}
                    onChange={(e) => updateField("needs", e.target.value)}
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="wants">Wants (Nice to have)</Label>
                  <Textarea
                    id="wants"
                    placeholder="Sunroof, premium audio, heated seats..."
                    value={formData.wants}
                    onChange={(e) => updateField("wants", e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Dealership Info */}
            <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="font-bold mb-4">Dealership Information</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dealership_name">Dealership Name</Label>
                    <NotFoundInput
                      id="dealership_name"
                      placeholder="ABC Motors"
                      value={formData.dealership_name}
                      onChange={(v) => updateField("dealership_name", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="dealership_address">Address</Label>
                    <NotFoundInput
                      id="dealership_address"
                      placeholder="123 Main St"
                      value={formData.dealership_address}
                      onChange={(v) => updateField("dealership_address", v)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dealership_city">City</Label>
                    <NotFoundInput
                      id="dealership_city"
                      placeholder="Los Angeles"
                      value={formData.dealership_city}
                      onChange={(v) => updateField("dealership_city", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="dealership_state">State</Label>
                    <NotFoundInput
                      id="dealership_state"
                      placeholder="CA"
                      value={formData.dealership_state}
                      onChange={(v) => updateField("dealership_state", v)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="salesperson_name">Salesperson Name</Label>
                    <Input
                      id="salesperson_name"
                      placeholder="John Smith"
                      value={formData.salesperson_name}
                      onChange={(e) => updateField("salesperson_name", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="salesperson_phone">Phone</Label>
                    <NotFoundInput
                      id="salesperson_phone"
                      placeholder="(555) 123-4567"
                      value={formData.salesperson_phone}
                      onChange={(v) => updateField("salesperson_phone", v)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="salesperson_email">Email</Label>
                    <Input
                      id="salesperson_email"
                      type="email"
                      placeholder="john@dealer.com"
                      value={formData.salesperson_email}
                      onChange={(e) => updateField("salesperson_email", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Trade-In */}
            <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="font-bold mb-4">Trade-In (Optional)</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="trade_in_vehicle">Current Vehicle</Label>
                    <Input
                      id="trade_in_vehicle"
                      placeholder="2018 Toyota Camry"
                      value={formData.trade_in_vehicle}
                      onChange={(e) => updateField("trade_in_vehicle", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="trade_in_value">Estimated Value ($)</Label>
                    <Input
                      id="trade_in_value"
                      type="number"
                      placeholder="15000"
                      value={formData.trade_in_value}
                      onChange={(e) => updateField("trade_in_value", e.target.value)}
                    />
                  </div>
                </div>

                {/* Valuation Links */}
                <div>
                  <Label>Valuation Links (up to 5)</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Add links from KBB, Edmunds, NADA, etc.
                  </p>
                  
                  {valuationLinks.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {valuationLinks.map((link, index) => (
                        <div key={index} className="flex items-center gap-2 bg-secondary/50 p-2 rounded">
                          <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                          <a 
                            href={link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline truncate flex-1"
                          >
                            {link}
                          </a>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => removeValuationLink(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {valuationLinks.length < 5 && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://www.kbb.com/..."
                        value={newLink}
                        onChange={(e) => setNewLink(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addValuationLink();
                          }
                        }}
                      />
                      <Button type="button" variant="outline" onClick={addValuationLink}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="font-bold mb-4">Notes</h2>
              <Textarea
                placeholder="Any additional notes about this vehicle or deal..."
                value={formData.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                rows={4}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/daashboard")}
                data-testid="button-cancel-vehicle-profile"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
                data-testid="button-save-vehicle-profile-bottom"
              >
                <Save className="mr-2 h-4 w-4" />
                {isSubmitting ? "Saving..." : "Save Vehicle Profile"}
              </Button>
            </div>
          </form>
        </div>
    </DashboardLayout>
  );
};

export default NewVehicleProfile;
