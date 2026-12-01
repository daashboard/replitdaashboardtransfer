import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useSEO } from "@/hooks/useSEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/pricing";
import {
  Scale,
  Trophy,
  BadgeDollarSign,
  Percent,
  Car,
  Table2,
  Save,
  Trash2,
  RotateCcw,
  FolderOpen,
  Bookmark,
} from "lucide-react";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useAprRebateEvaluations,
  type AprRebateEvaluation,
} from "@/hooks/useAprRebateEvaluations";
import { calculateLoan, toNonNegativeNumber } from "@/lib/finance";

const TERMS = [36, 48, 60, 72, 84];
const PRICE_PRESETS = [30000, 45000, 60000];

interface OfferResult {
  label: string;
  rebate: number;
  apr: number;
  principal: number;
  tax: number;
  monthly: number;
  totalInterest: number;
  totalCost: number;
}


const num = (v: string) => {
  const n = parseFloat(v.replace(/[^0-9.-]/g, ""));
  return toNonNegativeNumber(n);
};

function evaluate(
  label: string,
  price: number,
  down: number,
  term: number,
  taxRate: number,
  taxBeforeRebate: boolean,
  rebate: number,
  apr: number,
): OfferResult {
  const safePrice = toNonNegativeNumber(price);
  const safeRebate = toNonNegativeNumber(rebate);
  const safeDown = toNonNegativeNumber(down);
  const taxBase = taxBeforeRebate ? safePrice : Math.max(safePrice - safeRebate, 0);
  const tax = taxBase * (toNonNegativeNumber(taxRate) / 100);
  const principal = Math.max(safePrice + tax - safeDown - safeRebate, 0);
  const loan = calculateLoan(principal, apr, term);
  return {
    label,
    rebate,
    apr,
    principal,
    tax,
    monthly: loan.monthlyPayment,
    totalInterest: loan.totalInterest,
    totalCost: loan.totalPaid + safeDown,
  };
}


const MoneyField = ({
  id,
  label,
  value,
  onChange,
  suffix = "$",
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
      {label}
    </Label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
        {suffix}
      </span>
      <Input
        id={id}
        inputMode="decimal"
        className="pl-7 h-9 text-sm font-semibold"
        value={value === 0 ? "" : String(value)}
        placeholder="0.00"
        onChange={(e) => onChange(num(e.target.value))}
      />
    </div>
  </div>
);

export default function AprVsRebateEvaluator() {
  useSEO({
    title: "APR vs. Cash Rebate Deal Evaluator | daashboard",
    description:
      "Compare a big cash rebate with standard financing against a 0% promotional APR offer to see which auto deal actually costs less over the life of the loan.",
  });

  const [price, setPrice] = useState(45000);
  const [down, setDown] = useState(0);
  const [term, setTerm] = useState(72);
  const [taxRate, setTaxRate] = useState(6);
  const [taxBeforeRebate, setTaxBeforeRebate] = useState(true);

  const [labelA, setLabelA] = useState("Standard Financing + Bonus Cash");
  const [rebateA, setRebateA] = useState(10000);
  const [aprA, setAprA] = useState(6.5);

  const [labelB, setLabelB] = useState("0% Promo APR Offer");
  const [rebateB, setRebateB] = useState(3000);
  const [aprB, setAprB] = useState(0);

  const { evaluations, loading, createEvaluation, updateEvaluation, deleteEvaluation } =
    useAprRebateEvaluations();
  const [evalName, setEvalName] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const currentPayload = () => ({
    name: evalName.trim() || "Untitled evaluation",
    price,
    down_payment: down,
    term_months: term,
    tax_rate: taxRate,
    tax_before_rebate: taxBeforeRebate,
    option_a_label: labelA,
    option_a_rebate: rebateA,
    option_a_apr: aprA,
    option_b_label: labelB,
    option_b_rebate: rebateB,
    option_b_apr: aprB,
  });

  const handleSaveNew = async () => {
    setSaving(true);
    const { data, error } = await createEvaluation(currentPayload());
    setSaving(false);
    if (error || !data) {
      toast.error("Could not save this evaluation. Please try again.");
      return;
    }
    setActiveId(data.id);
    setEvalName(data.name);
    toast.success(`Saved "${data.name}"`);
  };

  const handleUpdate = async () => {
    if (!activeId) return;
    setSaving(true);
    const { data, error } = await updateEvaluation(activeId, currentPayload());
    setSaving(false);
    if (error || !data) {
      toast.error("Could not update this evaluation.");
      return;
    }
    toast.success(`Updated "${data.name}"`);
  };

  const loadEvaluation = (e: AprRebateEvaluation) => {
    setPrice(Number(e.price));
    setDown(Number(e.down_payment));
    setTerm(e.term_months);
    setTaxRate(Number(e.tax_rate));
    setTaxBeforeRebate(e.tax_before_rebate);
    setLabelA(e.option_a_label);
    setRebateA(Number(e.option_a_rebate));
    setAprA(Number(e.option_a_apr));
    setLabelB(e.option_b_label);
    setRebateB(Number(e.option_b_rebate));
    setAprB(Number(e.option_b_apr));
    setEvalName(e.name);
    setActiveId(e.id);
    toast.success(`Loaded "${e.name}"`);
  };

  const handleDelete = async (e: AprRebateEvaluation) => {
    const { error } = await deleteEvaluation(e.id);
    if (error) {
      toast.error("Could not delete this evaluation.");
      return;
    }
    if (activeId === e.id) {
      setActiveId(null);
      setEvalName("");
    }
    toast.success(`Deleted "${e.name}"`);
  };

  const startNew = () => {
    setActiveId(null);
    setEvalName("");
  };

  const clearEntries = () => {
    setPrice(0);
    setDown(0);
    setTerm(72);
    setTaxRate(0);
    setTaxBeforeRebate(true);
    setLabelA("");
    setRebateA(0);
    setAprA(0);
    setLabelB("");
    setRebateB(0);
    setAprB(0);
    setActiveId(null);
    setEvalName("");
    toast.success("Entries cleared");
  };



  const { a, b, winner, savings, monthlyDiff } = useMemo(() => {
    const a = evaluate(labelA, price, down, term, taxRate, taxBeforeRebate, rebateA, aprA);
    const b = evaluate(labelB, price, down, term, taxRate, taxBeforeRebate, rebateB, aprB);
    const winner = a.totalCost <= b.totalCost ? "A" : "B";
    return {
      a,
      b,
      winner,
      savings: Math.abs(a.totalCost - b.totalCost),
      monthlyDiff: Math.abs(a.monthly - b.monthly),
    };
  }, [labelA, labelB, price, down, term, taxRate, taxBeforeRebate, rebateA, rebateB, aprA, aprB]);

  const OfferCard = ({
    option,
    result,
    label,
    setLabel,
    rebate,
    setRebate,
    apr,
    setApr,
  }: {
    option: "A" | "B";
    result: OfferResult;
    label: string;
    setLabel: (v: string) => void;
    rebate: number;
    setRebate: (v: number) => void;
    apr: number;
    setApr: (v: number) => void;
  }) => {
    const isWinner = winner === option;
    const accent =
      option === "A"
        ? "border-slate-300/70 bg-slate-100/50 dark:bg-slate-800/40"
        : "border-purple-300/70 bg-purple-50/60 dark:bg-purple-950/30";
    const chip =
      option === "A"
        ? "bg-blue-600/10 text-blue-700 dark:text-blue-300"
        : "bg-purple-600/10 text-purple-700 dark:text-purple-300";


    return (
      <Card className={`glass-card border ${accent} relative`}>
        {isWinner && (
          <Badge className="absolute right-4 top-3 gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
            <Trophy className="h-3 w-3" /> Best Overall Value
          </Badge>
        )}
        <CardHeader className="glass-card-header flex-col items-start gap-1">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${chip}`}>
              Option {option}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="space-y-1.5">
            <Label htmlFor={`label-${option}`} className="text-xs font-medium text-muted-foreground">
              Offer Title
            </Label>
            <Input
              id={`label-${option}`}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="h-9 text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MoneyField
              id={`rebate-${option}`}
              label={option === "A" ? "Cash Rebate / Bonus Cash" : "Bonus Cash / Dealer Rebate"}
              value={rebate}
              onChange={setRebate}
            />
            <div className="space-y-1.5">
              <Label htmlFor={`apr-${option}`} className="text-xs font-medium text-muted-foreground">
                {option === "A" ? "Standard Loan APR" : "Promotional APR"}
              </Label>
              <div className="relative">
                <Input
                  id={`apr-${option}`}
                  inputMode="decimal"
                  className="pr-7 h-9 text-sm font-semibold"
                  value={apr === 0 ? "" : String(apr)}
                  onChange={(e) => setApr(num(e.target.value))}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-background/60 p-4 space-y-3">
            <div className="text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Monthly Payment
              </p>
              <p className="text-3xl font-bold tracking-tight">{formatMoney(result.monthly)}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {term} months @ {result.apr.toFixed(2)}% APR
              </p>
            </div>
            <dl className="space-y-2 text-sm border-t border-border/60 pt-3">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Financed Principal</dt>
                <dd className="font-semibold">{formatMoney(result.principal)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Total Interest Paid</dt>
                <dd className="font-semibold">{formatMoney(result.totalInterest)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Total Net Cost</dt>
                <dd className="font-bold">{formatMoney(result.totalCost)}</dd>
              </div>
            </dl>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Scale className="h-7 w-7 text-primary" />
            APR vs. Cash Rebate Deal Evaluator
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Dealers make you choose: take the big rebate at a normal rate, or take the promo APR with
            less cash on the hood. Run both and see which one actually costs less.
          </p>
        </div>

        {/* Verdict */}
        <Card className="glass-card border border-emerald-300/60 bg-emerald-50/60 dark:bg-emerald-950/30">
          <CardContent className="p-0 flex items-start gap-3">
            <div className="rounded-xl bg-emerald-600/10 p-2 text-emerald-700 dark:text-emerald-300">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                The Verdict
              </p>
              {savings < 0.005 ? (
                <p className="text-sm sm:text-base font-semibold">
                  Both offers cost exactly the same over {term} months — pick the one with the lower
                  monthly payment or fewer strings attached.
                </p>
              ) : (
                <p className="text-sm sm:text-base font-semibold">
                  Option {winner} ({winner === "A" ? labelA : labelB}) saves you{" "}
                  {formatMoney(savings)} over the life of the loan ({formatMoney(monthlyDiff)}/month
                  difference).
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Shared parameters */}
        <Card className="glass-card">
          <CardHeader className="glass-card-header">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Car className="h-4 w-4 text-primary" />
              Vehicle Baseline
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <MoneyField id="price" label="Vehicle Purchase Price" value={price} onChange={setPrice} />
              <MoneyField
                id="down"
                label="Down Payment / Trade Equity"
                value={down}
                onChange={setDown}
              />
              <div className="space-y-1.5">
                <Label htmlFor="term" className="text-xs font-medium text-muted-foreground">
                  Loan Term (Months)
                </Label>
                <Input
                  id="term"
                  inputMode="numeric"
                  className="h-9 text-sm font-semibold"
                  value={String(term)}
                  onChange={(e) => setTerm(Math.max(1, Math.round(num(e.target.value))))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tax" className="text-xs font-medium text-muted-foreground">
                  Sales Tax Rate
                </Label>
                <div className="relative">
                  <Input
                    id="tax"
                    inputMode="decimal"
                    className="pr-7 h-9 text-sm font-semibold"
                    value={taxRate === 0 ? "" : String(taxRate)}
                    onChange={(e) => setTaxRate(num(e.target.value))}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    %
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <BadgeDollarSign className="h-3.5 w-3.5" /> Quick fill:
              </span>
              {PRICE_PRESETS.map((p) => (
                <Button
                  key={p}
                  type="button"
                  size="sm"
                  variant={price === p ? "default" : "outline"}
                  className="h-7 rounded-full text-xs"
                  onClick={() => setPrice(p)}
                >
                  ${p / 1000}k
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Percent className="h-3.5 w-3.5" /> Term:
              </span>
              {TERMS.map((t) => (
                <Button
                  key={t}
                  type="button"
                  size="sm"
                  variant={term === t ? "default" : "outline"}
                  className="h-7 rounded-full text-xs"
                  onClick={() => setTerm(t)}
                >
                  {t} mo
                </Button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
              <div>
                <p className="text-sm font-medium">
                  {taxBeforeRebate ? "Apply tax before rebate" : "Apply tax after rebate"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Most states tax the full selling price before manufacturer rebates.
                </p>
              </div>
              <Switch
                checked={taxBeforeRebate}
                onCheckedChange={setTaxBeforeRebate}
                aria-label="Toggle tax before or after rebate"
              />
            </div>
          </CardContent>
        </Card>

        {/* Offers */}
        <div className="grid gap-4 md:grid-cols-2">
          <OfferCard
            option="A"
            result={a}
            label={labelA}
            setLabel={setLabelA}
            rebate={rebateA}
            setRebate={setRebateA}
            apr={aprA}
            setApr={setAprA}
          />
          <OfferCard
            option="B"
            result={b}
            label={labelB}
            setLabel={setLabelB}
            rebate={rebateB}
            setRebate={setRebateB}
            apr={aprB}
            setApr={setAprB}
          />
        </div>

        {/* Results Summary Table */}
        <Card className="glass-card">
          <CardHeader className="glass-card-header">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Table2 className="h-4 w-4 text-primary" />
              Results Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">Line Item</TableHead>
                    <TableHead className="text-right">
                      <div className="flex flex-col items-end leading-tight">
                        <span className="font-semibold">Option A</span>
                        <span className="max-w-[140px] truncate text-[10px] text-muted-foreground" title={labelA}>
                          {labelA}
                        </span>
                      </div>
                    </TableHead>
                    <TableHead className="text-right">
                      <div className="flex flex-col items-end leading-tight">
                        <span className="font-semibold">Option B</span>
                        <span className="max-w-[140px] truncate text-[10px] text-muted-foreground" title={labelB}>
                          {labelB}
                        </span>
                      </div>
                    </TableHead>

                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Rebate / Bonus Cash</TableCell>
                    <TableCell className="text-right">{formatMoney(a.rebate)}</TableCell>
                    <TableCell className="text-right">{formatMoney(b.rebate)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Taxes</TableCell>
                    <TableCell className="text-right">{formatMoney(a.tax)}</TableCell>
                    <TableCell className="text-right">{formatMoney(b.tax)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Financed Principal</TableCell>
                    <TableCell className="text-right">{formatMoney(a.principal)}</TableCell>
                    <TableCell className="text-right">{formatMoney(b.principal)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Total Interest Paid</TableCell>
                    <TableCell className="text-right">{formatMoney(a.totalInterest)}</TableCell>
                    <TableCell className="text-right">{formatMoney(b.totalInterest)}</TableCell>
                  </TableRow>
                  <TableRow className="border-t-2 border-border">
                    <TableCell className="font-bold">Total Net Cost</TableCell>
                    <TableCell
                      className={`text-right font-bold ${winner === "A" ? "text-emerald-600 dark:text-emerald-400" : ""}`}
                    >
                      {formatMoney(a.totalCost)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-bold ${winner === "B" ? "text-emerald-600 dark:text-emerald-400" : ""}`}
                    >
                      {formatMoney(b.totalCost)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Save / Saved evaluations */}
        <Card className="glass-card">
          <CardHeader className="glass-card-header">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-primary" />
              Saved Evaluations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="eval-name" className="text-xs font-medium text-muted-foreground">
                  Evaluation Name
                </Label>
                <Input
                  id="eval-name"
                  value={evalName}
                  placeholder="e.g. 2026 GLE 450 — rebate vs. 0.9% APR"
                  onChange={(e) => setEvalName(e.target.value)}
                  className="h-9 text-sm font-semibold"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-9"
                  disabled={saving}
                  onClick={clearEntries}
                >
                  <RotateCcw className="h-4 w-4 mr-1.5" />
                  Clear entries
                </Button>
                {activeId && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9"
                      disabled={saving}
                      onClick={handleUpdate}
                    >
                      <Save className="h-4 w-4 mr-1.5" /> Update
                    </Button>
                    <Button type="button" variant="ghost" className="h-9" onClick={startNew}>
                      New
                    </Button>
                  </>
                )}
                <Button type="button" className="h-9" disabled={saving} onClick={handleSaveNew}>
                  <Save className="h-4 w-4 mr-1.5" /> Save
                </Button>
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-muted-foreground">Loading saved evaluations…</p>
            ) : evaluations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No saved evaluations yet. Set up your two offers above and hit Save — you can store as
                many as you like.
              </p>
            ) : (
              <ul className="space-y-2">
                {evaluations.map((e) => {
                  const ra = evaluate(
                    e.option_a_label,
                    Number(e.price),
                    Number(e.down_payment),
                    e.term_months,
                    Number(e.tax_rate),
                    e.tax_before_rebate,
                    Number(e.option_a_rebate),
                    Number(e.option_a_apr),
                  );
                  const rb = evaluate(
                    e.option_b_label,
                    Number(e.price),
                    Number(e.down_payment),
                    e.term_months,
                    Number(e.tax_rate),
                    e.tax_before_rebate,
                    Number(e.option_b_rebate),
                    Number(e.option_b_apr),
                  );
                  const win = ra.totalCost <= rb.totalCost ? "A" : "B";
                  const diff = Math.abs(ra.totalCost - rb.totalCost);
                  return (
                    <li
                      key={e.id}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                        activeId === e.id
                          ? "border-primary/60 bg-primary/5"
                          : "border-border/60 bg-background/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{e.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatMoney(Number(e.price))} · {e.term_months} mo · Option {win} saves{" "}
                          {formatMoney(diff)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Load ${e.name}`}
                          onClick={() => loadEvaluation(e)}
                        >
                          <FolderOpen className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              aria-label={`Delete ${e.name}`}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this evaluation?</AlertDialogTitle>
                              <AlertDialogDescription>
                                "{e.name}" will be permanently removed. This can't be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleDelete(e)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}

