import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export const BUDGET_CHECKLIST_ITEMS = [
  { key: "calculate_mab", label: "Calculate your MAB (10% of gross monthly income)" },
  { key: "get_insurance_quotes", label: "Get actual insurance quotes for the type of car you want" },
  { key: "estimate_gas_cost", label: "Estimate your monthly gas cost based on your real driving" },
  { key: "set_maintenance_target", label: "Set a monthly maintenance savings target" },
  { key: "subtract_running_costs", label: "Subtract all running costs from your MAB to find your max payment" },
  { key: "use_loan_calculator", label: "Use a loan calculator with a 48-month term to find your price range" },
  { key: "add_taxes_fees", label: "Add 10% to that price range to account for taxes and fees" },
  { key: "save_down_payment", label: "Save up your 20% down payment (minimum)" },
  { key: "shop_within_budget", label: "Shop for cars within your actual budget, not your dream budget" },
];

export const useBudgetChecklist = () => {
  const { user } = useAuth();
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  // Fetch completed items from database
  const fetchCompletedItems = useCallback(async () => {
    if (!user) {
      setCompletedItems(new Set());
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("budget_checklist_items")
        .select("item_key, is_completed")
        .eq("user_id", user.id);

      if (error) throw error;

      const completed = new Set(
        (data as any[])?.filter((item: any) => item.is_completed).map((item: any) => item.item_key) || []
      );
      setCompletedItems(completed);
    } catch (error) {
      console.error("Error fetching checklist items:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCompletedItems();
  }, [fetchCompletedItems]);

  const toggleItem = async (itemKey: string) => {
    if (!user) return;

    const isCurrentlyCompleted = completedItems.has(itemKey);
    const newCompleted = new Set(completedItems);

    if (isCurrentlyCompleted) {
      newCompleted.delete(itemKey);
    } else {
      newCompleted.add(itemKey);
    }
    setCompletedItems(newCompleted);

    try {
      // Upsert the item - insert if doesn't exist, update if exists
      const { error } = await supabase
        .from("budget_checklist_items")
        .upsert(
          {
            user_id: user.id,
            item_key: itemKey,
            is_completed: !isCurrentlyCompleted,
          },
          {
            onConflict: "user_id,item_key",
          }
        );

      if (error) throw error;
    } catch (error) {
      console.error("Error updating checklist item:", error);
      // Revert on error
      if (isCurrentlyCompleted) {
        newCompleted.add(itemKey);
      } else {
        newCompleted.delete(itemKey);
      }
      setCompletedItems(newCompleted);
    }
  };

  const isCompleted = (itemKey: string) => completedItems.has(itemKey);

  const completedCount = completedItems.size;
  const totalCount = BUDGET_CHECKLIST_ITEMS.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return {
    items: BUDGET_CHECKLIST_ITEMS,
    isCompleted,
    toggleItem,
    loading,
    completedCount,
    totalCount,
    progressPercentage,
    isLoggedIn: !!user,
  };
};
