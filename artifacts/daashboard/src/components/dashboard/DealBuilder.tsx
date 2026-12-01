import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Trash2,
  Copy,
  Edit, 
  Save, 
  X, 
  DollarSign,
  Calculator,
  FileText,
  Loader2,
  CheckCircle,
  AlertTriangle,
  LockKeyhole,
} from "lucide-react";
import { DealComparisonTable } from "./DealComparisonTable";
import { CalculatorHeroHeader } from "@/components/calculators/CalculatorHeroHeader";
import { useVehicleHeroImage } from "@/hooks/useVehicleHeroImage";
import { useHasPurchased } from "@/hooks/useHasPurchased";

import { 
  useDeals, 
  Deal,
  calculateFinancePayment,
  calculateFinanceTotalCost,
  calculateLeasePayment,
  calculateLeaseTotalCost
} from "@/hooks/useDeals";
import { useOTDScenarios, OTDScenario } from "@/hooks/useOTDScenarios";
import { supabase } from "@/integrations/supabase/client";
import { calculateAmountFinanced, calculateOtd, roundCurrency } from "@/lib/finance";

import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

// Custom hook for debounced auto-save
type SaveState = "idle" | "saving" | "saved";

const useDebouncedSave = (
  dealId: string | null,
  updateDeal: (id: string, updates: Partial<Deal>) => Promise<{ error: Error | null }>,
  delay: number = 800
) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingUpdatesRef = useRef<Partial<Deal>>({});
  const inFlightRef = useRef<Promise<{ error: Error | null }> | null>(null);
  const mountedRef = useRef(true);
  const processPendingRef = useRef<(() => Promise<{ error: Error | null }>) | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const processPending = useCallback(async (): Promise<{ error: Error | null }> => {
    if (!dealId) return { error: null };
    if (inFlightRef.current) {
      // A caller can enqueue edits after the active run has checked its queue
      // but before its promise resolves. Wait for that run, then take another
      // pass so flushSave never reports success with work still queued.
      const result = await inFlightRef.current;
      if (result.error || Object.keys(pendingUpdatesRef.current).length === 0) {
        return result;
      }
      return processPending();
    }

    const run = async () => {
      while (Object.keys(pendingUpdatesRef.current).length > 0) {
        const toSave = pendingUpdatesRef.current;
        pendingUpdatesRef.current = {};
        const { error } = await updateDeal(dealId, toSave);
        if (error) {
          // Keep edits that were not persisted so an explicit Save can retry them.
          pendingUpdatesRef.current = { ...toSave, ...pendingUpdatesRef.current };
          toast.error("Failed to save changes");
          if (mountedRef.current) setSaveState("idle");
          return { error };
        }
      }
      if (mountedRef.current) {
        setSaveState("saved");
        savedTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) setSaveState("idle");
        }, 3000);
      }
      return { error: null };
    };
    const promise = run();
    inFlightRef.current = promise;
    try {
      return await promise;
    } finally {
      inFlightRef.current = null;
    }
  }, [dealId, updateDeal]);
  processPendingRef.current = processPending;

  const debouncedSave = useCallback((updates: Partial<Deal>) => {
    if (!dealId) return;
    
    // Merge with pending updates
    pendingUpdatesRef.current = { ...pendingUpdatesRef.current, ...updates };
    
    // Clear any existing saved fade timeout
    if (savedTimeoutRef.current) {
      clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = null;
    }
    
    if (mountedRef.current) setSaveState("saving");
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(async () => {
      timeoutRef.current = null;
      await processPending();
    }, delay);
  }, [dealId, delay, processPending]);

  const flushSave = useCallback(async (updates: Partial<Deal> = {}) => {
    if (!dealId) return { error: null };
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (savedTimeoutRef.current) {
      clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = null;
    }
    pendingUpdatesRef.current = { ...pendingUpdatesRef.current, ...updates };
    setSaveState("saving");
    return processPending();
  }, [dealId, processPending]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      // Persist edits made immediately before a tab/component switch. The
      // mounted guard in processPending prevents updates to local state after
      // this component has unmounted.
      void processPendingRef.current?.();
    };
  }, []);

  return { debouncedSave, flushSave, saveState };
};

interface DealBuilderProps {
  vehicleProfileId: string;
  vehicleCondition: string | null;
  tradeInValue: number | null;
  tradeInVehicle: string | null;
  tradeInPayoff: number | null;
  onTradeInSaved?: (updates: { trade_in_vehicle: string | null; trade_in_value: number | null; trade_in_payoff: number | null }) => void;
}

const formatCurrency = (value: number) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

const FieldWithTooltip = ({ label, tooltip, children }: { label: string; tooltip: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <Label className="flex items-center gap-1">
      {label}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-3 w-3 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p className="text-xs">{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </Label>
    {children}
  </div>
);

// Currency input that preserves the user's raw typing while focused,
// and displays a formatted value when blurred. Avoids cursor jumps and
// "stuck" formatting that prevented typing in fields like Down Payment.
const CurrencyInput = ({
  value,
  onChange,
  placeholder = "0.00",
  className = "pl-7",
  step,
}: {
  value: number | null | undefined;
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
  step?: string;
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  const numeric = value ?? 0;
  const formatted = numeric
    ? numeric.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "";

  return (
    <Input
      type="text"
      inputMode="decimal"
      className={className}
      step={step}
      value={focused ? draft : formatted}
      placeholder={placeholder}
      onFocus={() => {
        setFocused(true);
        setDraft(numeric ? String(numeric) : "");
      }}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^0-9.]/g, "");
        setDraft(raw);
        onChange(raw === "" ? 0 : parseFloat(raw) || 0);
      }}
      onBlur={() => setFocused(false)}
    />
  );
};

export const DealBuilder = ({ 
  vehicleProfileId, 
  vehicleCondition,
  tradeInValue,
  tradeInVehicle,
  tradeInPayoff,
  onTradeInSaved,
}: DealBuilderProps) => {
  const { deals, loading, createDeal, updateDeal, deleteDeal } = useDeals(vehicleProfileId);
  const { scenarios: otdScenarios, loading: otdLoading } = useOTDScenarios(vehicleProfileId);
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();
  const heroImage = useVehicleHeroImage(vehicleProfileId);
  
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Deal>>({});
  const [isCreating, setIsCreating] = useState(false);
  const [newDealName, setNewDealName] = useState("");
  const [residualInputMode, setResidualInputMode] = useState<"$" | "%">("%");
  const [residualPercentage, setResidualPercentage] = useState<number | "">("");

  // Local state for immediate UI updates
  const [localValues, setLocalValues] = useState<Partial<Deal>>({});
  const [financeAmountInput, setFinanceAmountInput] = useState<string>("");

  // Inline trade-in editor state (when no trade-in exists on My Info)
  const [tradeInDraftVehicle, setTradeInDraftVehicle] = useState("");
  const [tradeInDraftValue, setTradeInDraftValue] = useState<number>(0);
  const [tradeInDraftPayoff, setTradeInDraftPayoff] = useState<number>(0);
  const [savingTradeIn, setSavingTradeIn] = useState(false);
  const [editingPayoff, setEditingPayoff] = useState(false);
  const [payoffDraft, setPayoffDraft] = useState<number>(0);
  const [savingPayoff, setSavingPayoff] = useState(false);


  const selectedDeal = deals.find(d => d.id === selectedDealId);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { debouncedSave, flushSave, saveState } = useDebouncedSave(selectedDealId, updateDeal as any);

  // Lease is allowed based on the deal's vehicle_type, not the profile's condition
  const dealVehicleType = localValues.vehicle_type ?? selectedDeal?.vehicle_type ?? "new";
  const isLeaseAllowed = dealVehicleType === "new";

  // Sync local values when deal changes
  useEffect(() => {
    if (selectedDeal) {
      setLocalValues({
        vehicle_type: selectedDeal.vehicle_type,
        trade_in_value: selectedDeal.trade_in_value,
        trade_in_vehicle: selectedDeal.trade_in_vehicle,
        acquisition_type: selectedDeal.acquisition_type,
        finance_down_payment: selectedDeal.finance_down_payment,
        finance_apr: selectedDeal.finance_apr,
        finance_term_months: selectedDeal.finance_term_months,
        finance_amount: selectedDeal.finance_amount,
        loan_preapproval: selectedDeal.loan_preapproval,
        loan_source: selectedDeal.loan_source,
        lease_capitalized_cost: selectedDeal.lease_capitalized_cost,
        lease_residual_value: selectedDeal.lease_residual_value,
        lease_money_factor: selectedDeal.lease_money_factor,
        lease_term_months: selectedDeal.lease_term_months,
        lease_due_at_signing: selectedDeal.lease_due_at_signing,
        lease_acquisition_fee: selectedDeal.lease_acquisition_fee,
        lease_cap_cost_reduction: selectedDeal.lease_cap_cost_reduction,
        lease_annual_miles: selectedDeal.lease_annual_miles,
        lease_upfront_miles: selectedDeal.lease_upfront_miles,
        lease_upfront_miles_cost: selectedDeal.lease_upfront_miles_cost,
      });
      const fa = selectedDeal.finance_amount;
      setFinanceAmountInput(fa && fa > 0 ? String(fa) : "");
    }
  }, [selectedDeal?.id]);

  useEffect(() => {
    if (deals.length > 0 && !selectedDealId) {
      setSelectedDealId(deals[0].id);
    }
  }, [deals, selectedDealId]);

  // Helper to update local state and trigger debounced save
  const handleFieldChange = useCallback((field: keyof Deal, value: number | string | boolean | null) => {
    setLocalValues(prev => ({ ...prev, [field]: value }));
    const updates: Partial<Deal> = { [field]: value } as Partial<Deal>;
    // Any edit reverts a previously-saved deal back to draft
    if (selectedDeal?.status === "saved") {
      (updates as any).status = "draft";
    }
    debouncedSave(updates);
  }, [debouncedSave, selectedDeal?.status]);

  const handleSaveDeal = useCallback(async () => {
    if (!selectedDealId) return;
    const { error } = await flushSave({ ...localValues, status: "saved" } as Partial<Deal>);
    if (error) {
      toast.error("Failed to save deal");
    } else {
      toast.success("Deal saved");
    }
  }, [selectedDealId, localValues, updateDeal]);


  const handleCreate = async () => {
    if (!newDealName.trim()) {
      toast.error("Please enter a deal name");
      return;
    }
    const { data, error } = await createDeal(newDealName.trim());
    if (error) {
      toast.error("Failed to create deal");
    } else if (data) {
      setSelectedDealId(data.id);
      setNewDealName("");
      setIsCreating(false);
      toast.success("Deal created");
    }
  };

  const handleDuplicate = async () => {
    if (!selectedDeal) return;
    const newName = `${selectedDeal.name} (Copy)`;
    const { data, error } = await createDeal(newName);
    if (error) {
      toast.error("Failed to duplicate deal");
    } else if (data) {
        // Update the duplicated deal with the original's values
        const duplicateData: Partial<Deal> = {
          otd_scenario_id: selectedDeal.otd_scenario_id,
          vehicle_type: selectedDeal.vehicle_type,
          trade_in_value: selectedDeal.trade_in_value,
          trade_in_vehicle: selectedDeal.trade_in_vehicle,
          acquisition_type: selectedDeal.acquisition_type,
          finance_down_payment: selectedDeal.finance_down_payment,
          finance_apr: selectedDeal.finance_apr,
          finance_term_months: selectedDeal.finance_term_months,
          finance_amount: selectedDeal.finance_amount,
          lease_capitalized_cost: selectedDeal.lease_capitalized_cost,
        lease_residual_value: selectedDeal.lease_residual_value,
        lease_money_factor: selectedDeal.lease_money_factor,
        lease_term_months: selectedDeal.lease_term_months,
        lease_due_at_signing: selectedDeal.lease_due_at_signing,
        lease_acquisition_fee: selectedDeal.lease_acquisition_fee,
        lease_cap_cost_reduction: selectedDeal.lease_cap_cost_reduction,
        lease_annual_miles: selectedDeal.lease_annual_miles,
        lease_upfront_miles: selectedDeal.lease_upfront_miles,
        lease_upfront_miles_cost: selectedDeal.lease_upfront_miles_cost,
      };
      const { error: duplicateError } = await updateDeal(data.id, duplicateData);
      if (duplicateError) {
        toast.error("Failed to copy deal details");
        return;
      }
      setSelectedDealId(data.id);
      toast.success("Deal duplicated");
    }
  };

  const handleDelete = async () => {
    if (!selectedDealId) return;
    const { error } = await deleteDeal(selectedDealId);
    if (error) {
      toast.error("Failed to delete deal");
    } else {
      setSelectedDealId(deals.find(d => d.id !== selectedDealId)?.id || null);
      toast.success("Deal deleted");
    }
  };

  const startEditHeader = () => {
    if (!selectedDeal) return;
    setEditForm({
      name: selectedDeal.name,
      otd_scenario_id: selectedDeal.otd_scenario_id,
    });
    setIsEditingHeader(true);
  };

  const cancelEditHeader = () => {
    setIsEditingHeader(false);
    setEditForm({});
  };

  const saveEditHeader = async () => {
    if (!selectedDealId) return;

    const { error } = await updateDeal(selectedDealId, editForm);
    if (error) {
      toast.error("Failed to save deal");
    } else {
      setIsEditingHeader(false);
      setEditForm({});
      toast.success("Deal saved");
    }
  };

  // Handle acquisition type change with validation
  const handleAcquisitionTypeChange = useCallback((type: string) => {
    if (type === "Lease" && !isLeaseAllowed) {
      toast.error("Lease is only available for new vehicles");
      return;
    }
    handleFieldChange("acquisition_type", type);
  }, [isLeaseAllowed, handleFieldChange]);

  // Calculate payment summaries using local values for immediate feedback
  const calculations = useMemo(() => {
    if (!selectedDeal) return null;
    
    // Merge selected deal with local values for real-time calculation
    const deal = { ...selectedDeal, ...localValues } as Deal;

    const selectedOtd = otdScenarios.find(s => s.id === deal.otd_scenario_id);
    const otdCalcs = selectedOtd ? calculateOtd(selectedOtd, { tradePayoff: tradeInPayoff }) : null;
    const otdPrice = otdCalcs?.outTheDoorPrice || 0;

    const acquisitionType = localValues.acquisition_type || deal.acquisition_type;

    if (acquisitionType === "Cash") {
      return { monthlyPayment: null, totalCost: otdPrice, otdPrice, isCash: true };
    } else if (acquisitionType === "Finance") {
      const downPayment = localValues.finance_down_payment ?? deal.finance_down_payment ?? 0;
      const basePrice = otdPrice > 0
        ? otdPrice
        : (localValues.finance_amount ?? deal.finance_amount ?? 0);
      const amountToFinance = calculateAmountFinanced(basePrice, downPayment);
      const termMonths = localValues.finance_term_months ?? deal.finance_term_months ?? 60;
      const apr = localValues.finance_apr ?? deal.finance_apr ?? 0;
      const monthlyPayment = calculateFinancePayment(
        amountToFinance,
        apr,
        termMonths
      );
      const totalCost = calculateFinanceTotalCost(
        monthlyPayment,
        termMonths,
        downPayment
      );
      const totalAmountFinanced = monthlyPayment * termMonths;
      const totalInterestPaid = totalAmountFinanced - amountToFinance;
      return { 
        monthlyPayment, 
        totalCost, 
        amountToFinance, 
        otdPrice,
        basePrice,
        downPayment,
        tradeIn: otdCalcs?.netTradeEquity ?? 0,
        isCash: false, 
        totalAmountFinanced, 
        totalInterestPaid,
        apr,
        termMonths
      };
    } else {
      const acquisitionFee = localValues.lease_acquisition_fee ?? deal.lease_acquisition_fee ?? 0;
      const capCostReduction = localValues.lease_cap_cost_reduction ?? deal.lease_cap_cost_reduction ?? 0;
      const upfrontMiles = localValues.lease_upfront_miles ?? deal.lease_upfront_miles ?? 0;
      const upfrontMilesCost = localValues.lease_upfront_miles_cost ?? deal.lease_upfront_miles_cost ?? 0;
      const totalUpfrontMilesCost = upfrontMiles * upfrontMilesCost;
      
      const monthlyPayment = calculateLeasePayment(
        localValues.lease_capitalized_cost ?? deal.lease_capitalized_cost ?? otdPrice,
        localValues.lease_residual_value ?? deal.lease_residual_value ?? 0,
        localValues.lease_money_factor ?? deal.lease_money_factor ?? 0,
        localValues.lease_term_months ?? deal.lease_term_months ?? 36,
        acquisitionFee,
        capCostReduction
      );
      const baseLeaseCost = calculateLeaseTotalCost(
        monthlyPayment,
        localValues.lease_term_months ?? deal.lease_term_months ?? 36,
        localValues.lease_due_at_signing ?? deal.lease_due_at_signing ?? 0
      );
      // Add upfront miles cost to total
      const totalCost = roundCurrency(baseLeaseCost + totalUpfrontMilesCost);
      return { 
        monthlyPayment, 
        totalCost, 
        capitalizedCost: localValues.lease_capitalized_cost ?? deal.lease_capitalized_cost ?? otdPrice, 
        otdPrice, 
        isCash: false,
        totalUpfrontMilesCost
      };
    }
  }, [selectedDeal, localValues, otdScenarios, tradeInPayoff]);

  // Save calculated values to database when calculations change
  useEffect(() => {
    if (!selectedDealId || !calculations) return;
    
    const monthlyPayment = calculations.monthlyPayment;
    const totalCost = calculations.totalCost;
    
    // Only update if values have changed from what's in the deal
    if (
      selectedDeal?.calculated_monthly_payment !== monthlyPayment ||
      selectedDeal?.calculated_total_cost !== totalCost
    ) {
      updateDeal(selectedDealId, {
        calculated_monthly_payment: monthlyPayment,
        calculated_total_cost: totalCost,
      });
    }
  }, [calculations, selectedDealId, selectedDeal?.calculated_monthly_payment, selectedDeal?.calculated_total_cost, updateDeal]);

  if (loading || otdLoading) {
    return <div className="text-sm text-muted-foreground">Loading deals...</div>;
  }

  // Note: We now allow creating deals even without OTD scenarios, but show a warning in the UI

  return (
    <div className="space-y-4">
      {(() => {
        const monthly = calculations?.monthlyPayment ?? null;
        const totalCost = calculations?.totalCost ?? 0;
        const isCash = (calculations as any)?.isCash;
        const hasNumbers = !!selectedDeal && (totalCost > 0 || (monthly !== null && monthly > 0));
        const linkedScenario = otdScenarios.find(s => s.id === selectedDeal?.otd_scenario_id);
        const acquisitionType = (localValues.acquisition_type || selectedDeal?.acquisition_type) as string | undefined;
        const apr = (calculations as any)?.apr;
        const termMonths = (calculations as any)?.termMonths;
        const totalInterest = (calculations as any)?.totalInterestPaid;
        const otdPrice = calculations?.otdPrice ?? 0;

        const persistedStatus = selectedDeal?.status ?? "draft";
        let status: string;
        let statusTone: "draft" | "ready" | "building" | "saved";
        if (saveState === "saving") {
          status = "Building";
          statusTone = "building";
        } else if (persistedStatus === "saved") {
          status = "Saved";
          statusTone = "saved";
        } else if (hasNumbers) {
          status = "Quote Ready";
          statusTone = "ready";
        } else {
          status = "Draft";
          statusTone = "draft";
        }


        const badges: { label: string; tone: "info" | "neutral" | "warn" }[] = [];
        if (linkedScenario) badges.push({ label: `Linked: ${linkedScenario.name}`, tone: "info" });
        if (linkedScenario?.dealership_name) badges.push({ label: linkedScenario.dealership_name, tone: "neutral" });
        if (acquisitionType) badges.push({ label: acquisitionType, tone: "neutral" });

        const monthlySub = !isCash && apr !== undefined && termMonths
          ? `${Number(apr).toFixed(2)}% APR · ${termMonths} mo`
          : isCash ? "Paid in full" : undefined;
        const totalCostSub = !isCash && typeof totalInterest === "number" && totalInterest > 0
          ? `${formatCurrency(totalInterest)} interest`
          : undefined;
        const otdSub = linkedScenario ? linkedScenario.name : undefined;

        return (
          <CalculatorHeroHeader
            title="Build Your Deal"
            status={status}
            statusTone={statusTone}
            timestamp={selectedDeal ? `Updated just now` : undefined}
            image={heroImage}
            imageAlt="Build Your Deal calculator"
            badges={badges}
            kpis={[
              {
                label: "OTD",
                value: formatCurrency(otdPrice),
                sublabel: otdSub,
                tooltip: "Out-the-door price from the linked OTD scenario.",
              },
              {
                label: "Monthly",
                value: isCash ? "Cash" : formatCurrency(monthly ?? 0),
                sublabel: monthlySub,
                tooltip: "Estimated monthly payment based on APR, term, down payment, and trade-in.",
              },
              {
                label: "Total Cost",
                value: formatCurrency(totalCost),
                sublabel: totalCostSub,
                tooltip: "Total amount paid over the life of the deal, including interest.",
              },
            ]}
          />
        );
      })()}

      {/* Deal Selector and Create */}
      <div className="flex flex-wrap items-center gap-2 max-w-full">
        {deals.map((deal) => (
          <Button
            key={deal.id}
            variant={selectedDealId === deal.id ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (isEditingHeader) cancelEditHeader();
              setSelectedDealId(deal.id);
            }}
          >
            <FileText className="h-3 w-3 mr-1" />
            {deal.name}
            {deal.status === "saved" && (
              <CheckCircle className="h-3 w-3 ml-1 text-emerald-500" />
            )}
          </Button>
        ))}

        
        {isCreating ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <Input
              value={newDealName}
              onChange={(e) => setNewDealName(e.target.value)}
              placeholder="Deal name"
              className="h-8 w-full sm:w-40"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <Button size="sm" onClick={handleCreate}>
              <Save className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setIsCreating(false); setNewDealName(""); }}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setIsCreating(true)}>
            <Plus className="h-3 w-3 mr-1" /> New Deal
          </Button>
        )}
      </div>


      {/* Selected Deal View/Edit */}
      {selectedDeal && (
        <Card>
          <CardHeader className="py-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 max-w-full">
              <CardTitle className="text-base flex items-center gap-2 min-w-0">
                <Calculator className="h-4 w-4 shrink-0" />
                {isEditingHeader ? (
                  <Input
                    value={editForm.name || ""}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="h-7 w-full sm:w-48"
                  />
                ) : (
                  <span className="truncate">{selectedDeal.name}</span>
                )}
                {saveState !== "idle" && (
                  <span className={cn(
                    "inline-flex items-center gap-1 text-xs font-medium ml-1 transition-opacity duration-300",
                    saveState === "saving" ? "text-muted-foreground" : "text-emerald-600"
                  )}>
                    {saveState === "saving" ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Saving…
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-3 w-3" />
                        Saved
                      </>
                    )}
                  </span>
                )}
              </CardTitle>
              <div className="flex flex-wrap gap-1 justify-start sm:justify-end">
                {isEditingHeader ? (
                  <>
                    <Button size="sm" variant="ghost" onClick={cancelEditHeader}>
                      <X className="h-4 w-4" />
                    </Button>
                    <Button size="sm" onClick={saveEditHeader}>
                      <Save className="h-4 w-4 mr-1" /> Save
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={handleSaveDeal}
                      disabled={saveState === "saving"}
                      className={cn(
                        selectedDeal.status === "saved"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      )}
                      title={selectedDeal.status === "saved" ? "Deal is saved" : "Save this deal"}
                    >
                      {selectedDeal.status === "saved" ? (
                        <><CheckCircle className="h-4 w-4 mr-1" /> Saved</>
                      ) : (
                        <><Save className="h-4 w-4 mr-1" /> Save Deal</>
                      )}
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleDuplicate} title="Duplicate deal">
                      <Copy className="h-4 w-4 mr-1" />
                      Duplicate
                    </Button>
                    <Button size="sm" variant="ghost" onClick={startEditHeader}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={handleDelete}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}

              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* OTD Scenario and Vehicle Type — separated into two cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* OTD Scenario card */}
              <div className="bg-white border border-slate-200 border-l-4 border-l-deal-scenario rounded-xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-deal-scenario mb-3">Out-the-Door Scenario</p>
                <FieldWithTooltip label="OTD Scenario" tooltip="Link this deal to an Out-the-Door price scenario for accurate pricing. Selecting a scenario will auto-populate the Capitalized Cost.">
                  {!hasPurchased || purchaseLoading ? (
                    <div className="flex flex-col gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                          <LockKeyhole className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            Save OTD scenarios to your account
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Purchase lifetime access or redeem a beta token to unlock unlimited Out-the-Door scenario saving and deal tracking.
                          </p>
                        </div>
                      </div>
                      <Button asChild size="sm" className="w-full rounded-lg bg-primary hover:bg-primary/90">
                        <Link to="/upgrade">Get access</Link>
                      </Button>
                    </div>
                  ) : otdScenarios.length > 0 ? (
                    <Select 
                      value={selectedDeal.otd_scenario_id || "none"} 
                      onValueChange={async (v) => {
                        const newValue = v === "none" ? null : v;
                        const updates: Partial<Deal> = { otd_scenario_id: newValue };
                        
                        // Auto-populate fields from the selected OTD scenario
                        if (newValue) {
                          const selectedScenario = otdScenarios.find(s => s.id === newValue);
                          if (selectedScenario) {
                            const otdCalc = calculateOtd(selectedScenario, { tradePayoff: tradeInPayoff });
                            updates.lease_capitalized_cost = otdCalc.outTheDoorPrice;
                            
                            // Also sync trade-in value if present in the OTD scenario
                            if (selectedScenario.trade_in_credit && selectedScenario.trade_in_credit > 0) {
                              updates.trade_in_value = selectedScenario.trade_in_credit;
                            }
                            
                            // Update local state for immediate UI feedback
                            setLocalValues(prev => ({ 
                              ...prev, 
                              lease_capitalized_cost: otdCalc.outTheDoorPrice,
                              ...(selectedScenario.trade_in_credit && selectedScenario.trade_in_credit > 0 
                                ? { trade_in_value: selectedScenario.trade_in_credit } 
                                : {})
                            }));
                          }
                        }
                        
                         const { error } = await updateDeal(selectedDeal.id, updates);
                         if (error) toast.error("Failed to link OTD scenario");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Out-the-Door scenario" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {otdScenarios.map(s => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} {s.dealership_name ? `(${s.dealership_name})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400 px-3 py-2 rounded-md border border-amber-200 dark:border-amber-800">
                      <Info className="h-4 w-4 flex-shrink-0" />
                      <span>No Out-the-Door (OTD) scenarios available. Create one in the Out-the-Door Price Calculator above.</span>
                    </div>
                  )}
                  {/* Show OTD Price when a scenario is selected */}
                  {hasPurchased && !purchaseLoading && selectedDeal.otd_scenario_id && (() => {
                    const selectedScenario = otdScenarios.find(s => s.id === selectedDeal.otd_scenario_id);
                    if (selectedScenario) {
                      const otdCalc = calculateOtd(selectedScenario, { tradePayoff: tradeInPayoff });
                      return (
                        <div className="mt-2 text-sm text-muted-foreground">
                          Cash Due After Trade: <span className="font-semibold text-foreground">${otdCalc.outTheDoorPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </FieldWithTooltip>
              </div>

              {/* Vehicle Type card */}
              <div className="bg-white border border-slate-200 border-l-4 border-l-deal-scenario rounded-xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-deal-scenario mb-3">Vehicle Configuration</p>
                <FieldWithTooltip label="Vehicle Type" tooltip="New vehicles qualify for leasing; pre-owned vehicles are finance or cash only">
                  <Select 
                    value={localValues.vehicle_type ?? selectedDeal.vehicle_type ?? "new"} 
                    onValueChange={(v) => {
                      handleFieldChange("vehicle_type", v);
                      // If switching to pre-owned and currently on Lease, switch to Finance
                      if (v === "pre-owned" && (localValues.acquisition_type ?? selectedDeal.acquisition_type) === "Lease") {
                        handleFieldChange("acquisition_type", "Finance");
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="pre-owned">Pre-Owned</SelectItem>
                    </SelectContent>
                  </Select>
                </FieldWithTooltip>
              </div>
            </div>


            {/* Trade-In (pulled from My Info) */}
            <div>
              <div className="rounded-xl border border-slate-200 border-l-4 border-l-deal-tradein bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-deal-tradein">Trade-In</p>
                  <span className="text-[10px] text-muted-foreground">From My Info</span>
                </div>
                {(tradeInVehicle || (tradeInValue ?? 0) > 0) ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Vehicle</p>
                        <p className="text-sm font-medium">{tradeInVehicle || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Estimated Value</p>
                        <p className="text-sm font-medium">{formatCurrency(tradeInValue ?? 0)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Payoff Amount</p>
                        {editingPayoff ? (
                          <div className="flex items-center gap-1 mt-1">
                            <div className="relative flex-1">
                              <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                              <CurrencyInput
                                value={payoffDraft}
                                onChange={(v) => setPayoffDraft(v)}
                              />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={savingPayoff}
                              onClick={async () => {
                                setSavingPayoff(true);
                                const updates = {
                                  trade_in_vehicle: tradeInVehicle,
                                  trade_in_value: tradeInValue,
                                  trade_in_payoff: payoffDraft > 0 ? payoffDraft : null,
                                };
                                const { error } = await supabase
                                  .from("vehicle_profiles")
                                  .update({ trade_in_payoff: updates.trade_in_payoff })
                                  .eq("id", vehicleProfileId);
                                setSavingPayoff(false);
                                if (error) {
                                  toast.error("Failed to save payoff");
                                } else {
                                  toast.success("Payoff saved");
                                  onTradeInSaved?.(updates);
                                  setEditingPayoff(false);
                                }
                              }}
                            >
                              {savingPayoff ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="text-sm font-medium hover:underline text-left"
                            onClick={() => {
                              setPayoffDraft(tradeInPayoff ?? 0);
                              setEditingPayoff(true);
                            }}
                          >
                            {tradeInPayoff != null ? formatCurrency(tradeInPayoff) : <span className="text-muted-foreground italic">Add payoff</span>}
                          </button>
                        )}
                      </div>
                    </div>
                    {tradeInValue != null && tradeInPayoff != null && (
                      <div className="rounded-lg bg-slate-50 px-3 py-2 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Net Equity</span>
                        <span className={`text-sm font-semibold ${tradeInValue >= tradeInPayoff ? "text-green-600" : "text-red-600"}`}>
                          {formatCurrency(tradeInValue - tradeInPayoff)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={async () => {
                          setSavingTradeIn(true);
                          const updates = {
                            trade_in_vehicle: null,
                            trade_in_value: null,
                            trade_in_payoff: null,
                          };
                          const { error } = await supabase
                            .from("vehicle_profiles")
                            .update(updates)
                            .eq("id", vehicleProfileId);
                          setSavingTradeIn(false);
                          if (error) {
                            toast.error("Failed to remove trade-in");
                          } else {
                            toast.success("Trade-in removed");
                            onTradeInSaved?.(updates);
                          }
                        }}
                      >
                        {savingTradeIn ? (
                          <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Removing</>
                        ) : (
                          <><Trash2 className="h-3 w-3 mr-1" /> Remove Trade-In</>
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                      No trade-in on file. Add one here to apply it to this deal — it will also save to your <span className="font-medium">My Info</span> tab.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Vehicle</Label>
                        <Input
                          type="text"
                          placeholder="e.g. 2019 Honda Civic"
                          value={tradeInDraftVehicle}
                          onChange={(e) => setTradeInDraftVehicle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Estimated Value</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <CurrencyInput
                            value={tradeInDraftValue}
                            onChange={(v) => setTradeInDraftValue(v)}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Payoff Amount</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <CurrencyInput
                            value={tradeInDraftPayoff}
                            onChange={(v) => setTradeInDraftPayoff(v)}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        disabled={savingTradeIn || (!tradeInDraftVehicle.trim() && tradeInDraftValue <= 0)}
                        onClick={async () => {
                          setSavingTradeIn(true);
                          const updates = {
                            trade_in_vehicle: tradeInDraftVehicle.trim() || null,
                            trade_in_value: tradeInDraftValue > 0 ? tradeInDraftValue : null,
                            trade_in_payoff: tradeInDraftPayoff > 0 ? tradeInDraftPayoff : null,
                          };
                          const { error } = await supabase
                            .from("vehicle_profiles")
                            .update(updates)
                            .eq("id", vehicleProfileId);
                          setSavingTradeIn(false);
                          if (error) {
                            toast.error("Failed to save trade-in");
                          } else {
                            toast.success("Trade-in saved");
                            onTradeInSaved?.(updates);
                            setTradeInDraftVehicle("");
                            setTradeInDraftValue(0);
                            setTradeInDraftPayoff(0);
                          }
                        }}
                      >
                        {savingTradeIn ? (
                          <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Saving</>
                        ) : (
                          <><Save className="h-3 w-3 mr-1" /> Save Trade-In</>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>


            {/* Acquisition Type Tabs */}
            <div className="rounded-xl border border-slate-200 border-l-4 border-l-deal-acquisition bg-white p-4">
              <Tabs 
                value={localValues.acquisition_type || selectedDeal.acquisition_type} 
                onValueChange={handleAcquisitionTypeChange}
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="Cash">Cash</TabsTrigger>
                  <TabsTrigger value="Finance">Finance</TabsTrigger>
                  <TabsTrigger value="Lease" disabled={!isLeaseAllowed}>
                    <span className="truncate">Lease</span>
                    {!isLeaseAllowed && <span className="hidden sm:inline"> (New only)</span>}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="Cash" className="space-y-4 mt-4">
                  <div className="text-center py-4">
                    <DollarSign className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Pay the full amount upfront. No financing or monthly payments.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="Finance" className="space-y-4 mt-4">
                  {/* Amount Financed (derived from OTD or user-entered fallback) */}
                  <div className="p-4 rounded-lg border bg-accent/10">
                    {calculations && !calculations.isCash && calculations.otdPrice > 0 ? (
                      <div className="flex items-baseline justify-between flex-wrap gap-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Amount Financed</p>
                          <p className="text-2xl font-bold text-primary">{formatCurrency(Math.max(0, calculations.amountToFinance ?? 0))}</p>
                        </div>
                        <p className="text-xs text-muted-foreground text-right">
                          OTD {formatCurrency(calculations.otdPrice)} − Down {formatCurrency(localValues.finance_down_payment ?? selectedDeal.finance_down_payment ?? 0)} − Trade-In {formatCurrency(tradeInValue ?? 0)}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">
                          No Out the Door scenario selected. Enter the vehicle/OTD price — Down Payment and Trade-In will be subtracted to calculate the amount financed.
                        </p>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span>
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={financeAmountInput}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, "");
                              setFinanceAmountInput(raw);
                              handleFieldChange("finance_amount", raw === "" ? 0 : Number(raw) || 0);
                            }}
                            onBlur={() => {
                              const n = Number(financeAmountInput);
                              setFinanceAmountInput(Number.isFinite(n) && n > 0 ? String(n) : "");
                            }}
                            placeholder="0.00"
                            className="pl-6"
                          />
                        </div>
                        {calculations && !calculations.isCash && (calculations.basePrice ?? 0) > 0 && (
                          <div className="flex items-baseline justify-between flex-wrap gap-2 pt-2 border-t border-border">
                            <div>
                              <p className="text-xs text-muted-foreground">Amount Financed</p>
                              <p className="text-2xl font-bold text-primary">{formatCurrency(calculations.amountToFinance ?? 0)}</p>
                            </div>
                            <p className="text-xs text-muted-foreground text-right">
                              Price {formatCurrency(calculations.basePrice ?? 0)} − Down {formatCurrency(calculations.downPayment ?? 0)} − Trade-In {formatCurrency(calculations.tradeIn ?? 0)}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {/* Loan Pre-Approval & Source */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWithTooltip label="Loan Pre-Approval" tooltip="Have you been pre-approved for this loan?">
                      <Select 
                        value={localValues.loan_preapproval ?? selectedDeal.loan_preapproval ? "yes" : "no"} 
                        onValueChange={(v) => handleFieldChange("loan_preapproval", v === "yes")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no">No</SelectItem>
                          <SelectItem value="yes">Yes - Pre-Approved</SelectItem>
                        </SelectContent>
                      </Select>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Loan Source" tooltip="Where is the financing coming from? (e.g., Bank, Credit Union, Dealer)">
                      <Input
                        value={localValues.loan_source ?? selectedDeal.loan_source ?? ""}
                        onChange={(e) => handleFieldChange("loan_source", e.target.value || null)}
                        placeholder="e.g., Chase Bank, Local Credit Union, Dealer Financing"
                      />
                    </FieldWithTooltip>
                  </div>
                  {/* Loan Terms */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FieldWithTooltip label="Down Payment" tooltip="Amount paid upfront at purchase">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <CurrencyInput
                          value={localValues.finance_down_payment ?? selectedDeal.finance_down_payment}
                          onChange={(v) => handleFieldChange("finance_down_payment", v)}
                        />
                      </div>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="APR (%)" tooltip="Annual Percentage Rate for the loan">
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          className="pr-7"
                          value={(localValues.finance_apr ?? selectedDeal.finance_apr) || ""}
                          onChange={(e) => handleFieldChange("finance_apr", e.target.value === "" ? 0 : parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">%</span>
                      </div>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Term (months)" tooltip="Length of the loan in months">
                      <Select 
                        value={String(localValues.finance_term_months ?? selectedDeal.finance_term_months ?? 60)} 
                        onValueChange={(v) => handleFieldChange("finance_term_months", parseInt(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[24, 36, 48, 60, 72, 84].map(m => (
                            <SelectItem key={m} value={String(m)}>{m} months</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldWithTooltip>
                  </div>
                  {/* Finance Summary Stats */}
                  {calculations && !calculations.isCash && calculations.amountToFinance !== undefined && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Amount Financed</p>
                        <p className="text-lg font-semibold">{formatCurrency(calculations.amountToFinance)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Amount Financed</p>
                        <p className="text-lg font-semibold">{formatCurrency(calculations.totalAmountFinanced || 0)}</p>
                        <p className="text-xs text-muted-foreground">(if loan runs full term)</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Interest Paid</p>
                        <p className="text-lg font-semibold text-destructive">{formatCurrency(calculations.totalInterestPaid || 0)}</p>
                        <p className="text-xs text-muted-foreground">(if loan runs full term)</p>
                      </div>
                    </div>
                  )}




                </TabsContent>

                <TabsContent value="Lease" className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWithTooltip label="Capitalized Cost" tooltip="The price of the vehicle for leasing purposes (usually OTD price)">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <CurrencyInput
                          value={localValues.lease_capitalized_cost ?? selectedDeal.lease_capitalized_cost}
                          onChange={(v) => handleFieldChange("lease_capitalized_cost", v)}
                        />
                      </div>
                    </FieldWithTooltip>
                    <div className="space-y-1">
                      <Label className="flex items-center gap-1">
                        Residual Value
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">Estimated value at lease end. Enter as % of MSRP/Cap Cost or dollar amount.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </Label>
                      <div className="flex gap-2">
                        <Select value={residualInputMode} onValueChange={(v) => setResidualInputMode(v as "$" | "%")}>
                          <SelectTrigger className="w-16">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="%">%</SelectItem>
                            <SelectItem value="$">$</SelectItem>
                          </SelectContent>
                        </Select>
                        {residualInputMode === "%" ? (
                          <div className="flex-1 space-y-1">
                            <div className="relative">
                              <Input
                                type="number"
                                step="0.1"
                                className="pr-7"
                                value={residualPercentage}
                                onChange={(e) => {
                                  const pct = parseFloat(e.target.value) || 0;
                                  setResidualPercentage(e.target.value === "" ? "" : pct);
                                  const capCost = localValues.lease_capitalized_cost ?? selectedDeal.lease_capitalized_cost ?? 0;
                                  const calculatedValue = Math.round((capCost * pct / 100) * 100) / 100;
                                  handleFieldChange("lease_residual_value", calculatedValue);
                                }}
                                placeholder="e.g., 55"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">%</span>
                            </div>
                            {residualPercentage !== "" && (
                              <p className="text-xs text-muted-foreground">
                                = {formatCurrency((localValues.lease_capitalized_cost ?? selectedDeal.lease_capitalized_cost ?? 0) * (Number(residualPercentage) || 0) / 100)}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                            <CurrencyInput
                              value={localValues.lease_residual_value ?? selectedDeal.lease_residual_value}
                              onChange={(v) => handleFieldChange("lease_residual_value", v)}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    <FieldWithTooltip label="Money Factor" tooltip="Lease interest rate. Multiply by 2400 to get approximate APR equivalent.">
                      <Input
                        type="number"
                        step="0.00001"
                        value={(localValues.lease_money_factor ?? selectedDeal.lease_money_factor) || ""}
                        onChange={(e) => handleFieldChange("lease_money_factor", e.target.value === "" ? 0 : parseFloat(e.target.value) || 0)}
                        placeholder="e.g., 0.00125"
                      />
                      {(localValues.lease_money_factor ?? selectedDeal.lease_money_factor ?? 0) > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          APR Equivalent: {((localValues.lease_money_factor ?? selectedDeal.lease_money_factor ?? 0) * 2400).toFixed(2)}%
                        </p>
                      )}
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Term (months)" tooltip="Length of the lease">
                      <Select 
                        value={String(localValues.lease_term_months ?? selectedDeal.lease_term_months ?? 36)} 
                        onValueChange={(v) => handleFieldChange("lease_term_months", parseInt(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[24, 36, 39, 42, 48].map(m => (
                            <SelectItem key={m} value={String(m)}>{m} months</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Due at Signing" tooltip="Total amount due when signing the lease (first payment, fees, down payment)">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <CurrencyInput
                          value={localValues.lease_due_at_signing ?? selectedDeal.lease_due_at_signing}
                          onChange={(v) => handleFieldChange("lease_due_at_signing", v)}
                        />
                      </div>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Acquisition Fee" tooltip="One-time fee charged by the leasing company to initiate the lease">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <CurrencyInput
                          value={localValues.lease_acquisition_fee ?? selectedDeal.lease_acquisition_fee}
                          onChange={(v) => handleFieldChange("lease_acquisition_fee", v)}
                        />
                      </div>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Cap Cost Reduction" tooltip="Down payment that reduces the capitalized cost (lowers monthly payment)">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <CurrencyInput
                          value={localValues.lease_cap_cost_reduction ?? selectedDeal.lease_cap_cost_reduction}
                          onChange={(v) => handleFieldChange("lease_cap_cost_reduction", v)}
                        />
                      </div>
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Annual Miles" tooltip="Number of miles allowed per year before excess mileage charges apply">
                      <Select 
                        value={String(localValues.lease_annual_miles ?? selectedDeal.lease_annual_miles ?? 12000)} 
                        onValueChange={(v) => handleFieldChange("lease_annual_miles", parseInt(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[10000, 12000, 15000, 18000].map(m => (
                            <SelectItem key={m} value={String(m)}>{m.toLocaleString()} miles/year</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldWithTooltip>
                  </div>
                  {/* Upfront Miles Section */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3 bg-muted/30 rounded-lg">
                    <FieldWithTooltip label="Upfront Miles Purchased" tooltip="Additional miles purchased upfront at a discounted rate">
                      <Input
                        type="number"
                        value={(localValues.lease_upfront_miles ?? selectedDeal.lease_upfront_miles) || ""}
                        onChange={(e) => handleFieldChange("lease_upfront_miles", e.target.value === "" ? 0 : parseInt(e.target.value) || 0)}
                        placeholder="e.g., 5000"
                      />
                    </FieldWithTooltip>
                    <FieldWithTooltip label="Cost per Mile" tooltip="Cost per upfront mile (typically lower than excess mileage rate)">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          className="pl-7"
                          value={(localValues.lease_upfront_miles_cost ?? selectedDeal.lease_upfront_miles_cost) || ""}
                          onChange={(e) => handleFieldChange("lease_upfront_miles_cost", e.target.value === "" ? 0 : parseFloat(e.target.value) || 0)}
                          placeholder="e.g., 0.15"
                        />
                      </div>
                    </FieldWithTooltip>
                    <div className="space-y-1">
                      <Label>Total Upfront Miles Cost</Label>
                      <div className="h-10 px-3 flex items-center rounded-md border bg-muted/50 text-sm font-medium">
                        {formatCurrency(
                          (localValues.lease_upfront_miles ?? selectedDeal.lease_upfront_miles ?? 0) * 
                          (localValues.lease_upfront_miles_cost ?? selectedDeal.lease_upfront_miles_cost ?? 0)
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Added to total lease cost</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Calculated Summary */}
            {calculations && (
              <Card className="bg-white border border-slate-200 border-l-4 border-l-deal-summary rounded-xl shadow-sm">
                <CardContent className="py-4 space-y-4">
                  <div className={`grid ${calculations.isCash ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'} gap-4 text-center`}>
                    <div>
                      <p className="text-xs text-muted-foreground">Out-the-Door Price</p>
                      <p className="text-lg font-bold">{formatCurrency(calculations.otdPrice)}</p>
                    </div>
                    {!calculations.isCash && (
                      <div>
                        <p className="text-xs text-muted-foreground">Est. Monthly Payment</p>
                        <p className="text-2xl font-bold text-primary">{formatCurrency(calculations.monthlyPayment || 0)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">{calculations.isCash ? 'Amount Due' : 'Total Cost'}</p>
                      <p className={`font-bold ${calculations.isCash ? 'text-2xl text-primary' : 'text-lg'}`}>{formatCurrency(calculations.totalCost)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}


            {/* Deal Breakdown */}
            {calculations && (() => {
              const acqType = localValues.acquisition_type || selectedDeal.acquisition_type;
              const c = calculations as any;
              const rows: Array<{ label: string; value: string; emphasis?: boolean; negative?: boolean }> = [];

              if (acqType === "Cash") {
                rows.push({ label: "Cash Due After Trade", value: formatCurrency(c.otdPrice || 0) });
                rows.push({ label: "Amount Due", value: formatCurrency(c.totalCost), emphasis: true });
              } else if (acqType === "Finance") {
                const basePriceLabel = c.otdPrice > 0 ? "Cash Due After Trade" : "Vehicle Price";
                rows.push({ label: basePriceLabel, value: formatCurrency(c.basePrice || 0) });
                if ((c.downPayment ?? 0) > 0) rows.push({ label: "Down Payment", value: `− ${formatCurrency(c.downPayment)}`, negative: true });
                rows.push({ label: "Amount Financed", value: formatCurrency(c.amountToFinance || 0), emphasis: true });
                rows.push({ label: "APR", value: `${(c.apr || 0).toFixed(2)}%` });
                rows.push({ label: "Term", value: `${c.termMonths || 0} months` });
                rows.push({ label: "Monthly Payment", value: formatCurrency(c.monthlyPayment || 0), emphasis: true });
                rows.push({ label: "Total Interest Paid", value: formatCurrency(c.totalInterestPaid || 0) });
                rows.push({ label: "Total Cost (Down + All Payments)", value: formatCurrency(c.totalCost), emphasis: true });
              } else {
                const term = localValues.lease_term_months ?? selectedDeal.lease_term_months ?? 36;
                const acqFee = localValues.lease_acquisition_fee ?? selectedDeal.lease_acquisition_fee ?? 0;
                const capCostRed = localValues.lease_cap_cost_reduction ?? selectedDeal.lease_cap_cost_reduction ?? 0;
                const residual = localValues.lease_residual_value ?? selectedDeal.lease_residual_value ?? 0;
                const mf = localValues.lease_money_factor ?? selectedDeal.lease_money_factor ?? 0;
                const dueAtSigning = localValues.lease_due_at_signing ?? selectedDeal.lease_due_at_signing ?? 0;
                rows.push({ label: "Capitalized Cost", value: formatCurrency(c.capitalizedCost || 0) });
                if (acqFee) rows.push({ label: "Acquisition Fee", value: `+ ${formatCurrency(acqFee)}` });
                if (capCostRed) rows.push({ label: "Cap Cost Reduction", value: `− ${formatCurrency(capCostRed)}`, negative: true });
                rows.push({ label: "Residual Value", value: formatCurrency(residual) });
                rows.push({ label: "Money Factor", value: `${mf} (≈ ${(mf * 2400).toFixed(2)}% APR)` });
                rows.push({ label: "Term", value: `${term} months` });
                rows.push({ label: "Due at Signing", value: formatCurrency(dueAtSigning) });
                rows.push({ label: "Pre-Tax Monthly Payment", value: formatCurrency(c.monthlyPayment || 0), emphasis: true });
                if ((c.totalUpfrontMilesCost ?? 0) > 0) {
                  rows.push({ label: "Upfront Miles Cost", value: formatCurrency(c.totalUpfrontMilesCost) });
                }
                rows.push({ label: "Pre-Tax Lease Cash Outlay", value: formatCurrency(c.totalCost), emphasis: true });
              }

              return (
                <Card className="bg-white border border-slate-200 border-l-4 border-l-deal-breakdown rounded-xl">
                  <CardHeader className="py-3">
                    <CardTitle className="text-base flex items-center gap-2 text-deal-breakdown">
                      <FileText className="h-4 w-4" />
                      Deal Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="divide-y divide-border">
                      {rows.map((r, i) => (
                        <div
                          key={i}
                          className={cn(
                            "flex items-center justify-between py-2 text-sm",
                            r.emphasis && "font-semibold"
                          )}
                        >
                          <span className={cn("text-muted-foreground", r.emphasis && "text-foreground")}>{r.label}</span>
                          <span className={cn(
                            "tabular-nums",
                            r.emphasis && "text-primary text-base",
                            r.negative && !r.emphasis && "text-green-600"
                          )}>
                            {r.value}
                          </span>
                        </div>
                      ))}
                    </div>
                    {acqType === "Lease" && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        Estimate excludes monthly sales tax, disposition fees, excess mileage, and other contract-specific charges. Due at signing is treated as including the first payment.
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })()}

            {/* Term Comparison: shorter vs longer (Finance deals only) */}
            {calculations && (() => {
              if (!calculations.isCash && calculations.amountToFinance !== undefined && calculations.amountToFinance > 0) {
                const STANDARD_TERMS = [24, 36, 48, 60, 72, 84];
                const currentTerm = calculations.termMonths || 0;
                const apr = calculations.apr || 0;
                const amount = calculations.amountToFinance;
                const downPayment = (localValues.finance_down_payment ?? selectedDeal?.finance_down_payment ?? 0);
                const currentMonthly = calculations.monthlyPayment || 0;
                const currentTotalInterest = calculations.totalInterestPaid || 0;
                const currentTotalCost = calculations.totalCost;

                const shorter = [...STANDARD_TERMS].reverse().find(t => t < currentTerm);
                const longer = STANDARD_TERMS.find(t => t > currentTerm);
                const comparisonTerms = [shorter, longer].filter((t): t is number => typeof t === "number");

                if (comparisonTerms.length === 0) return null;

                const rows = comparisonTerms.map(term => {
                  const monthly = calculateFinancePayment(amount, apr, term);
                  const totalAmt = monthly * term;
                  const interest = totalAmt - amount;
                  const totalCost = calculateFinanceTotalCost(monthly, term, downPayment);
                  const interestDiff = interest - currentTotalInterest;
                  const monthlyDiff = monthly - currentMonthly;
                  return { term, monthly, interest, totalCost, interestDiff, monthlyDiff };
                });

                return (
                  <div className="bg-white border border-slate-200 border-l-4 border-l-deal-comparison rounded-xl p-3 md:p-4">
                    <h4 className="font-semibold text-sm mb-1 text-deal-comparison">Term Comparison</h4>
                    <p className="text-xs text-muted-foreground mb-3">
                      See how shorter and longer loan terms compare to your selected {currentTerm}-month term.
                    </p>

                    {/* Desktop table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2 px-2">Term</th>
                            <th className="text-right py-2 px-2">Monthly Payment</th>
                            <th className="text-right py-2 px-2">Total Interest</th>
                            <th className="text-right py-2 px-2">Total Paid</th>
                            <th className="text-right py-2 px-2">vs. {currentTerm} mo</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-border bg-muted/30">
                            <td className="py-2 px-2 font-medium">{currentTerm} mo (your deal)</td>
                            <td className="text-right py-2 px-2">{formatCurrency(currentMonthly)}</td>
                            <td className="text-right py-2 px-2">{formatCurrency(currentTotalInterest)}</td>
                            <td className="text-right py-2 px-2">{formatCurrency(currentTotalCost)}</td>
                            <td className="text-right py-2 px-2 text-muted-foreground">—</td>
                          </tr>
                          {rows.map(r => (
                            <tr key={r.term} className="border-b border-border last:border-0">
                              <td className="py-2 px-2 font-medium">
                                {r.term} mo {r.term < currentTerm ? "(shorter)" : "(longer)"}
                              </td>
                              <td className="text-right py-2 px-2">
                                {formatCurrency(r.monthly)}
                                <div className={`text-xs ${r.monthlyDiff > 0 ? "text-destructive" : "text-chart-2"}`}>
                                  {r.monthlyDiff > 0 ? "+" : ""}{formatCurrency(r.monthlyDiff)}/mo
                                </div>
                              </td>
                              <td className="text-right py-2 px-2">{formatCurrency(r.interest)}</td>
                              <td className="text-right py-2 px-2">{formatCurrency(r.totalCost)}</td>
                              <td className="text-right py-2 px-2 font-medium">
                                {r.interestDiff < 0 ? (
                                  <span className="text-chart-2">Save {formatCurrency(Math.abs(r.interestDiff))}</span>
                                ) : (
                                  <span className="text-destructive">+{formatCurrency(r.interestDiff)} interest</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="md:hidden space-y-3">
                      <div className="bg-muted/40 rounded-md p-3 space-y-2">
                        <p className="font-semibold text-sm">{currentTerm} mo <span className="text-muted-foreground font-normal">(your deal)</span></p>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Monthly</p>
                            <p className="font-medium">{formatCurrency(currentMonthly)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Total Interest</p>
                            <p className="font-medium">{formatCurrency(currentTotalInterest)}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-xs text-muted-foreground">Total Paid</p>
                            <p className="font-medium">{formatCurrency(currentTotalCost)}</p>
                          </div>
                        </div>
                      </div>

                      {rows.map(r => (
                        <div key={r.term} className="bg-muted/20 rounded-md p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-sm">{r.term} mo <span className="text-muted-foreground font-normal">{r.term < currentTerm ? "(shorter)" : "(longer)"}</span></p>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.interestDiff < 0 ? "bg-chart-2/10 text-chart-2" : "bg-destructive/10 text-destructive"}`}>
                              {r.interestDiff < 0 ? `Save ${formatCurrency(Math.abs(r.interestDiff))}` : `+${formatCurrency(r.interestDiff)} interest`}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Monthly</p>
                              <p className="font-medium">{formatCurrency(r.monthly)}</p>
                              <p className={`text-xs ${r.monthlyDiff > 0 ? "text-destructive" : "text-chart-2"}`}>
                                {r.monthlyDiff > 0 ? "+" : ""}{formatCurrency(r.monthlyDiff)}/mo
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Total Interest</p>
                              <p className="font-medium">{formatCurrency(r.interest)}</p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-xs text-muted-foreground">Total Paid</p>
                              <p className="font-medium">{formatCurrency(r.totalCost)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              } else {
                return (
                  <div className="bg-white border border-slate-200 border-l-4 border-l-deal-comparison rounded-xl p-3 md:p-4">
                    <h4 className="font-semibold text-sm mb-1 text-deal-comparison">Term Comparison</h4>
                    <p className="text-sm text-muted-foreground">
                      Term comparison is only available for financed deals with a positive amount to finance. Select an Out the Door scenario or enter an Amount Financed in the Finance tab to see how different loan terms affect your payments.
                    </p>
                  </div>
                );
              }
            })()}
          </CardContent>
        </Card>
      )}

      {deals.length === 0 && !isCreating && (
        <p className="text-sm text-muted-foreground">
          No deals yet. Click "New Deal" to start building your deal.
        </p>
      )}

      {/* Deal Comparison */}
      <DealComparisonTable deals={deals} otdScenarios={otdScenarios} tradeInPayoff={tradeInPayoff} />
    </div>
  );
};
