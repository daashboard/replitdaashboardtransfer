import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface DaashUserContext {
  vehicles: any[];
  deals: any[];
  budgets: any[];
  credit_score: number | null;
  credit_bureau: string | null;
}

export function useDaashUserContext() {
  const [userContext, setUserContext] = useState<DaashUserContext | null>(null);

  useEffect(() => {
    const fetchContext = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch vehicle profiles, deals, budgets, and user profile in parallel
      const [vehiclesRes, budgetsRes, userProfileRes] = await Promise.all([
        supabase
          .from("vehicle_profiles")
          .select("id, name, model_year, make, model, trim, condition, acquisition_type, dealership_name, credit_score")
          .eq("user_id", user.id)
          .limit(10),
        supabase
          .from("budget_scenarios")
          .select("name, max_monthly_payment, max_vehicle_price, monthly_income, down_payment, interest_rate, loan_term_months")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("profiles")
          .select("credit_score, credit_bureau")
          .eq("user_id", user.id)
          .single(),
      ]);

      const vehicles = vehiclesRes.data || [];
      const budgets = budgetsRes.data || [];
      const userCredit = userProfileRes.data;

      // Fetch deals for user's vehicle profiles
      let deals: any[] = [];
      if (vehicles.length > 0) {
        const profileIds = vehicles.map((v: any) => v.id);
        const { data: dealsData } = await supabase
          .from("deals")
          .select("name, acquisition_type, calculated_monthly_payment, calculated_total_cost, finance_apr, finance_term_months, trade_in_vehicle, trade_in_value")
          .in("vehicle_profile_id", profileIds)
          .limit(20);
        deals = dealsData || [];
      }

      setUserContext({ vehicles, deals, budgets, credit_score: userCredit?.credit_score ?? null, credit_bureau: userCredit?.credit_bureau ?? null });
    };

    fetchContext();
  }, []);

  return userContext;
}
