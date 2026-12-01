import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { SECTION_META } from "@/lib/sectionMeta";
import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import { supabase } from "@/integrations/supabase/client";

interface Step {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  buttonLabel: string;
  completed: boolean;
}

const QuickStart = () => {
  const { profiles } = useVehicleProfiles();
  const [hasBudget, setHasBudget] = useState(false);
  const [hasUsedCalculator, setHasUsedCalculator] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkProgress = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const [budgetRes, calcRes] = await Promise.all([
        supabase.from("budget_scenarios").select("id").eq("user_id", user.id).limit(1),
        supabase.from("budget_checklist_items").select("id").eq("user_id", user.id).eq("item_key", "quickstart_calculator").eq("is_completed", true).limit(1),
      ]);

      setHasBudget((budgetRes.data?.length ?? 0) > 0);
      setHasUsedCalculator((calcRes.data?.length ?? 0) > 0);
      setLoading(false);
    };
    checkProgress();
  }, []);

  const steps: Step[] = [
    {
      id: "knowledge",
      title: "Explore the Knowledge Base",
      description: "Learn the fundamentals of car buying — from understanding pricing to negotiation tactics.",
      icon: SECTION_META.knowledge.icon,
      href: "/knowledge",
      buttonLabel: "Browse Topics",
      completed: false, // always available, no completion tracking
    },
    {
      id: "calculators",
      title: "Tinker with Affordability Calculators",
      description: "Run the numbers before you shop. See what you can truly afford based on your income and expenses.",
      icon: SECTION_META.tools.icon,
      href: "/tools",
      buttonLabel: "Open Calculators",
      completed: hasUsedCalculator,
    },
    {
      id: "budget",
      title: "Create a Budget Scenario",
      description: "Set your monthly payment ceiling and price range so every deal you build is grounded in reality.",
      icon: SECTION_META.budget.icon,
      href: "/daashboard",
      buttonLabel: "Set Your Budget",
      completed: hasBudget,
    },
    {
      id: "vehicle",
      title: "Create a Vehicle Profile",
      description: "Start tracking a vehicle you're interested in — add the VIN, dealership info, and build your first deal.",
      icon: SECTION_META.vehicle.icon,
      href: "/daashboard/vehicles/new",
      buttonLabel: "Add a Vehicle",
      completed: profiles.length > 0,
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPercent = (completedCount / steps.length) * 100;

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          {(() => { const Icon = SECTION_META.quickStart.icon; return (
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-2">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          ); })()}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Quick Start</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Follow these steps to get the most out of daashboard from day one.
          </p>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Your progress</span>
            <span className="font-medium">{completedCount} / {steps.length} completed</span>
          </div>
          <Progress value={progressPercent} className="h-2.5" />
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => (
            <Card
              key={step.id}
              className={`border transition-all duration-200 ${
                step.completed
                  ? "border-primary/30 bg-primary/5"
                  : "hover:border-primary/20 hover:shadow-md"
              }`}
            >
              <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                {/* Step number / check */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                    step.completed
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {step.completed ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <step.icon className="h-4 w-4 text-primary flex-shrink-0" />
                    <h3 className="font-semibold text-sm sm:text-base">{step.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                  <Button asChild size="sm" variant={step.completed ? "outline" : "default"} className="mt-1 rounded-lg">
                    <Link to={step.href}>
                      {step.completed ? "Revisit" : step.buttonLabel}
                      <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        {completedCount >= 2 && (
          <div className="text-center pt-2">
            <p className="text-sm text-muted-foreground mb-3">Ready to dive in?</p>
            <Button asChild size="lg" className="rounded-xl">
              <Link to="/daashboard">Go to daashboard</Link>
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default QuickStart;
