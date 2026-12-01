// Utilities for capturing a public OTD estimate and restoring it into a
// signed-in user's account after signup / sign-in.
import { supabase } from "@/integrations/supabase/client";

export interface PendingOtdLineItem {
  name: string;
  amount: number;
}

export interface PendingOtdEstimate {
  stateName: string;
  msrp: number;
  sellingPrice: number;
  docFee: number;
  salesTaxRate: number;
  localTaxRate: number;
  titleFee: number;
  registrationFee: number;
  tradeInCredit: number;
  dealerAddons: PendingOtdLineItem[];
  dealerDiscounts: PendingOtdLineItem[];
  rebates: PendingOtdLineItem[];
  otherFees: PendingOtdLineItem[];
  savedAt: string;
}

const STORAGE_KEY = "pending_otd_estimate_v1";

export const savePendingOtdEstimate = (est: Omit<PendingOtdEstimate, "savedAt">) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...est, savedAt: new Date().toISOString() }),
    );
  } catch (e) {
    console.error("Failed to save pending OTD estimate", e);
  }
};

export const getPendingOtdEstimate = (): PendingOtdEstimate | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingOtdEstimate;
  } catch {
    return null;
  }
};

export const clearPendingOtdEstimate = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
};

/**
 * Persist a pending OTD estimate into the signed-in user's account.
 * Creates a placeholder vehicle profile and an OTD scenario with all
 * line-item children, then clears the pending payload.
 * Returns the new vehicle_profile id on success.
 */
export const restorePendingOtdEstimate = async (
  userId: string,
  est: PendingOtdEstimate,
): Promise<{ vehicleProfileId?: string; error?: unknown }> => {
  try {
    const profileName = `${est.stateName} OTD Estimate`;
    const { data: profile, error: profileError } = await supabase
      .from("vehicle_profiles")
      .insert([
        {
          user_id: userId,
          name: profileName,
          dealership_state: est.stateName,
          trade_in_value: est.tradeInCredit > 0 ? est.tradeInCredit : null,
        } as never,
      ])
      .select()
      .single();

    if (profileError) throw profileError;

    const { data: scenario, error: scenarioError } = await supabase
      .from("otd_scenarios")
      .insert([
        {
          vehicle_profile_id: profile.id,
          name: `${est.stateName} Estimate`,
          msrp: est.msrp,
          selling_price: est.sellingPrice,
          documentation_fee: est.docFee,
          trade_in_credit: est.tradeInCredit,
          sales_tax_rate: est.salesTaxRate + est.localTaxRate,
          title_fee: est.titleFee,
          registration_fee: est.registrationFee,
          dealership_state: est.stateName,
          status: "saved",
        } as never,
      ])
      .select()
      .single();

    if (scenarioError) throw scenarioError;

    const insertItems = async (
      table:
        | "otd_dealer_addons"
        | "otd_dealer_discounts"
        | "otd_rebates"
        | "otd_other_fees",
      items: PendingOtdLineItem[],
    ) => {
      if (!items.length) return;
      const rows = items
        .filter((i) => i.name || i.amount)
        .map((i) => ({
          otd_scenario_id: scenario.id,
          name: i.name || "Item",
          amount: i.amount || 0,
        }));
      if (!rows.length) return;
      const { error } = await supabase.from(table).insert(rows);
      if (error) throw error;
    };

    await Promise.all([
      insertItems("otd_dealer_addons", est.dealerAddons),
      insertItems("otd_dealer_discounts", est.dealerDiscounts),
      insertItems("otd_rebates", est.rebates),
      insertItems("otd_other_fees", est.otherFees),
    ]);

    clearPendingOtdEstimate();
    return { vehicleProfileId: profile.id };
  } catch (error) {
    console.error("Failed to restore pending OTD estimate", error);
    return { error };
  }
};
