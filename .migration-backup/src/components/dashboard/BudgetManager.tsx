import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Plus, 
  Trash2, 
  Save, 
  X, 
  DollarSign,
  Edit,
  Wallet,
  Info,
  ChevronRight,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useUserProfile } from "@/hooks/useUserProfile";
import { defaultAprForCreditScore } from "@/lib/creditRateDefaults";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface BudgetScenario {
  id: string;
  name: string;
  max_monthly_payment: number | null;
  max_vehicle_price: number | null;
  interest_rate: number | null;
  budget_type: 'monthly' | 'otd';
  created_at: string;
  updated_at: string;
}

const MAX_SCENARIOS = 3;
const LOAN_TERMS = [36, 48, 60, 72];
const DEFAULT_INTEREST_RATE = 6.0;

const formatCurrency = (value: number) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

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

const FieldWithTooltip = ({ label, tooltip, children }: { label: string; tooltip: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <Label className="flex items-center gap-1 text-sm">
      {label}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-3 w-3 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p className="text-xs">{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </Label>
    {children}
  </div>
);

export const BudgetManager = ({ 
  hideAddButtonWhenEmpty = false,
  initialScenarioId = null,
  openToCreate = false,
  formOnly = false,
  onEditStarted,
  onScenariosChange,
}: { 
  hideAddButtonWhenEmpty?: boolean;
  initialScenarioId?: string | null;
  openToCreate?: boolean;
  formOnly?: boolean;
  onEditStarted?: () => void;
  onScenariosChange?: () => void;
} = {}) => {
  const { profile } = useUserProfile();
  const suggestedApr = defaultAprForCreditScore(profile?.credit_score);
  const suggestedName = () => {
    const now = new Date();
    return `Budget ${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  };
  const [scenarios, setScenarios] = useState<BudgetScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [formName, setFormName] = useState("");
  const [formBudgetType, setFormBudgetType] = useState<'monthly' | 'otd'>('monthly');
  const [formMonthlyPayment, setFormMonthlyPayment] = useState<string>("");
  const [formOtdPrice, setFormOtdPrice] = useState<string>("");
  const [formInterestRate, setFormInterestRate] = useState<string>(suggestedApr.toFixed(1));

  // Expand/collapse scenario details
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const fetchScenarios = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('budget_scenarios')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error("Failed to load budget scenarios");
    } else {
      const mappedData = (data || []).map(s => ({
        ...s,
        budget_type: s.max_monthly_payment ? 'monthly' : 'otd',
        interest_rate: s.interest_rate ?? DEFAULT_INTEREST_RATE
      })) as BudgetScenario[];
      setScenarios(mappedData);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchScenarios();
  }, []);

  const handledEditIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!initialScenarioId || loading || scenarios.length === 0) return;
    if (openToCreateRef.current || isCreating) return;
    if (handledEditIdRef.current === initialScenarioId) return;
    const scenario = scenarios.find((s) => s.id === initialScenarioId);
    if (scenario) {
      handledEditIdRef.current = initialScenarioId;
      startEdit(scenario);
      onEditStarted?.();
    }
  }, [initialScenarioId, loading, scenarios, isCreating]);

  const openToCreateRef = useRef(openToCreate);
  useEffect(() => {
    if (openToCreateRef.current) {
      resetForm();
      setIsCreating(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const resetForm = () => {
    setFormName(suggestedName());
    setFormBudgetType('monthly');
    setFormMonthlyPayment("");
    setFormOtdPrice("");
    setFormInterestRate(suggestedApr.toFixed(1));
    setIsCreating(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (editingId) return;
    if (!formName.trim()) {
      toast.error("Please enter a scenario name");
      return;
    }

    if (formBudgetType === 'monthly' && !formMonthlyPayment) {
      toast.error("Please enter a max monthly payment");
      return;
    }

    if (formBudgetType === 'otd' && !formOtdPrice) {
      toast.error("Please enter a max Out-the-Door price");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please log in to save budget scenarios");
      return;
    }

    const insertData = {
      user_id: user.id,
      name: formName.trim(),
      max_monthly_payment: formBudgetType === 'monthly' ? parseFloat(formMonthlyPayment) : null,
      max_vehicle_price: formBudgetType === 'otd' ? parseFloat(formOtdPrice) : null,
      interest_rate: parseFloat(formInterestRate) || DEFAULT_INTEREST_RATE,
    };

    const { error } = await supabase
      .from('budget_scenarios')
      .insert(insertData);

    if (error) {
      toast.error("Failed to create budget scenario");
    } else {
      toast.success(`Budget scenario "${formName.trim()}" created`, {
        description: "Use it to compare vehicles and dealer quotes.",
        duration: 5000,
      });
      handledEditIdRef.current = null;
      resetForm();
      fetchScenarios();
      onScenariosChange?.();
    }
  };

  const handleUpdate = async () => {
    if (!editingId || isCreating) return;

    if (!formName.trim()) {
      toast.error("Please enter a scenario name");
      return;
    }

    const updateData = {
      name: formName.trim(),
      max_monthly_payment: formBudgetType === 'monthly' ? parseFloat(formMonthlyPayment) || null : null,
      max_vehicle_price: formBudgetType === 'otd' ? parseFloat(formOtdPrice) || null : null,
      interest_rate: parseFloat(formInterestRate) || DEFAULT_INTEREST_RATE,
    };

    const { error } = await supabase
      .from('budget_scenarios')
      .update(updateData)
      .eq('id', editingId);

    if (error) {
      toast.error("Failed to update budget scenario");
    } else {
      toast.success("Budget scenario updated");
      resetForm();
      fetchScenarios();
      onScenariosChange?.();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('budget_scenarios')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error("Failed to delete budget scenario");
    } else {
      toast.success("Budget scenario deleted");
      fetchScenarios();
      onScenariosChange?.();
    }
  };

  const startEdit = (scenario: BudgetScenario) => {
    setEditingId(scenario.id);
    setFormName(scenario.name);
    setFormBudgetType(scenario.max_monthly_payment ? 'monthly' : 'otd');
    setFormMonthlyPayment(scenario.max_monthly_payment?.toString() || "");
    setFormOtdPrice(scenario.max_vehicle_price?.toString() || "");
    setFormInterestRate((scenario.interest_rate ?? DEFAULT_INTEREST_RATE).toString());
    setIsCreating(false);
  };

  const getTermTableData = (scenario: BudgetScenario) => {
    const rate = scenario.interest_rate ?? DEFAULT_INTEREST_RATE;
    
    if (scenario.max_monthly_payment) {
      return LOAN_TERMS.map(term => ({
        term,
        value: calculateMaxPrice(scenario.max_monthly_payment!, rate, term),
        label: 'Max Price'
      }));
    } else if (scenario.max_vehicle_price) {
      return LOAN_TERMS.map(term => ({
        term,
        value: calculateMonthlyPayment(scenario.max_vehicle_price!, rate, term),
        label: 'Monthly'
      }));
    }
    return [];
  };

  const canCreate = scenarios.length < MAX_SCENARIOS;

  const formPanel = (isCreating || editingId) ? (
    <div className="p-4 border border-primary/20 rounded-xl bg-primary/5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">
          {isCreating ? "New Budget Scenario" : "Edit Budget Scenario"}
        </h4>
        <Button variant="ghost" size="sm" onClick={resetForm}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FieldWithTooltip 
          label="Scenario Name" 
          tooltip="Give your budget a descriptive name like 'Conservative' or 'Max Budget'"
        >
          <Input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="e.g., My Max Budget"
          />
        </FieldWithTooltip>
        
        <FieldWithTooltip 
          label="Budget Type" 
          tooltip="Choose whether to set your budget by monthly payment or total Out-the-Door price"
        >
          <Select value={formBudgetType} onValueChange={(v: 'monthly' | 'otd') => setFormBudgetType(v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly Payment</SelectItem>
              <SelectItem value="otd">Out-the-Door Price</SelectItem>
            </SelectContent>
          </Select>
        </FieldWithTooltip>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formBudgetType === 'monthly' ? (
          <FieldWithTooltip 
            label="Max Monthly Payment ($)" 
            tooltip="The maximum monthly payment you're comfortable with"
          >
            <Input
              type="number"
              value={formMonthlyPayment}
              onChange={(e) => setFormMonthlyPayment(e.target.value)}
              placeholder="$0.00"
            />
          </FieldWithTooltip>
        ) : (
          <FieldWithTooltip 
            label="Max Out-the-Door (OTD) Price ($)" 
            tooltip="The maximum total price you're willing to pay including all taxes and fees"
          >
            <Input
              type="number"
              value={formOtdPrice}
              onChange={(e) => setFormOtdPrice(e.target.value)}
              placeholder="$0.00"
            />
          </FieldWithTooltip>
        )}

        <FieldWithTooltip 
          label="Interest Rate (%)" 
          tooltip="The annual interest rate (APR) for calculating loan payments"
        >
          <Input
            type="number"
            step="0.1"
            value={formInterestRate}
            onChange={(e) => setFormInterestRate(e.target.value)}
            placeholder="e.g., 6.0"
          />
        </FieldWithTooltip>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={resetForm}>
          Cancel
        </Button>
        <Button size="sm" onClick={editingId ? handleUpdate : handleCreate}>
          <Save className="h-4 w-4 mr-1" />
          {editingId ? "Update" : "Save"}
        </Button>
      </div>
    </div>
  ) : null;

  if (loading && formOnly) return null;

  if (loading) {
    return (
      <Card className="border shadow-sm rounded-2xl">
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // When used inline below the dashboard card, only render the form panel — no duplicate card/header.
  if (formOnly) {
    return formPanel;
  }

  return (
    <Card className="border shadow-sm rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 px-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg font-semibold flex items-center gap-2">
          <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          Budget Scenarios
        </CardTitle>
        {canCreate && !isCreating && !editingId && !(hideAddButtonWhenEmpty && scenarios.length === 0) && (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full h-8 w-8 text-foreground hover:bg-white/60"
            onClick={() => {
              resetForm();
              setIsCreating(true);
            }}
            aria-label="Add budget scenario"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4 px-4 sm:px-6">
        {formPanel}

        {/* Existing Scenarios */}
        {scenarios.length === 0 && !isCreating ? (
          <div className="text-center py-8">
            <div className="p-4 bg-secondary/50 rounded-full w-fit mx-auto mb-4">
              <DollarSign className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No budget scenarios yet</h3>
            <p className="text-muted-foreground mb-4 max-w-sm mx-auto text-sm">
              Create a budget scenario to track which deals fit your financial goals.
            </p>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full h-8 w-8 text-foreground hover:bg-white/60"
              onClick={() => {
                resetForm();
                setIsCreating(true);
              }}
              aria-label="Create budget scenario"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {scenarios.map((scenario) => {
              const isOpen = expandedIds.has(scenario.id);
              return (
                <Collapsible
                  key={scenario.id}
                  open={isOpen}
                  onOpenChange={() => toggleExpanded(scenario.id)}
                  className="group"
                >
                  <div
                    className={`p-4 border rounded-xl transition-all ${
                      editingId === scenario.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <CollapsibleTrigger asChild>
                        <button
                          type="button"
                          className="flex-1 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="space-y-1 min-w-0">
                              <h4 className="font-medium">{scenario.name}</h4>
                              <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
                                {scenario.max_monthly_payment ? (
                                  <span>
                                    Max Monthly: <span className="font-semibold text-foreground">{formatCurrency(scenario.max_monthly_payment)}</span>
                                  </span>
                                ) : scenario.max_vehicle_price ? (
                                  <span>
                                    Max Out-the-Door Price: <span className="font-semibold text-foreground">{formatCurrency(scenario.max_vehicle_price)}</span>
                                  </span>
                                ) : (
                                  <span>No budget set</span>
                                )}
                                <span>
                                  Interest Rate: <span className="font-semibold text-foreground">{(scenario.interest_rate ?? DEFAULT_INTEREST_RATE).toFixed(1)}%</span>
                                </span>
                              </div>
                            </div>
                            <div className="text-slate-300 transition-colors group-hover:text-slate-900 flex-shrink-0">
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

                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEdit(scenario);
                          }}
                          disabled={editingId !== null && editingId !== scenario.id}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(scenario.id);
                          }}
                          disabled={editingId !== null}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <CollapsibleContent className="overflow-hidden transition-all duration-300 ease-in-out data-[state=closed]:max-h-0 data-[state=closed]:opacity-0 data-[state=open]:max-h-[500px] data-[state=open]:opacity-100">
                      {(scenario.max_monthly_payment || scenario.max_vehicle_price) && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-xs text-muted-foreground mb-2">
                            {scenario.max_monthly_payment
                              ? "Max affordable price by loan term:"
                              : "Monthly payment by loan term:"}
                          </p>
                          {/* Mobile view - 2x2 grid */}
                          <div className="grid grid-cols-2 gap-2 sm:hidden">
                            {getTermTableData(scenario).map((data, idx) => (
                              <div key={idx} className="bg-secondary/50 rounded-lg p-2 text-center">
                                <div className="text-xs text-muted-foreground">{data.term} mos</div>
                                <div className="font-semibold text-sm">{formatCurrency(data.value)}</div>
                              </div>
                            ))}
                          </div>
                          {/* Desktop view - table */}
                          <div className="hidden sm:block">
                            <Table>
                              <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                  {LOAN_TERMS.map(term => (
                                    <TableHead key={term} className="text-center h-8 text-xs font-medium">
                                      {term} mos
                                    </TableHead>
                                  ))}
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                <TableRow className="hover:bg-transparent">
                                  {getTermTableData(scenario).map((data, idx) => (
                                    <TableCell key={idx} className="text-center py-2 font-semibold text-sm">
                                      {formatCurrency(data.value)}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      )}
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })}
          </div>
        )}

        {scenarios.length > 0 && scenarios.length < MAX_SCENARIOS && !isCreating && !editingId && (
          <p className="text-xs text-muted-foreground text-center">
            You can create up to {MAX_SCENARIOS} budget scenarios ({MAX_SCENARIOS - scenarios.length} remaining)
          </p>
        )}
      </CardContent>
    </Card>
  );
};
