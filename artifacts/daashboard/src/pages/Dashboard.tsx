import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BudgetManager } from "@/components/dashboard/BudgetManager";
import { BudgetScenariosSection } from "@/components/dashboard/BudgetScenariosSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Car, Plus, Calculator, BookOpen, Shield, Bot, CreditCard, Wallet, ChevronDown, LayoutDashboard, Scale, LockKeyhole } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { VehicleProfileCard } from "@/components/dashboard/VehicleProfileCard";
import { CreditScoreHistory } from "@/components/dashboard/CreditScoreHistory";
import { IgnitionIndex } from "@/components/dashboard/IgnitionIndex";
import { supabase } from "@/integrations/supabase/client";
import {
  getPendingOtdEstimate,
  restorePendingOtdEstimate,
} from "@/lib/pendingOtdEstimate";

const QUICK_ACTION_STYLE = {
  bg: "bg-accent dark:bg-primary/15",
  iconWrap: "bg-card text-primary dark:bg-card/50 dark:text-primary",
  text: "text-foreground dark:text-foreground",
  sub: "text-primary/70 dark:text-primary/70",
  arrow: "text-primary dark:text-primary",
};

const QUICK_ACTION_CARD_CLASS =
  "group relative flex h-full flex-col gap-3 rounded-2xl p-4 transition-all duration-200";



const Dashboard = () => {
  const location = useLocation();
  const { profiles, loading: profilesLoading } = useVehicleProfiles();
  const { user } = useAuth();
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();
  const atFreeLimit = !hasPurchased && profiles.length >= 1;
  const navigate = useNavigate();
  const [budgetScenarios, setBudgetScenarios] = useState<any[]>([]);
  const [showCreditScore, setShowCreditScore] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [budgetManagerKey, setBudgetManagerKey] = useState('add');
  const [budgetOpenToCreate, setBudgetOpenToCreate] = useState(false);
  const [quickAccessOpen, setQuickAccessOpen] = useState(true);
  const budgetRef = useRef<HTMLDivElement>(null);

  // Restore any pending public OTD estimate that was saved before signup
  useEffect(() => {
    if (!user) return;
    const pending = getPendingOtdEstimate();
    if (!pending) return;
    let cancelled = false;
    (async () => {
      const { vehicleProfileId, error } = await restorePendingOtdEstimate(
        user.id,
        pending,
      );
      if (cancelled) return;
      if (error || !vehicleProfileId) {
        toast.error("Couldn't save your OTD estimate. Please try again.");
        return;
      }
      toast.success(`Saved your ${pending.stateName} OTD estimate`, {
        description: "Vehicle profile and OTD scenario are now in your account.",
        duration: 8000,
        action: {
          label: "Open Profile",
          onClick: () => navigate(`/daashboard/vehicles/${vehicleProfileId}`),
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [user, navigate]);

  const fetchBudgetScenarios = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: budgets } = await supabase
      .from('budget_scenarios')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setBudgetScenarios(budgets || []);
  };

  // Fetch budget scenarios for the user
  useEffect(() => {
    fetchBudgetScenarios();
  }, [profiles]);

  // Scroll budget manager into view when opened
  useEffect(() => {
    if (!showBudget) return;
    const timer = setTimeout(() => {
      budgetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    return () => clearTimeout(timer);
  }, [showBudget]);

  // Reset the "add new" flag when the budget manager is hidden so reopening shows the list
  useEffect(() => {
    if (!showBudget) setBudgetOpenToCreate(false);
  }, [showBudget]);

  // Expand the relevant dashboard section when navigated via checklist links.
  useEffect(() => {
    const hash = location.hash.replace("#", "");
    if (hash === "credit-score") setShowCreditScore(true);
    if (hash === "budget-scenarios") setShowBudget(true);
    if (hash !== "credit-score" && hash !== "budget-scenarios") return;

    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="space-y-1" />

        {/* Quick Access */}
        <Collapsible open={quickAccessOpen} onOpenChange={setQuickAccessOpen}>
          <Card className="bg-card border-0 text-card-foreground shadow-lg rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-accent text-foreground px-6 py-1.5">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="group flex-1 justify-start p-0 h-auto hover:bg-transparent hover:text-foreground"
                >
                  <span className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                    <LayoutDashboard className="h-5 w-5 text-primary/70" />
                    Quick Access
                  </span>
                </Button>
              </CollapsibleTrigger>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-8 w-8 text-foreground hover:bg-white/60"
                  aria-label="Toggle quick access"
                >
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      quickAccessOpen && "-rotate-180"
                    )}
                  />
                </Button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="bg-muted p-4">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    {
                      to: atFreeLimit ? "/upgrade" : "/daashboard/vehicles/new",
                      label: atFreeLimit ? "Upgrade to Add" : "Add Vehicle",
                      subtitle: atFreeLimit ? "Free plan is capped at 1" : "Track a car",
                      Icon: Plus,
                      paywalled: atFreeLimit,
                    },
                    {
                      to: "/knowledge",
                      label: "Knowledge",
                      subtitle: "Learn more",
                      Icon: BookOpen,
                      paywalled: false,
                    },
                    {
                      to: "/tools",
                      label: "Calculators",
                      subtitle: "Crunch numbers",
                      Icon: Calculator,
                      paywalled: false,
                    },
                    {
                      label: "Budget",
                      subtitle: "Manage spending scenarios",
                      Icon: Wallet,
                      action: "toggle-budget",
                      paywalled: false,
                    },
                    {
                      label: "Credit Score",
                      subtitle: "Track your credit history",
                      Icon: CreditCard,
                      action: "toggle-credit-score",
                      paywalled: false,
                    },
                    {
                      label: "Disclaimer Analyst",
                      subtitle: "Read fine print",
                      Icon: Shield,
                      to: "/daashboard/disclaimer-analyst",
                      paywalled: true,
                    },
                    {
                      label: "APR vs. Rebate",
                      subtitle: "Pick the better deal",
                      Icon: Scale,
                      to: "/daashboard/apr-vs-rebate",
                      paywalled: true,
                    },
                  ].map(({ to, label, subtitle, Icon, action, paywalled }) => {
                    const isActive =
                      (action === "toggle-budget" && showBudget) ||
                      (action === "toggle-credit-score" && showCreditScore);
                    const locked = paywalled && !purchaseLoading && !hasPurchased;
                    const content = (
                      <div className={cn(
                        QUICK_ACTION_CARD_CLASS,
                        QUICK_ACTION_STYLE.bg,
                        isActive ? "ring-2 ring-primary/40" : "hover:-translate-y-0.5 hover:shadow-lg"
                      )}>
                        {locked && (
                          <div
                            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-700 shadow-sm dark:border-amber-800/50 dark:bg-amber-950/60 dark:text-amber-300"
                            title="Premium feature"
                          >
                            <LockKeyhole className="h-3.5 w-3.5" />
                          </div>
                        )}
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-sm", QUICK_ACTION_STYLE.iconWrap)}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className={cn("text-sm font-semibold leading-tight", QUICK_ACTION_STYLE.text)}>{label}</div>
                          <div className={cn("text-xs", QUICK_ACTION_STYLE.sub)}>{subtitle}</div>
                        </div>
                      </div>
                    );

                    if (action === "toggle-budget") {
                      return (
                        <button
                          key={label}
                          onClick={() => {
                            if (budgetScenarios.length >= 3) {
                              setShowBudget(false);
                              setBudgetOpenToCreate(false);
                              setEditingBudgetId(null);
                              toast.info("You've reached the maximum of 3 budget scenarios", {
                                description: "Edit or delete one of your existing scenarios to make room for a new one.",
                                duration: 6000,
                              });
                              document.getElementById("budget-scenarios")?.scrollIntoView({ behavior: "smooth", block: "start" });
                              return;
                            }
                            setEditingBudgetId(null);
                            setBudgetOpenToCreate(true);
                            setBudgetManagerKey(`add-${Date.now()}`);
                            setShowBudget(true);
                          }}
                          className="text-left h-full"
                        >
                          {content}
                        </button>
                      );
                    }

                    if (action === "toggle-credit-score") {
                      return (
                        <button
                          key={label}
                          onClick={() => setShowCreditScore(!showCreditScore)}
                          className="h-full w-full text-left"
                        >
                          {content}
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={to}
                        to={to!}
                        className="text-left h-full"
                      >
                        {content}
                      </Link>
                    );
                  })}

                  {/* daash Assistant - Bottom-right square action */}
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent("open-daash-chat"))}
                    className="h-full w-full text-left"
                    aria-label={
                      !purchaseLoading && !hasPurchased
                        ? "Open locked daash premium assistant"
                        : "Open daash assistant"
                    }
                  >
                    <div className={cn(
                      QUICK_ACTION_CARD_CLASS,
                      QUICK_ACTION_STYLE.bg,
                      "hover:-translate-y-0.5 hover:shadow-lg"
                    )}>
                      {!purchaseLoading && !hasPurchased && (
                        <div
                          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-700 shadow-sm dark:border-amber-800/50 dark:bg-amber-950/60 dark:text-amber-300"
                          title="Premium feature"
                        >
                          <LockKeyhole className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm", QUICK_ACTION_STYLE.iconWrap)}>
                        <Bot className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className={cn("text-sm font-semibold leading-tight", QUICK_ACTION_STYLE.text)}>daash</div>
                        <div className={cn("text-xs", QUICK_ACTION_STYLE.sub)}>Ask anything</div>
                      </div>
                    </div>
                  </button>

                  {showCreditScore && (
                    <div id="credit-score" className="col-span-2">
                      <CreditScoreHistory />
                    </div>
                  )}
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Ignition Index */}
        <IgnitionIndex />

        {/* Vehicle Profiles Section */}
        <Card
          id="vehicle-profiles"
          className="bg-card border-0 text-card-foreground shadow-lg rounded-2xl overflow-hidden"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-accent text-foreground px-6 py-1.5">
            <div>
              <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <Car className="h-5 w-5 text-primary/70" />
                Vehicle Profiles
              </CardTitle>
            </div>
            {(profiles.length > 0 || budgetScenarios.length > 0) && (
              atFreeLimit ? (
                <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-foreground hover:bg-white/60" asChild aria-label="Upgrade to add more vehicles">
                  <Link to="/upgrade">
                    <Plus className="h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-foreground hover:bg-white/60" asChild aria-label="Add vehicle profile">
                  <Link to="/daashboard/vehicles/new">
                    <Plus className="h-4 w-4" />
                  </Link>
                </Button>
              )
            )}
          </CardHeader>
          <CardContent className="bg-muted p-4">
            {profilesLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : profiles.length === 0 ? (
              <div className="text-center py-10">
                <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-4">
                  <Car className="h-8 w-8 text-primary/80" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">No vehicles yet</h3>
                <p className="text-muted-foreground mb-4 max-w-sm mx-auto text-sm">
                  Create your first vehicle profile to start tracking your car shopping journey.
                </p>
                <Button asChild className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 h-8 w-8 p-0" aria-label="Create vehicle profile">
                  <Link to="/daashboard/vehicles/new">
                    <Plus className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {profiles.slice(0, 6).map((profile) => (
                  <VehicleProfileCard key={profile.id} profile={profile} />
                ))}
              </div>
            )}

            {profiles.length > 6 && (
              <div className="mt-6 text-center">
                <Button asChild variant="outline" className="rounded-lg border-slate-200 text-foreground hover:bg-slate-100 hover:text-foreground">
                  <Link to="/daashboard/vehicles">
                    View All Vehicles ({profiles.length})
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Budget Scenarios Section */}
        <BudgetScenariosSection
          scenarios={budgetScenarios}
          onAddClick={() => {
            setEditingBudgetId(null);
            setBudgetOpenToCreate(true);
            setBudgetManagerKey(`add-${Date.now()}`);
            setShowBudget(true);
          }}
          onScenarioClick={(id) => {
            setEditingBudgetId(id);
            setBudgetOpenToCreate(false);
            setBudgetManagerKey(`edit-${id}`);
            setShowBudget(true);
          }}
          onScenarioClose={(id) => {
            if (editingBudgetId === id) {
              setShowBudget(false);
              setEditingBudgetId(null);
            }
          }}
          onScenarioDeleted={(id) => {
            setBudgetScenarios((prev) => prev.filter((s) => s.id !== id));
            if (editingBudgetId === id) {
              setShowBudget(false);
              setEditingBudgetId(null);
            }
            fetchBudgetScenarios();
          }}
        />

        {/* Budget Manager - opens right below the scenario cards for visibility */}
        {showBudget && (
          <div id="budget-manager" ref={budgetRef}>
            <BudgetManager
              key={budgetManagerKey}
              formOnly
              hideAddButtonWhenEmpty={budgetScenarios.length === 0}
              initialScenarioId={editingBudgetId}
              openToCreate={budgetOpenToCreate}
              onEditStarted={() => setEditingBudgetId(null)}
              onScenariosChange={fetchBudgetScenarios}
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
