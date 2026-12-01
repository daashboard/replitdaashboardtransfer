// OTD Scenarios Hook - Manages Out-the-Door price calculations
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface DealerAddon {
  id: string;
  otd_scenario_id: string;
  name: string;
  amount: number;
  created_at: string;
}

export interface OtherFee {
  id: string;
  otd_scenario_id: string;
  name: string;
  amount: number;
  created_at: string;
}

export interface DealerDiscount {
  id: string;
  otd_scenario_id: string;
  name: string;
  amount: number;
  created_at: string;
}

export interface Rebate {
  id: string;
  otd_scenario_id: string;
  name: string;
  amount: number;
  created_at: string;
}

export interface OTDScenario {
  id: string;
  vehicle_profile_id: string;
  name: string;
  msrp: number;
  selling_price: number;
  documentation_fee: number;
  trade_in_credit: number;
  sales_tax_rate: number;
  title_fee: number;
  registration_fee: number;
  non_taxable_fees: number;
  dealership_name: string | null;
  dealership_city: string | null;
  dealership_state: string | null;
  is_counter_offer: boolean;
  status: "draft" | "saved";
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  dealer_addons?: DealerAddon[];
  other_fees?: OtherFee[];
  dealer_discounts?: DealerDiscount[];
  rebates?: Rebate[];
}


export const useOTDScenarios = (vehicleProfileId: string | undefined) => {
  const [scenarios, setScenarios] = useState<OTDScenario[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScenarios = async () => {
    if (!vehicleProfileId) {
      setScenarios([]);
      setLoading(false);
      return;
    }

    try {
      const { data: scenariosData, error: scenariosError } = await supabase
        .from("otd_scenarios")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .is("deleted_at", null)
        .order("created_at", { ascending: true });


      if (scenariosError) throw scenariosError;

      // Fetch addons, other fees, discounts, and rebates for all scenarios
      const scenarioIds = scenariosData?.map((s: any) => s.id) || [];
      let addonsData: DealerAddon[] = [];
      let otherFeesData: OtherFee[] = [];
      let discountsData: DealerDiscount[] = [];
      let rebatesData: Rebate[] = [];
      
      if (scenarioIds.length > 0) {
        const [addonsResult, otherFeesResult, discountsResult, rebatesResult] = await Promise.all([
          supabase
            .from("otd_dealer_addons")
            .select("*")
            .in("otd_scenario_id", scenarioIds)
            .order("created_at", { ascending: true }),
          supabase
            .from("otd_other_fees")
            .select("*")
            .in("otd_scenario_id", scenarioIds)
            .order("created_at", { ascending: true }),
          supabase
            .from("otd_dealer_discounts")
            .select("*")
            .in("otd_scenario_id", scenarioIds)
            .order("created_at", { ascending: true }),
          supabase
            .from("otd_rebates")
            .select("*")
            .in("otd_scenario_id", scenarioIds)
            .order("created_at", { ascending: true })
        ]);
        
        if (addonsResult.error) throw addonsResult.error;
        if (otherFeesResult.error) throw otherFeesResult.error;
        if (discountsResult.error) throw discountsResult.error;
        if (rebatesResult.error) throw rebatesResult.error;
        
        addonsData = (addonsResult.data || []) as DealerAddon[];
        otherFeesData = (otherFeesResult.data || []) as OtherFee[];
        discountsData = (discountsResult.data || []) as DealerDiscount[];
        rebatesData = (rebatesResult.data || []) as Rebate[];
      }

      // Map all items to scenarios
      const scenariosWithItems = (scenariosData || []).map((scenario: any) => ({
        ...scenario,
        msrp: Number(scenario.msrp) || 0,
        selling_price: Number(scenario.selling_price) || 0,
        documentation_fee: Number(scenario.documentation_fee) || 0,
        trade_in_credit: Number(scenario.trade_in_credit) || 0,
        sales_tax_rate: Number(scenario.sales_tax_rate) || 0,
        title_fee: Number(scenario.title_fee) || 0,
        registration_fee: Number(scenario.registration_fee) || 0,
        non_taxable_fees: Number(scenario.non_taxable_fees) || 0,
        dealership_name: scenario.dealership_name || null,
        dealership_city: scenario.dealership_city || null,
        dealership_state: scenario.dealership_state || null,
        is_counter_offer: scenario.is_counter_offer || false,
        dealer_addons: addonsData
          .filter(addon => addon.otd_scenario_id === scenario.id)
          .map(addon => ({ ...addon, amount: Number(addon.amount) || 0 })),
        other_fees: otherFeesData
          .filter(fee => fee.otd_scenario_id === scenario.id)
          .map(fee => ({ ...fee, amount: Number(fee.amount) || 0 })),
        dealer_discounts: discountsData
          .filter(discount => discount.otd_scenario_id === scenario.id)
          .map(discount => ({ ...discount, amount: Number(discount.amount) || 0 })),
        rebates: rebatesData
          .filter(rebate => rebate.otd_scenario_id === scenario.id)
          .map(rebate => ({ ...rebate, amount: Number(rebate.amount) || 0 })),
      })) as OTDScenario[];

      setScenarios(scenariosWithItems);
    } catch (error) {
      console.error("Error fetching OTD scenarios:", error);
      toast.error("Failed to load OTD scenarios");
    } finally {
      setLoading(false);
    }
  };

  const isNameTaken = (name: string, excludeId?: string) => {
    return scenarios.some(s => s.name.toLowerCase() === name.toLowerCase() && s.id !== excludeId);
  };

  const createScenario = async (name: string) => {
    if (!vehicleProfileId) return { error: new Error("No vehicle profile") };
    if (scenarios.length >= 5) {
      toast.error("Maximum of 5 scenarios allowed");
      return { error: new Error("Max scenarios reached") };
    }
    if (isNameTaken(name)) {
      toast.error("A scenario with this name already exists");
      return { error: new Error("Duplicate name") };
    }

    try {
      const { data, error } = await supabase
        .from("otd_scenarios")
        .insert([{ vehicle_profile_id: vehicleProfileId, name }])
        .select()
        .single();

      if (error) throw error;
      
      const newScenario: OTDScenario = {
        ...data,
        msrp: 0,
        selling_price: 0,
        documentation_fee: 0,
        trade_in_credit: 0,
        sales_tax_rate: 0,
        title_fee: 0,
        registration_fee: 0,
        non_taxable_fees: 0,
        dealership_name: null,
        dealership_city: null,
        dealership_state: null,
        is_counter_offer: false,
        status: (data.status as "draft" | "saved") || "draft",
        dealer_addons: [],
        other_fees: [],
        dealer_discounts: [],
        rebates: [],
      };
      
      setScenarios(prev => [...prev, newScenario]);
      return { data: newScenario, error: null };
    } catch (error) {
      console.error("Error creating OTD scenario:", error);
      return { data: null, error: error as Error };
    }
  };

  const duplicateScenario = async (sourceId: string) => {
    if (!vehicleProfileId) return { error: new Error("No vehicle profile") };
    if (scenarios.length >= 5) {
      toast.error("Maximum of 5 scenarios allowed");
      return { error: new Error("Max scenarios reached") };
    }

    const sourceScenario = scenarios.find(s => s.id === sourceId);
    if (!sourceScenario) return { error: new Error("Source scenario not found") };

    // Generate unique name
    const baseName = `${sourceScenario.name} (Copy)`;
    let newName = baseName;
    let counter = 1;
    while (isNameTaken(newName)) {
      counter++;
      newName = `${sourceScenario.name} (Copy ${counter})`;
    }

    let createdScenarioId: string | null = null;
    try {
      // Create the new scenario with copied values
      const { data, error } = await supabase
        .from("otd_scenarios")
        .insert([{
          vehicle_profile_id: vehicleProfileId,
          name: newName,
          msrp: sourceScenario.msrp,
          selling_price: sourceScenario.selling_price,
          documentation_fee: sourceScenario.documentation_fee,
          trade_in_credit: sourceScenario.trade_in_credit,
          sales_tax_rate: sourceScenario.sales_tax_rate,
          title_fee: sourceScenario.title_fee,
          registration_fee: sourceScenario.registration_fee,
          non_taxable_fees: sourceScenario.non_taxable_fees,
          dealership_name: sourceScenario.dealership_name,
          dealership_city: sourceScenario.dealership_city,
          dealership_state: sourceScenario.dealership_state,
          is_counter_offer: false,
        }])
        .select()
        .single();

      if (error) throw error;
      createdScenarioId = data.id;

      // Copy all related items
      const sourceAddons = sourceScenario.dealer_addons || [];
      const sourceOtherFees = sourceScenario.other_fees || [];
      const sourceDiscounts = sourceScenario.dealer_discounts || [];
      const sourceRebates = sourceScenario.rebates || [];
      
      let copiedAddons: DealerAddon[] = [];
      let copiedOtherFees: OtherFee[] = [];
      let copiedDiscounts: DealerDiscount[] = [];
      let copiedRebates: Rebate[] = [];
      
      const copyPromises: Promise<unknown>[] = [];

      if (sourceAddons.length > 0) {
        copyPromises.push(
          (async () => {
            const { data: addonsData, error } = await supabase
              .from("otd_dealer_addons")
              .insert(sourceAddons.map((addon: any) => ({
                otd_scenario_id: data.id,
                name: addon.name,
                amount: addon.amount,
              })))
              .select();
            if (error) throw error;
            if (addonsData) copiedAddons = addonsData.map((a: any) => ({ ...a, amount: Number(a.amount) || 0 }));
          })()
        );
      }

      if (sourceOtherFees.length > 0) {
        copyPromises.push(
          (async () => {
            const { data: feesData, error } = await supabase
              .from("otd_other_fees")
              .insert(sourceOtherFees.map((fee: any) => ({
                otd_scenario_id: data.id,
                name: fee.name,
                amount: fee.amount,
              })))
              .select();
            if (error) throw error;
            if (feesData) copiedOtherFees = feesData.map((f: any) => ({ ...f, amount: Number(f.amount) || 0 }));
          })()
        );
      }

      if (sourceDiscounts.length > 0) {
        copyPromises.push(
          (async () => {
            const { data: discountsData, error } = await supabase
              .from("otd_dealer_discounts")
              .insert(sourceDiscounts.map((discount: any) => ({
                otd_scenario_id: data.id,
                name: discount.name,
                amount: discount.amount,
              })))
              .select();
            if (error) throw error;
            if (discountsData) copiedDiscounts = discountsData.map((d: any) => ({ ...d, amount: Number(d.amount) || 0 }));
          })()
        );
      }

      if (sourceRebates.length > 0) {
        copyPromises.push(
          (async () => {
            const { data: rebatesData, error } = await supabase
              .from("otd_rebates")
              .insert(sourceRebates.map((rebate: any) => ({
                otd_scenario_id: data.id,
                name: rebate.name,
                amount: rebate.amount,
              })))
              .select();
            if (error) throw error;
            if (rebatesData) copiedRebates = rebatesData.map((r: any) => ({ ...r, amount: Number(r.amount) || 0 }));
          })()
        );
      }

      await Promise.all(copyPromises);

      const newScenario: OTDScenario = {
        ...data,
        msrp: Number(data.msrp) || 0,
        selling_price: Number(data.selling_price) || 0,
        documentation_fee: Number(data.documentation_fee) || 0,
        trade_in_credit: Number(data.trade_in_credit) || 0,
        sales_tax_rate: Number(data.sales_tax_rate) || 0,
        title_fee: Number(data.title_fee) || 0,
        registration_fee: Number(data.registration_fee) || 0,
        non_taxable_fees: Number(data.non_taxable_fees) || 0,
        dealership_name: data.dealership_name || null,
        dealership_city: data.dealership_city || null,
        dealership_state: data.dealership_state || null,
        is_counter_offer: data.is_counter_offer || false,
        status: (data.status as "draft" | "saved") || "draft",
        dealer_addons: copiedAddons,
        other_fees: copiedOtherFees,
        dealer_discounts: copiedDiscounts,
        rebates: copiedRebates,
      };

      setScenarios(prev => [...prev, newScenario]);
      return { data: newScenario, error: null };
    } catch (error) {
      // A scenario is created before its child rows. Remove it if any child
      // insert fails so duplication cannot leave an incomplete scenario.
      if (createdScenarioId) {
        const { error: cleanupError } = await supabase
          .from("otd_scenarios")
          .delete()
          .eq("id", createdScenarioId);
        if (cleanupError) {
          console.error("Error cleaning up partially duplicated OTD scenario:", cleanupError);
        }
      }
      console.error("Error duplicating OTD scenario:", error);
      return { data: null, error: error as Error };
    }
  };

  const updateScenario = async (id: string, updates: Partial<OTDScenario>) => {
    // Validate unique name if name is being updated
    if (updates.name && isNameTaken(updates.name, id)) {
      toast.error("A scenario with this name already exists");
      return { data: null, error: new Error("Duplicate name") };
    }

    try {
      const { dealer_addons, other_fees, dealer_discounts, rebates, ...dbUpdates } = updates;
      const { data, error } = await supabase
        .from("otd_scenarios")
        .update(dbUpdates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => s.id === id ? { 
          ...s, 
          ...data,
          msrp: Number(data.msrp) || 0,
          selling_price: Number(data.selling_price) || 0,
          documentation_fee: Number(data.documentation_fee) || 0,
          trade_in_credit: Number(data.trade_in_credit) || 0,
          sales_tax_rate: Number(data.sales_tax_rate) || 0,
          title_fee: Number(data.title_fee) || 0,
          registration_fee: Number(data.registration_fee) || 0,
          non_taxable_fees: Number(data.non_taxable_fees) || 0,
          dealership_name: data.dealership_name || null,
          dealership_city: data.dealership_city || null,
          dealership_state: data.dealership_state || null,
          is_counter_offer: data.is_counter_offer || false,
          status: (data.status as "draft" | "saved") || s.status || "draft",
        } : s)
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating OTD scenario:", error);
      return { data: null, error: error as Error };
    }
  };

  // Soft-delete: moves scenario to trash (auto-purged after 30 days server-side)
  const deleteScenario = async (id: string) => {
    try {
      const { error } = await supabase
        .from("otd_scenarios")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;
      setScenarios(prev => prev.filter(s => s.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting OTD scenario:", error);
      return { error: error as Error };
    }
  };

  const restoreScenario = async (id: string) => {
    try {
      const { error } = await supabase
        .from("otd_scenarios")
        .update({ deleted_at: null })
        .eq("id", id);
      if (error) throw error;
      await fetchScenarios();
      return { error: null };
    } catch (error) {
      console.error("Error restoring OTD scenario:", error);
      return { error: error as Error };
    }
  };

  const purgeScenario = async (id: string) => {
    try {
      const { error } = await supabase
        .from("otd_scenarios")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error("Error permanently deleting OTD scenario:", error);
      return { error: error as Error };
    }
  };

  const fetchDeletedScenarios = async (): Promise<OTDScenario[]> => {
    if (!vehicleProfileId) return [];
    const { data, error } = await supabase
      .from("otd_scenarios")
      .select("*")
      .eq("vehicle_profile_id", vehicleProfileId)
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false });
    if (error) {
      console.error("Error fetching deleted OTD scenarios:", error);
      return [];
    }
    return (data || []) as OTDScenario[];
  };



  // Dealer Addons
  const addDealerAddon = async (scenarioId: string, name: string, amount: number) => {
    try {
      const { data, error } = await supabase
        .from("otd_dealer_addons")
        .insert([{ otd_scenario_id: scenarioId, name, amount }])
        .select()
        .single();

      if (error) throw error;

      const newAddon: DealerAddon = { ...data, amount: Number(data.amount) || 0 };
      
      setScenarios(prev =>
        prev.map(s => s.id === scenarioId ? {
          ...s,
          dealer_addons: [...(s.dealer_addons || []), newAddon],
        } : s)
      );
      return { data: newAddon, error: null };
    } catch (error) {
      console.error("Error adding dealer addon:", error);
      return { data: null, error: error as Error };
    }
  };

  const updateDealerAddon = async (addonId: string, updates: { name?: string; amount?: number }) => {
    try {
      const { data, error } = await supabase
        .from("otd_dealer_addons")
        .update(updates)
        .eq("id", addonId)
        .select()
        .single();

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          dealer_addons: (s.dealer_addons || []).map(a => 
            a.id === addonId ? { ...a, ...data, amount: Number(data.amount) || 0 } : a
          ),
        }))
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating dealer addon:", error);
      return { data: null, error: error as Error };
    }
  };

  const deleteDealerAddon = async (addonId: string) => {
    try {
      const { error } = await supabase
        .from("otd_dealer_addons")
        .delete()
        .eq("id", addonId);

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          dealer_addons: (s.dealer_addons || []).filter(a => a.id !== addonId),
        }))
      );
      return { error: null };
    } catch (error) {
      console.error("Error deleting dealer addon:", error);
      return { error: error as Error };
    }
  };

  // Other Fees
  const addOtherFee = async (scenarioId: string, name: string, amount: number) => {
    try {
      const { data, error } = await supabase
        .from("otd_other_fees")
        .insert([{ otd_scenario_id: scenarioId, name, amount }])
        .select()
        .single();

      if (error) throw error;

      const newFee: OtherFee = { ...data, amount: Number(data.amount) || 0 };
      
      setScenarios(prev =>
        prev.map(s => s.id === scenarioId ? {
          ...s,
          other_fees: [...(s.other_fees || []), newFee],
        } : s)
      );
      return { data: newFee, error: null };
    } catch (error) {
      console.error("Error adding other fee:", error);
      return { data: null, error: error as Error };
    }
  };

  const updateOtherFee = async (feeId: string, updates: { name?: string; amount?: number }) => {
    try {
      const { data, error } = await supabase
        .from("otd_other_fees")
        .update(updates)
        .eq("id", feeId)
        .select()
        .single();

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          other_fees: (s.other_fees || []).map(f => 
            f.id === feeId ? { ...f, ...data, amount: Number(data.amount) || 0 } : f
          ),
        }))
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating other fee:", error);
      return { data: null, error: error as Error };
    }
  };

  const deleteOtherFee = async (feeId: string) => {
    try {
      const { error } = await supabase
        .from("otd_other_fees")
        .delete()
        .eq("id", feeId);

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          other_fees: (s.other_fees || []).filter(f => f.id !== feeId),
        }))
      );
      return { error: null };
    } catch (error) {
      console.error("Error deleting other fee:", error);
      return { error: error as Error };
    }
  };

  // Dealer Discounts
  const addDealerDiscount = async (scenarioId: string, name: string, amount: number) => {
    try {
      const { data, error } = await supabase
        .from("otd_dealer_discounts")
        .insert([{ otd_scenario_id: scenarioId, name, amount }])
        .select()
        .single();

      if (error) throw error;

      const newDiscount: DealerDiscount = { ...data, amount: Number(data.amount) || 0 };
      
      setScenarios(prev =>
        prev.map(s => s.id === scenarioId ? {
          ...s,
          dealer_discounts: [...(s.dealer_discounts || []), newDiscount],
        } : s)
      );
      return { data: newDiscount, error: null };
    } catch (error) {
      console.error("Error adding dealer discount:", error);
      return { data: null, error: error as Error };
    }
  };

  const updateDealerDiscount = async (discountId: string, updates: { name?: string; amount?: number }) => {
    try {
      const { data, error } = await supabase
        .from("otd_dealer_discounts")
        .update(updates)
        .eq("id", discountId)
        .select()
        .single();

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          dealer_discounts: (s.dealer_discounts || []).map(d => 
            d.id === discountId ? { ...d, ...data, amount: Number(data.amount) || 0 } : d
          ),
        }))
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating dealer discount:", error);
      return { data: null, error: error as Error };
    }
  };

  const deleteDealerDiscount = async (discountId: string) => {
    try {
      const { error } = await supabase
        .from("otd_dealer_discounts")
        .delete()
        .eq("id", discountId);

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          dealer_discounts: (s.dealer_discounts || []).filter(d => d.id !== discountId),
        }))
      );
      return { error: null };
    } catch (error) {
      console.error("Error deleting dealer discount:", error);
      return { error: error as Error };
    }
  };

  // Rebates
  const addRebate = async (scenarioId: string, name: string, amount: number) => {
    try {
      const { data, error } = await supabase
        .from("otd_rebates")
        .insert([{ otd_scenario_id: scenarioId, name, amount }])
        .select()
        .single();

      if (error) throw error;

      const newRebate: Rebate = { ...data, amount: Number(data.amount) || 0 };
      
      setScenarios(prev =>
        prev.map(s => s.id === scenarioId ? {
          ...s,
          rebates: [...(s.rebates || []), newRebate],
        } : s)
      );
      return { data: newRebate, error: null };
    } catch (error) {
      console.error("Error adding rebate:", error);
      return { data: null, error: error as Error };
    }
  };

  const updateRebate = async (rebateId: string, updates: { name?: string; amount?: number }) => {
    try {
      const { data, error } = await supabase
        .from("otd_rebates")
        .update(updates)
        .eq("id", rebateId)
        .select()
        .single();

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          rebates: (s.rebates || []).map(r => 
            r.id === rebateId ? { ...r, ...data, amount: Number(data.amount) || 0 } : r
          ),
        }))
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating rebate:", error);
      return { data: null, error: error as Error };
    }
  };

  const deleteRebate = async (rebateId: string) => {
    try {
      const { error } = await supabase
        .from("otd_rebates")
        .delete()
        .eq("id", rebateId);

      if (error) throw error;

      setScenarios(prev =>
        prev.map(s => ({
          ...s,
          rebates: (s.rebates || []).filter(r => r.id !== rebateId),
        }))
      );
      return { error: null };
    } catch (error) {
      console.error("Error deleting rebate:", error);
      return { error: error as Error };
    }
  };

  useEffect(() => {
    fetchScenarios();
  }, [vehicleProfileId]);

  return {
    scenarios,
    loading,
    createScenario,
    duplicateScenario,
    updateScenario,
    deleteScenario,
    restoreScenario,
    purgeScenario,
    fetchDeletedScenarios,

    addDealerAddon,
    updateDealerAddon,
    deleteDealerAddon,
    addOtherFee,
    updateOtherFee,
    deleteOtherFee,
    addDealerDiscount,
    updateDealerDiscount,
    deleteDealerDiscount,
    addRebate,
    updateRebate,
    deleteRebate,
    isNameTaken,
    refetch: fetchScenarios,
  };
};
