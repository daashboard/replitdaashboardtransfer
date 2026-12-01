import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { calculateLease, calculateLeaseCashOutlay, calculateLoan, roundCurrency, toNonNegativeNumber } from "@/lib/finance";

export interface Deal {
  id: string;
  vehicle_profile_id: string;
  name: string;
  otd_scenario_id: string | null;
  budget_scenario_id: string | null;
  trade_in_value: number;
  trade_in_vehicle: string | null;
  vehicle_type: "new" | "pre-owned";
  acquisition_type: "Cash" | "Finance" | "Lease";
  // Finance fields
  finance_down_payment: number;
  finance_apr: number;
  finance_term_months: number;
  finance_amount: number;
  // Lease fields
  lease_capitalized_cost: number;
  lease_residual_value: number;
  lease_money_factor: number;
  lease_term_months: number;
  lease_due_at_signing: number;
  lease_acquisition_fee: number | null;
  lease_cap_cost_reduction: number | null;
  lease_annual_miles: number | null;
  lease_upfront_miles: number | null;
  lease_upfront_miles_cost: number | null;
  // Finance loan details
  loan_preapproval: boolean;
  loan_source: string | null;
  // Calculated
  calculated_monthly_payment: number | null;
  calculated_total_cost: number | null;
  // Persistence
  status: "draft" | "saved";
  created_at: string;
  updated_at: string;
}

export const useDeals = (vehicleProfileId?: string) => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeals = async () => {
    if (!vehicleProfileId) {
      setDeals([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("deals")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDeals((data || []) as Deal[]);
    } catch (error) {
      console.error("Error fetching deals:", error);
      toast.error("Failed to load deals");
    } finally {
      setLoading(false);
    }
  };

  const createDeal = async (name: string) => {
    if (!vehicleProfileId) return { data: null, error: new Error("No vehicle profile") };

    try {
      const { data, error } = await supabase
        .from("deals")
        .insert([{ vehicle_profile_id: vehicleProfileId, name }])
        .select()
        .single();

      if (error) throw error;
      setDeals((prev) => [data as Deal, ...prev]);
      return { data: data as Deal, error: null };
    } catch (error) {
      console.error("Error creating deal:", error);
      return { data: null, error };
    }
  };

  const updateDeal = async (id: string, updates: Partial<Deal>) => {
    try {
      const { data, error } = await supabase
        .from("deals")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      setDeals((prev) => prev.map((d) => (d.id === id ? (data as Deal) : d)));
      return { data: data as Deal, error: null };
    } catch (error) {
      console.error("Error updating deal:", error);
      return { data: null, error };
    }
  };

  const deleteDeal = async (id: string) => {
    try {
      const { error } = await supabase.from("deals").delete().eq("id", id);

      if (error) throw error;
      setDeals((prev) => prev.filter((d) => d.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting deal:", error);
      return { error };
    }
  };

  useEffect(() => {
    fetchDeals();
  }, [vehicleProfileId]);

  return {
    deals,
    loading,
    createDeal,
    updateDeal,
    deleteDeal,
    refetch: fetchDeals,
  };
};

// Finance calculation helpers
export const calculateFinancePayment = (
  principal: number,
  apr: number,
  termMonths: number
): number => {
  return calculateLoan(principal, apr, termMonths).monthlyPayment;
};

export const calculateFinanceTotalCost = (
  monthlyPayment: number,
  termMonths: number,
  downPayment: number
): number => {
  return roundCurrency(
    toNonNegativeNumber(monthlyPayment) * Math.max(0, Math.floor(toNonNegativeNumber(termMonths))) +
      toNonNegativeNumber(downPayment),
  );
};

// Lease calculation helpers
export const calculateLeasePayment = (
  capitalizedCost: number,
  residualValue: number,
  moneyFactor: number,
  termMonths: number,
  acquisitionFee: number = 0,
  capCostReduction: number = 0
): number => {
  return calculateLease(
    capitalizedCost,
    residualValue,
    moneyFactor,
    termMonths,
    acquisitionFee,
    capCostReduction,
  ).preTaxMonthlyPayment;
};

export const calculateLeaseTotalCost = (
  monthlyPayment: number,
  termMonths: number,
  dueAtSigning: number
): number => {
  return calculateLeaseCashOutlay(monthlyPayment, termMonths, dueAtSigning);
};
