import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { getReadTopics, getToolsUsed, hydrateIgnitionProgressFromProfile } from "@/lib/ignitionIndexTracking";
import { knowledgeTopics } from "@/data/knowledgeTopics";

export interface IgnitionIndexStep {
  key: string;
  label: string;
  done: boolean;
  href?: string;
  detail?: string;
  optional?: boolean;
}

export function useIgnitionIndex() {
  const { user } = useAuth();
  const [steps, setSteps] = useState<IgnitionIndexStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onUpdate = () => setTick((n) => n + 1);
    window.addEventListener("ignition-index-updated", onUpdate);
    return () => window.removeEventListener("ignition-index-updated", onUpdate);
  }, []);

  useEffect(() => {
    if (!user) return;
    void hydrateIgnitionProgressFromProfile(user.id).then(() => setTick((n) => n + 1));
  }, [user]);

  const compute = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const sb = supabase as any;
    const [profileRes, budgetsRes, vehiclesRes, otdRes, disclaimerRes] = await Promise.all([
      sb.from("profiles").select("credit_score").eq("user_id", user.id).maybeSingle(),
      sb.from("budget_scenarios").select("max_monthly_payment, max_vehicle_price").eq("user_id", user.id),
      sb
        .from("vehicle_profiles")
        .select("id, needs, wants, trade_in_vehicle, trade_in_value, trade_in_valuation_notes, trade_in_payoff")
        .eq("user_id", user.id),
      sb.from("otd_scenarios").select("msrp, selling_price, status").eq("user_id", user.id),
      sb.from("disclaimer_analyses").select("id").eq("user_id", user.id).limit(1),
    ]);

    const vehicles: any[] = vehiclesRes.data ?? [];
    let dealCount = 0;
    if (vehicles.length > 0) {
      const { count } = await sb
        .from("deals")
        .select("id", { count: "exact", head: true })
        .in("vehicle_profile_id", vehicles.map((v) => v.id));
      dealCount = count ?? 0;
    }

    const validTopicKeys = new Set(knowledgeTopics.map((topic) => topic.slug));
    const readTopics = new Set([...getReadTopics()].filter((key) => validTopicKeys.has(key)));
    const toolsUsed = getToolsUsed();
    const totalTopics = knowledgeTopics.length;

    const creditScore = Number(profileRes.data?.creditScore ?? profileRes.data?.credit_score);
    const hasCreditScore = Number.isFinite(creditScore) && creditScore >= 300 && creditScore <= 850;
    const hasBudget = (budgetsRes.data ?? []).some((budget: any) =>
      Number(budget.max_monthly_payment) > 0 || Number(budget.max_vehicle_price) > 0,
    );
    const hasVehicle = vehicles.length > 0;
    const hasNeedsWants = vehicles.some(
      (v) => (v.needs && v.needs.trim().length > 0) || (v.wants && v.wants.trim().length > 0),
    );
    const tradeVehicles = vehicles.filter((v) => v.trade_in_vehicle && v.trade_in_vehicle.trim().length > 0);
    const hasTradeIn = tradeVehicles.length > 0;
    const hasTradeAppraisal = tradeVehicles.some(
      (v) => Number(v.trade_in_value) > 0 || (v.trade_in_valuation_notes && v.trade_in_valuation_notes.trim().length > 0),
    );
    const hasTradePayoff = tradeVehicles.some((v) => v.trade_in_payoff != null && Number(v.trade_in_payoff) >= 0);
    const hasOtd = (otdRes.data ?? []).some((scenario: any) =>
      scenario.status === "saved" && (Number(scenario.msrp) > 0 || Number(scenario.selling_price) > 0),
    );
    const hasDisclaimer = (disclaimerRes.data?.length ?? 0) > 0;

    const firstVehicleId = vehicles.length > 0 ? vehicles[0].id : null;
    const vehicleHref = firstVehicleId
      ? `/daashboard/vehicles/${firstVehicleId}`
      : "/daashboard/vehicles/new";
    const vehicleSectionHref = (section: string) =>
      firstVehicleId ? `${vehicleHref}#${section}` : vehicleHref;

    const next: IgnitionIndexStep[] = [
      {
        key: "topics",
        label: `Read all ${totalTopics} essential topics`,
        done: readTopics.size >= totalTopics,
        detail: `${Math.min(readTopics.size, totalTopics)}/${totalTopics} read`,
        href: "/knowledge",
      },
      {
        key: "credit",
        label: "Enter your credit score",
        done: hasCreditScore,
        href: "/daashboard#credit-score",
      },
      {
        key: "affordability",
        label: "Run the Car Affordability Calculator",
        done: toolsUsed.has("affordability"),
        href: "/tools/affordability",
      },
      {
        key: "interest-rate",
        label: "Run the Interest Rate Comparison",
        done: toolsUsed.has("interest-rate"),
        href: "/tools/interest-rate",
      },
      {
        key: "budget",
        label: "Complete a Budget Scenario",
        done: hasBudget,
        href: "/daashboard#budget-scenarios",
      },
      {
        key: "vehicle",
        label: "Complete a Vehicle Profile",
        done: hasVehicle,
        href: vehicleHref,
      },
      {
        key: "needs-wants",
        label: "Add Needs and Wants",
        done: hasNeedsWants,
        href: vehicleSectionHref("needs-wants"),
      },
      {
        key: "trade-appraisal",
        label: "Obtain Trade-In Appraisal",
        done: hasTradeAppraisal,
        detail: hasTradeIn ? undefined : "Only if you have a trade-in",
        optional: !hasTradeIn,
        href: vehicleSectionHref("trade-in"),
      },
      {
        key: "trade-payoff",
        label: "Record Trade-In Payoff",
        done: hasTradePayoff,
        detail: "Only if you owe on your trade-in",
        optional: true,
        href: vehicleSectionHref("trade-in"),
      },
      {
        key: "disclaimer",
        label: "Run an ad through the Disclaimer Analyst",
        done: hasDisclaimer,
        href: "/daashboard/disclaimer-analyst",
      },
      {
        key: "otd",
        label: "Save a completed Out-the-Door calculation",
        done: hasOtd,
        href: vehicleSectionHref("otd-price"),
      },
      {
        key: "deal",
        label: "Complete a Build Your Deal",
        done: dealCount > 0,
        href: vehicleSectionHref("build-your-deal"),
      },
    ];

    setSteps(next);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    compute();
  }, [compute, tick]);

  const required = steps.filter((s) => !s.optional);
  const completed = required.filter((s) => s.done).length;
  const total = required.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { steps, loading, completed, total, percent };
}
