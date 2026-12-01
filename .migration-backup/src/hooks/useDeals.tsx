import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
  if (principal <= 0 || termMonths <= 0) return 0;
  if (apr === 0) return principal / termMonths;
  
  const monthlyRate = apr / 100 / 12;
  const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                  (Math.pow(1 + monthlyRate, termMonths) - 1);
  return Math.round(payment * 100) / 100;
};

export const calculateFinanceTotalCost = (
  monthlyPayment: number,
  termMonths: number,
  downPayment: number
): number => {
  return Math.round((monthlyPayment * termMonths + downPayment) * 100) / 100;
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
  if (capitalizedCost <= 0 || termMonths <= 0) return 0;
  
  // Adjusted capitalized cost: add acquisition fee, subtract cap cost reduction
  const adjustedCapCost = capitalizedCost + acquisitionFee - capCostReduction;
  
  // Depreciation fee
  const depreciation = (adjustedCapCost - residualValue) / termMonths;
  // Finance fee (rent charge)
  const financeCharge = (adjustedCapCost + residualValue) * moneyFactor;
  
  return Math.round((depreciation + financeCharge) * 100) / 100;
};

export const calculateLeaseTotalCost = (
  monthlyPayment: number,
  termMonths: number,
  dueAtSigning: number
): number => {
  return Math.round((monthlyPayment * termMonths + dueAtSigning) * 100) / 100;
};
