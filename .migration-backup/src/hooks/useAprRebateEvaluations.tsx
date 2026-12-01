import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface AprRebateEvaluation {
  id: string;
  user_id: string;
  name: string;
  price: number;
  down_payment: number;
  term_months: number;
  tax_rate: number;
  tax_before_rebate: boolean;
  option_a_label: string;
  option_a_rebate: number;
  option_a_apr: number;
  option_b_label: string;
  option_b_rebate: number;
  option_b_apr: number;
  created_at: string;
  updated_at: string;
}

export type AprRebateEvaluationInput = Omit<
  AprRebateEvaluation,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export const useAprRebateEvaluations = () => {
  const [evaluations, setEvaluations] = useState<AprRebateEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchEvaluations = useCallback(async () => {
    if (!user) {
      setEvaluations([]);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("apr_rebate_evaluations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setEvaluations((data as AprRebateEvaluation[]) || []);
    } catch (error) {
      console.error("Error fetching APR vs. rebate evaluations:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createEvaluation = async (input: AprRebateEvaluationInput) => {
    if (!user) return { data: null, error: new Error("Not authenticated") };
    try {
      const { data, error } = await supabase
        .from("apr_rebate_evaluations")
        .insert([{ ...input, user_id: user.id } as never])
        .select()
        .single();
      if (error) throw error;
      setEvaluations((prev) => [data as AprRebateEvaluation, ...prev]);
      return { data: data as AprRebateEvaluation, error: null };
    } catch (error) {
      console.error("Error creating evaluation:", error);
      return { data: null, error };
    }
  };

  const updateEvaluation = async (id: string, updates: Partial<AprRebateEvaluationInput>) => {
    try {
      const { data, error } = await supabase
        .from("apr_rebate_evaluations")
        .update(updates as never)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      setEvaluations((prev) =>
        prev.map((e) => (e.id === id ? (data as AprRebateEvaluation) : e)),
      );
      return { data: data as AprRebateEvaluation, error: null };
    } catch (error) {
      console.error("Error updating evaluation:", error);
      return { data: null, error };
    }
  };

  const deleteEvaluation = async (id: string) => {
    try {
      const { error } = await supabase.from("apr_rebate_evaluations").delete().eq("id", id);
      if (error) throw error;
      setEvaluations((prev) => prev.filter((e) => e.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting evaluation:", error);
      return { error };
    }
  };

  useEffect(() => {
    void fetchEvaluations();
  }, [fetchEvaluations]);

  return {
    evaluations,
    loading,
    createEvaluation,
    updateEvaluation,
    deleteEvaluation,
    refetch: fetchEvaluations,
  };
};
