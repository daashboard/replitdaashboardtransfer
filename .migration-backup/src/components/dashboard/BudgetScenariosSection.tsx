import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Wallet, Plus, ChevronRight, Edit, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface BudgetScenario {
  id: string;
  name: string;
  max_monthly_payment: number | null;
  max_vehicle_price: number | null;
  interest_rate: number | null;
  created_at: string;
}

interface BudgetScenariosSectionProps {
  scenarios: BudgetScenario[];
  onAddClick?: () => void;
  onScenarioClick?: (scenarioId: string) => void;
  onScenarioClose?: (scenarioId: string) => void;
  onScenarioDeleted?: (scenarioId: string) => void;
}

const LOAN_TERMS = [36, 48, 60, 72];
const DEFAULT_INTEREST_RATE = 6.0;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const calculateMonthlyPayment = (principal: number, annualRate: number, termMonths: number): number => {
  if (principal <= 0 || termMonths <= 0) return 0;
  if (annualRate <= 0) return principal / termMonths;

  const monthlyRate = annualRate / 100 / 12;
  const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);
  return payment;
};

const calculateMaxPrice = (monthlyPayment: number, annualRate: number, termMonths: number): number => {
  if (monthlyPayment <= 0 || termMonths <= 0) return 0;
  if (annualRate <= 0) return monthlyPayment * termMonths;

  const monthlyRate = annualRate / 100 / 12;
  const maxPrice = monthlyPayment * (Math.pow(1 + monthlyRate, termMonths) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, termMonths));
  return maxPrice;
};

const getTermTableData = (scenario: BudgetScenario) => {
  const rate = scenario.interest_rate ?? DEFAULT_INTEREST_RATE;

  if (scenario.max_monthly_payment) {
    return LOAN_TERMS.map((term) => ({
      term,
      value: calculateMaxPrice(scenario.max_monthly_payment!, rate, term),
    }));
  } else if (scenario.max_vehicle_price) {
    return LOAN_TERMS.map((term) => ({
      term,
      value: calculateMonthlyPayment(scenario.max_vehicle_price!, rate, term),
    }));
  }
  return [];
};

export const BudgetScenariosSection = ({
  scenarios,
  onAddClick,
  onScenarioClick,
  onScenarioClose,
  onScenarioDeleted,
}: BudgetScenariosSectionProps) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { error } = await supabase
      .from("budget_scenarios")
      .delete()
      .eq("id", pendingDelete.id);
    setDeleting(false);

    if (error) {
      toast.error("Could not delete budget scenario", { description: error.message });
      return;
    }

    toast.success(`"${pendingDelete.name}" deleted`);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.delete(pendingDelete.id);
      return next;
    });
    onScenarioClose?.(pendingDelete.id);
    onScenarioDeleted?.(pendingDelete.id);
    setPendingDelete(null);
  };

  if (scenarios.length === 0) return null;

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Card
      id="budget-scenarios"
      className="bg-card border-0 text-card-foreground shadow-lg rounded-2xl overflow-hidden"
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-accent text-foreground px-6 py-1.5">
        <div>
          <CardTitle className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Wallet className="h-5 w-5 text-primary/70" />
            Budget Scenarios
          </CardTitle>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full h-8 w-8 text-foreground hover:bg-white/60"
          onClick={onAddClick}
          aria-label="Add budget scenario"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="bg-muted p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {scenarios.map((scenario) => {
            const isMonthly = scenario.max_monthly_payment != null;
            const amount = isMonthly
              ? scenario.max_monthly_payment
              : scenario.max_vehicle_price;
            const label = isMonthly ? "Max Monthly" : "Max OTD";
            const rate = scenario.interest_rate ?? 6.0;
            const isOpen = expandedIds.has(scenario.id);
            const termData = getTermTableData(scenario);

            return (
              <Collapsible
                key={scenario.id}
                open={isOpen}
                onOpenChange={(open) => {
                  toggleExpanded(scenario.id);
                  if (!open) onScenarioClose?.(scenario.id);
                }}
                className="group"
              >
                <CollapsibleTrigger asChild>
                  <button className="relative block w-full overflow-hidden rounded-2xl border border-white/60 bg-white/40 backdrop-blur-xl p-3 shadow-[0_8px_32px_rgba(15,23,42,0.08)] text-left transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/50 hover:shadow-[0_12px_40px_rgba(15,23,42,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
                    <div className="relative flex items-center gap-3">
                      <div className="h-14 w-14 bg-slate-100/60 border border-white/60 flex items-center justify-center rounded-xl flex-shrink-0">
                        <Wallet className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm sm:text-base tracking-tight text-foreground truncate">
                          {scenario.name || "Untitled Budget"}
                        </h3>
                        <div className="mt-1.5 flex flex-col gap-0.5">
                          <span className="text-xs text-muted-foreground">
                            {label}:{" "}
                            <span className="font-semibold text-foreground">
                              {amount != null ? formatCurrency(amount) : "—"}
                            </span>
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {rate.toFixed(1)}% APR
                          </span>
                        </div>
                      </div>
                      <div className="text-slate-300 pr-1 transition-colors group-hover:text-slate-900 flex-shrink-0">
                        <ChevronRight
                          className={cn(
                            "h-5 w-5 transition-transform duration-200",
                            isOpen && "rotate-90"
                          )}
                        />
                      </div>
                    </div>
                  </button>
                </CollapsibleTrigger>

                <CollapsibleContent className="overflow-hidden transition-all duration-300 ease-in-out data-[state=closed]:max-h-0 data-[state=closed]:opacity-0 data-[state=open]:max-h-[500px] data-[state=open]:opacity-100">
                  <div className="mt-2 rounded-xl border border-white/60 bg-white/50 backdrop-blur-md p-3 shadow-[0_4px_20px_rgba(15,23,42,0.06)]">
                    <p className="text-xs text-muted-foreground mb-2">
                      {isMonthly
                        ? "Max affordable price by loan term:"
                        : "Monthly payment by loan term:"}
                    </p>

                    {/* Mobile term grid */}
                    <div className="grid grid-cols-2 gap-2 sm:hidden">
                      {termData.map((data, idx) => (
                        <div
                          key={idx}
                          className="bg-white/40 rounded-lg p-2 text-center"
                        >
                          <div className="text-xs text-muted-foreground">{data.term} mos</div>
                          <div className="font-semibold text-sm">{formatCurrency(data.value)}</div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop term table */}
                    <div className="hidden sm:block">
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            {LOAN_TERMS.map((term) => (
                              <TableHead
                                key={term}
                                className="text-center h-8 text-xs font-medium"
                              >
                                {term} mos
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow className="hover:bg-transparent">
                            {termData.map((data, idx) => (
                              <TableCell
                                key={idx}
                                className="text-center py-2 font-semibold text-sm"
                              >
                                {formatCurrency(data.value)}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>

                    <div className="mt-3 flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg bg-white/60 hover:bg-white/80 border-white/70"
                        onClick={() => onScenarioClick?.(scenario.id)}
                      >
                        <Edit className="h-3.5 w-3.5 mr-1.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg bg-white/60 hover:bg-destructive/10 border-white/70 text-destructive hover:text-destructive"
                        onClick={() => setPendingDelete({ id: scenario.id, name: scenario.name || "Untitled Budget" })}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                        Delete
                      </Button>
                    </div>

                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </CardContent>

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this budget scenario?</AlertDialogTitle>
            <AlertDialogDescription>
              "{pendingDelete?.name}" will be permanently removed. This can't be undone and won't
              affect your other budget scenarios.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};
