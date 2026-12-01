import { useState, useEffect } from "react";
import { markToolUsed } from "@/lib/ignitionIndexTracking";
import { supabase } from "@/integrations/supabase/client";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, ArrowLeft, PiggyBank, CheckCircle, HelpCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSEO } from "@/hooks/useSEO";
import { calculateLoanPresentValue, toNonNegativeNumber } from "@/lib/finance";

const affordabilityRules = [
  {
    rule: "20/4/10",
    downPayment: "20%",
    loanTerm: "4 Years",
    monthlyCosts: "10% Gross Income",
    focus: "Balance",
    focusTooltip: "A well-rounded approach that balances upfront costs, loan duration, and monthly payments. Ideal for most buyers seeking financial stability."
  },
  {
    rule: "20/3/8",
    downPayment: "20%",
    loanTerm: "3 Years",
    monthlyCosts: "8% Gross Income",
    focus: "Low Interest",
    focusTooltip: "Minimizes total interest paid by using a shorter loan term and lower monthly payment percentage. Best for buyers who want to save the most over the life of the loan."
  },
  {
    rule: "15/3/10",
    downPayment: "15%",
    loanTerm: "3 Years",
    monthlyCosts: "10% Gross Income",
    focus: "Lower Upfront",
    focusTooltip: "Reduces the initial down payment requirement while keeping loan terms short. Good for buyers with less cash on hand but steady income."
  },
  {
    rule: "35% Total",
    downPayment: "N/A",
    loanTerm: "N/A",
    monthlyCosts: "<35% Annual Income",
    focus: "Purchase Price",
    focusTooltip: "A simple rule focusing on total vehicle cost relative to annual income. Useful for cash buyers or those who want a quick affordability check without loan details."
  }
];

const faqs = [
  {
    q: "How much car can I afford on a $50,000 salary?",
    a: "Using the popular 20/4/10 rule, a $50,000 gross salary means your total monthly car costs (payment, insurance, gas) should stay under $417. With 20% down and a 48-month loan at 6% APR, you can afford a vehicle priced around $18,000–$20,000. Use our calculator above to get exact numbers for your income."
  },
  {
    q: "What is the 20/4/10 rule for buying a car?",
    a: "The 20/4/10 rule is a car affordability guideline: put at least 20% down, finance for no more than 4 years (48 months), and keep total monthly vehicle costs (loan payment + insurance + fuel) under 10% of your gross monthly income. It's designed to prevent you from becoming 'car poor.'"
  },
  {
    q: "Should I use gross or net income for car affordability?",
    a: "Most affordability rules like 20/4/10 use gross income (before taxes). However, some financial advisors recommend using take-home pay for a more conservative estimate. Our calculator supports both — just select your income type before calculating."
  },
  {
    q: "What's the difference between the 20/4/10 and 20/3/8 rules?",
    a: "The 20/3/8 rule is more conservative: same 20% down payment, but a shorter 3-year loan term and only 8% of gross income on monthly costs. You'll pay significantly less interest overall but your maximum affordable vehicle price will be lower."
  },
  {
    q: "How much should I put down on a car?",
    a: "Financial experts recommend at least 20% down on a new car and 10% on a used car. A larger down payment reduces your loan amount, lowers monthly payments, and helps you avoid going underwater (owing more than the car is worth). Use our affordability calculator to see how different down payments affect your budget."
  }
];

const AffordabilityCalculator = () => {
  useEffect(() => { markToolUsed("affordability"); }, []);
  const [rulesIncome, setRulesIncome] = useState<string>("");
  const [incomeType, setIncomeType] = useState<"gross" | "takehome">("gross");
  const [monthlyOperatingCosts, setMonthlyOperatingCosts] = useState<string>("");
  const [rulesValidationError, setRulesValidationError] = useState<string | null>(null);
  const [rulesResults, setRulesResults] = useState<{
    rule: string;
    maxMonthlyPayment: number;
    maxVehiclePrice: number;
    recommendedDownPayment: number;
    maxLoanAmount: number;
  }[] | null>(null);

  useSEO({
    title: "Car Affordability Calculator — How Much Car Can I Afford? | Average Auto Shopper",
    description: "Free car affordability calculator using the 20/4/10 rule, 20/3/8 rule, 15/3/10 rule, and 35% rule. Enter your income and instantly see how much car you can afford.",
    canonical: "https://averageautoshopper.com/tools/affordability",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Car Affordability Calculator",
        "url": "https://averageautoshopper.com/tools/affordability",
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "Any",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "description": "Calculate how much car you can afford using the 20/4/10 rule, 20/3/8 rule, 15/3/10 rule, and 35% total income rule.",
        "publisher": { "@type": "Organization", "name": "Average Auto Shopper", "url": "https://averageautoshopper.com" }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(f => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a }
        }))
      }
    ]
  });

  const markCalculatorUsed = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: existing } = await supabase
      .from("budget_checklist_items")
      .select("id")
      .eq("user_id", user.id)
      .eq("item_key", "quickstart_calculator")
      .limit(1);
    if (existing && existing.length > 0) return;
    await supabase.from("budget_checklist_items").insert({
      user_id: user.id,
      item_key: "quickstart_calculator",
      is_completed: true,
    });
  };

  const calculateRulesAffordability = () => {
    const hasIncome = rulesIncome.trim() !== "";
    const hasOperatingCosts = monthlyOperatingCosts.trim() !== "";
    if (!hasIncome || !hasOperatingCosts) {
      setRulesResults(null);
      setRulesValidationError(
        !hasIncome && !hasOperatingCosts
          ? "Enter your annual income and estimated monthly operating costs before calculating."
          : !hasIncome
            ? "Enter your annual income before calculating."
            : "Enter your estimated monthly operating costs before calculating. Enter 0 if you do not have an estimate.",
      );
      return;
    }

    const annualIncome = toNonNegativeNumber(rulesIncome);
    const operatingCosts = toNonNegativeNumber(monthlyOperatingCosts);
    if (annualIncome <= 0) {
      setRulesResults(null);
      setRulesValidationError("Annual income must be greater than $0.");
      return;
    }
    if (
      !Number.isFinite(Number(monthlyOperatingCosts)) ||
      Number(monthlyOperatingCosts) < 0
    ) {
      setRulesResults(null);
      setRulesValidationError("Monthly operating costs must be $0 or greater.");
      return;
    }
    setRulesValidationError(null);
    const annualGross = incomeType === "gross" ? annualIncome : annualIncome / 0.75;
    const monthlyGross = annualGross / 12;
    const availablePayment = (fraction: number) => Math.max(0, monthlyGross * fraction - operatingCosts);

    const results = [
      (() => {
        const maxPayment = availablePayment(0.10);
        const numPayments = 48;
        const maxLoan = calculateLoanPresentValue(maxPayment, 6, numPayments);
        const maxPrice = maxLoan / 0.8;
        return { rule: "20/4/10", maxMonthlyPayment: maxPayment, maxVehiclePrice: maxPrice, recommendedDownPayment: maxPrice * 0.2, maxLoanAmount: maxLoan };
      })(),
      (() => {
        const maxPayment = availablePayment(0.08);
        const numPayments = 36;
        const maxLoan = calculateLoanPresentValue(maxPayment, 6, numPayments);
        const maxPrice = maxLoan / 0.8;
        return { rule: "20/3/8", maxMonthlyPayment: maxPayment, maxVehiclePrice: maxPrice, recommendedDownPayment: maxPrice * 0.2, maxLoanAmount: maxLoan };
      })(),
      (() => {
        const maxPayment = availablePayment(0.10);
        const numPayments = 36;
        const maxLoan = calculateLoanPresentValue(maxPayment, 6, numPayments);
        const maxPrice = maxLoan / 0.85;
        return { rule: "15/3/10", maxMonthlyPayment: maxPayment, maxVehiclePrice: maxPrice, recommendedDownPayment: maxPrice * 0.15, maxLoanAmount: maxLoan };
      })(),
      (() => {
        const maxPrice = annualGross * 0.35;
        return { rule: "35% Total", maxMonthlyPayment: 0, maxVehiclePrice: maxPrice, recommendedDownPayment: 0, maxLoanAmount: 0 };
      })()
    ];

    setRulesResults(results);
    markCalculatorUsed();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  };

  return (
    <AdaptiveLayout>

      <main className="flex-1 px-4 py-6 sm:py-8">
        <div className="container mx-auto max-w-3xl">
          <Link to="/tools" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 sm:mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Tools
          </Link>

          {/* Header */}
          <div className="mb-6 sm:mb-8 halftone-dots rounded-2xl p-4 sm:p-6 -mx-4 md:mx-0 border border-border bg-card">
            <div className="flex items-center gap-3 mb-2 sm:mb-4">
              <div className="p-2.5 sm:p-3 bg-chart-2/10 rounded-xl">
                <PiggyBank className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Car Affordability Calculator</h1>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              How much car can you actually afford? Use the most popular car-buying affordability rules — the <strong>20/4/10 rule</strong>, <strong>20/3/8 rule</strong>, <strong>15/3/10 rule</strong>, and the <strong>35% total income rule</strong> — to find out. Just enter your annual income and see personalized results in seconds.
            </p>
          </div>

          {/* What Is This Section */}
          <div className="mb-6 sm:mb-8 border border-border bg-card rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold mb-3">What Is a Car Affordability Calculator?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              A car affordability calculator helps you determine the maximum vehicle price you can comfortably afford based on your income, down payment, loan term, and interest rate. Instead of relying on a dealer's estimate of what you can "afford" (which is designed to maximize their profit), this tool puts <em>you</em> in control.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Our calculator tests your income against four widely-used financing standards. For a deeper understanding of how to set your car budget, read our guide on <Link to="/knowledge/budgeting-for-a-car" className="text-primary hover:underline">Budgeting for a Car</Link>, or compare loan scenarios with our <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison Tool</Link>.
            </p>
          </div>

          {/* Affordability Rules Table */}
          <div className="mb-6 sm:mb-8 border border-border bg-card rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-border">
              <h3 className="text-lg font-bold">Common Affordability Rules</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Compare different approaches to determine how much car you can afford.
              </p>
            </div>
            {/* Mobile card view */}
            <div className="block sm:hidden divide-y divide-border">
              {affordabilityRules.map(row => (
                <div key={row.rule} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg">{row.rule}</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-xs px-2 py-1 bg-secondary rounded-full inline-flex items-center gap-1 cursor-help">
                            {row.focus}
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <p>{row.focusTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Down:</span>
                      <span className="ml-1 font-medium">{row.downPayment}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Term:</span>
                      <span className="ml-1 font-medium">{row.loanTerm}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Monthly:</span>
                      <span className="ml-1 font-medium">{row.monthlyCosts}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop table view */}
            <div className="hidden sm:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">Rule</TableHead>
                    <TableHead className="font-semibold">Down Payment</TableHead>
                    <TableHead className="font-semibold">Loan Term</TableHead>
                    <TableHead className="font-semibold">Monthly Costs</TableHead>
                    <TableHead className="font-semibold">Focus</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {affordabilityRules.map(row => (
                    <TableRow key={row.rule}>
                      <TableCell className="font-bold">{row.rule}</TableCell>
                      <TableCell>{row.downPayment}</TableCell>
                      <TableCell>{row.loanTerm}</TableCell>
                      <TableCell>{row.monthlyCosts}</TableCell>
                      <TableCell>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="inline-flex items-center gap-1 cursor-help">
                                {row.focus}
                                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                              <p>{row.focusTooltip}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Affordability Rules Calculator */}
          <div className="border border-border bg-card rounded-2xl p-4 sm:p-6 shadow-sm mb-6 sm:mb-8">
            <h3 className="text-lg font-bold mb-1">Affordability Rules Calculator</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Enter your annual income to see recommendations for all four rules.
            </p>
            <div className="space-y-4">
              <div>
                <Label htmlFor="incomeType" className="text-sm sm:text-base font-medium">
                  Income Type
                </Label>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="incomeType" checked={incomeType === "gross"} onChange={() => setIncomeType("gross")} className="accent-primary" />
                    <span className="text-sm">Annual Gross Income</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="incomeType" checked={incomeType === "takehome"} onChange={() => setIncomeType("takehome")} className="accent-primary" />
                    <span className="text-sm">Annual Take-Home Income</span>
                  </label>
                </div>
              </div>
              <div>
                <Label htmlFor="monthlyOperatingCosts" className="text-sm sm:text-base font-medium">
                  Estimated Monthly Non-Loan Vehicle Costs
                </Label>
                <p className="text-sm text-muted-foreground mb-2">
                  Enter your estimated insurance, fuel, and maintenance costs. These expenses are deducted from each applicable rule's monthly vehicle-cost limit to determine how much remains for a loan payment. This field does not affect the 35% Total rule.
                </p>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="monthlyOperatingCosts"
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={monthlyOperatingCosts}
                    onChange={(e) => {
                      setMonthlyOperatingCosts(e.target.value);
                      setRulesValidationError(null);
                    }}
                    className="pl-8"
                    required
                    aria-invalid={rulesValidationError ? true : undefined}
                    aria-describedby={rulesValidationError ? "rulesValidationError" : undefined}
                    data-testid="input-monthly-operating-costs"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="rulesIncome" className="text-sm sm:text-base font-medium">
                  {incomeType === "gross" ? "Annual Gross Income" : "Annual Take-Home Income"}
                </Label>
                <p className="text-sm text-muted-foreground mb-2">
                  {incomeType === "gross" ? "Your total yearly income before taxes and deductions" : "Your total yearly income after taxes (net pay)"}
                </p>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="rulesIncome"
                    type="number"
                    min="1"
                    placeholder="0.00"
                    value={rulesIncome}
                    onChange={(e) => {
                      setRulesIncome(e.target.value);
                      setRulesValidationError(null);
                    }}
                    className="pl-8"
                    required
                    aria-invalid={rulesValidationError ? true : undefined}
                    aria-describedby={rulesValidationError ? "rulesValidationError" : undefined}
                    data-testid="input-annual-income"
                  />
                </div>
              </div>
              {rulesValidationError && (
                <div
                  id="rulesValidationError"
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                  data-testid="alert-affordability-required-fields"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{rulesValidationError}</span>
                </div>
              )}
              <Button
                type="button"
                onClick={calculateRulesAffordability}
                className="w-full"
                data-testid="button-calculate-affordability-rules"
              >
                Calculate All Rules
              </Button>
            </div>
          </div>

          {/* Rules Results */}
          {rulesResults && (
            <div className="border border-border bg-card rounded-2xl overflow-hidden shadow-sm mb-6 sm:mb-8">
              <div className="p-4 sm:p-6 border-b border-border">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-chart-2" />
                  Your Results by Rule
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Based on {incomeType === "gross" ? "annual gross" : "annual take-home"} income of {formatCurrency(parseFloat(rulesIncome) || 0)}
                </p>
              </div>
              {/* Mobile card view */}
              <div className="block sm:hidden divide-y divide-border">
                {rulesResults.map((result) => (
                  <div key={result.rule} className="p-4 space-y-2">
                    <div className="font-bold text-lg">{result.rule}</div>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex justify-between">
                         <span className="text-muted-foreground">Vehicle Price Before Taxes/Fees:</span>
                        <span className="font-semibold">{formatCurrency(result.maxVehiclePrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Down Payment:</span>
                        <span className="font-medium">
                          {result.recommendedDownPayment > 0 ? formatCurrency(result.recommendedDownPayment) : <span className="text-muted-foreground">N/A</span>}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Max Monthly:</span>
                        <span className="font-medium">
                          {result.maxMonthlyPayment > 0 ? formatCurrency(result.maxMonthlyPayment) : <span className="text-muted-foreground">N/A</span>}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop table view */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-semibold">Rule</TableHead>
                      <TableHead className="font-semibold">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="inline-flex items-center gap-1 cursor-help">
                                 Vehicle Price Before Taxes/Fees
                                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                               <p>An estimated vehicle price before taxes and fees. Add your local OTD estimate before shopping.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableHead>
                      <TableHead className="font-semibold">Down Payment</TableHead>
                      <TableHead className="font-semibold">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="inline-flex items-center gap-1 cursor-help">
                                 Max Loan Payment
                                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                               <p>The loan-payment portion remaining after your insurance, fuel, and maintenance estimate.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rulesResults.map((result) => (
                      <TableRow key={result.rule}>
                        <TableCell className="font-bold">{result.rule}</TableCell>
                        <TableCell>{formatCurrency(result.maxVehiclePrice)}</TableCell>
                        <TableCell>
                          {result.recommendedDownPayment > 0 ? formatCurrency(result.recommendedDownPayment) : <span className="text-muted-foreground">N/A</span>}
                        </TableCell>
                        <TableCell>
                          {result.maxMonthlyPayment > 0 ? formatCurrency(result.maxMonthlyPayment) : <span className="text-muted-foreground">N/A</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="p-3 sm:p-4 border-t border-border bg-muted/30">
                <p className="text-xs text-muted-foreground">
                  * Calculations assume 6% APR and the selected down-payment percentage. Vehicle-price estimates exclude taxes and fees. "35% Total" focuses on purchase price only (no loan details).
                  {incomeType === "takehome" && " Take-home income is estimated as 75% of gross for calculations."}
                </p>
              </div>
            </div>
          )}

          {/* FAQ Section */}
          <div className="border border-border bg-card rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <details key={i} className="group border-b border-border last:border-0 pb-4 last:pb-0">
                  <summary className="font-medium cursor-pointer list-none flex items-start justify-between gap-2 text-sm sm:text-base">
                    <span>{faq.q}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* Related Tools */}
          <div className="border border-border bg-card rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold mb-3">Related Tools & Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison Calculator</Link> — Compare loan scenarios side-by-side
              </li>
              <li>
                <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">Out-the-Door Price Calculator</Link> — Calculate the true total cost by state
              </li>
              <li>
                <Link to="/knowledge/budgeting-for-a-car" className="text-primary hover:underline">Budgeting for a Car</Link> — Step-by-step guide to setting your car budget
              </li>
              <li>
                <Link to="/glossary" className="text-primary hover:underline">Auto Shopping Glossary</Link> — Learn the terms dealers use
              </li>
            </ul>
          </div>
        </div>
      </main>

    </AdaptiveLayout>
  );
};

export default AffordabilityCalculator;
