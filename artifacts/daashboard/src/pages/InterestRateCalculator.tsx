import { useState, useEffect } from "react";
import { markToolUsed } from "@/lib/ignitionIndexTracking";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, TrendingUp, Plus, Trash2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { calculateLoan, toFiniteNumber } from "@/lib/finance";

interface LoanScenario {
  id: string;
  name: string;
  principal: string;
  rate: string;
  termMonths: string;
}

interface CalculatedResult {
  id: string;
  name: string;
  principal: number;
  rate: number;
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
}

const faqs = [
  {
    q: "How does car loan interest work?",
    a: "Car loan interest is calculated on the remaining principal balance each month. With a fixed-rate auto loan, your monthly payment stays the same, but the proportion going to interest vs. principal shifts over time — more interest early, more principal later. This is called amortization."
  },
  {
    q: "What is a good interest rate on a car loan in 2026?",
    a: "As of 2026, a good interest rate for a new car loan is typically between 4%–6% for buyers with good credit (700+). Used car loans tend to be 1–2% higher. Credit union rates are often lower than dealership financing. Always get pre-approved before visiting the dealer to ensure you're getting a competitive rate."
  },
  {
    q: "Does a shorter loan term save money on interest?",
    a: "Yes, significantly. A shorter loan term (36 or 48 months vs. 72 or 84 months) means you pay interest for fewer months and typically qualify for a lower rate. For example, on a $30,000 loan at 6%, a 48-month term saves you roughly $2,500 in interest compared to a 72-month term."
  },
  {
    q: "Should I refinance my car loan?",
    a: "Refinancing makes sense if interest rates have dropped since your original loan, your credit score has improved, or you got dealer financing at a high rate. Compare your current total remaining interest against the new loan's total interest (including any refinancing fees) to see if it saves money."
  },
  {
    q: "What's the difference between APR and interest rate?",
    a: "The interest rate is the cost of borrowing the principal. APR (Annual Percentage Rate) includes the interest rate plus any additional fees or charges, giving you a more complete picture of the loan's true cost. When comparing auto loans, always compare APR to APR."
  }
];

const InterestRateCalculator = () => {
  useEffect(() => { markToolUsed("interest-rate"); }, []);
  const [scenarios, setScenarios] = useState<LoanScenario[]>([
    { id: "1", name: "Scenario 1", principal: "", rate: "", termMonths: "" },
  ]);
  const [results, setResults] = useState<CalculatedResult[]>([]);
  const [validationMessage, setValidationMessage] = useState("");

  useSEO({
    title: "Car Loan Interest Rate Comparison Calculator | Average Auto Shopper",
    description: "Free auto loan interest rate comparison tool. Compare up to 5 car loan scenarios side-by-side — see monthly payments, total interest paid, and total cost for each option.",
    canonical: "https://averageautoshopper.com/tools/interest-rate",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Car Loan Interest Rate Comparison Calculator",
        "url": "https://averageautoshopper.com/tools/interest-rate",
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "Any",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "description": "Compare up to 5 auto loan scenarios side-by-side. See monthly payments, total interest, and total cost for each loan option.",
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

  const addScenario = () => {
    if (scenarios.length >= 5) return;
    setScenarios([...scenarios, { id: Date.now().toString(), name: `Scenario ${scenarios.length + 1}`, principal: "", rate: "", termMonths: "" }]);
  };

  const removeScenario = (id: string) => {
    if (scenarios.length <= 1) return;
    setScenarios(scenarios.filter((s) => s.id !== id));
  };

  const updateScenario = (id: string, field: keyof LoanScenario, value: string) => {
    setScenarios(scenarios.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const calculateAll = () => {
    const calculatedResults: CalculatedResult[] = [];
    const invalidNames: string[] = [];
    scenarios.forEach((scenario) => {
      const principal = toFiniteNumber(scenario.principal, -1);
      const rate = toFiniteNumber(scenario.rate, -1);
      const termMonths = toFiniteNumber(scenario.termMonths, -1);
      const loan = calculateLoan(principal, rate, termMonths);
      if (!loan.valid || rate < 0) {
        invalidNames.push(scenario.name || "Unnamed scenario");
        return;
      }
      calculatedResults.push({
        id: scenario.id,
        name: scenario.name || "Unnamed scenario",
        principal: loan.principal,
        rate: loan.apr,
        termMonths: loan.termMonths,
        monthlyPayment: loan.monthlyPayment,
        totalInterest: loan.totalInterest,
        totalCost: loan.totalPaid,
      });
    });
    setValidationMessage(
      invalidNames.length
        ? `Enter a positive loan amount and term, plus an APR of 0% or more for: ${invalidNames.join(", ")}.`
        : "",
    );
    setResults(calculatedResults);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  };

  const lowestInterest = results.length > 0 ? results.reduce((min, r) => (r.totalInterest < min.totalInterest ? r : min)) : null;

  return (
    <AdaptiveLayout>

      <main className="flex-1 px-4 py-8">
        <div className="container mx-auto max-w-4xl">
          <Link to="/tools" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Tools
          </Link>

          {/* Header */}
          <div className="mb-6 md:mb-8 halftone-dots rounded-xl md:rounded-2xl p-4 md:p-6 -mx-4 md:mx-0 border border-border bg-card">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <div className="p-2 md:p-3 bg-chart-1/10 rounded-lg md:rounded-xl">
                <TrendingUp className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold">Car Loan Interest Rate Comparison</h1>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              Compare up to 5 auto loan scenarios side-by-side. See exactly how much interest you'll pay over the life of each loan — and find the option that saves you the most money.
            </p>
          </div>

          {/* Why Compare Section */}
          <div className="mb-6 md:mb-8 border border-white/40 bg-white/30 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold mb-3">Why Compare Car Loan Interest Rates?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Even a small difference in interest rate can cost you hundreds or thousands over the life of an auto loan. For example, on a $30,000 car loan over 60 months, 5% APR costs about <strong>$3,968.22 in interest</strong> ($566.14/month), while 7% APR costs about <strong>$5,642.16</strong> ($594.04/month) — a difference of <strong>$1,673.94</strong>.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Use this tool to compare offers from your <Link to="/knowledge/getting-pre-approved" className="text-primary hover:underline">credit union pre-approval</Link>, your bank, and the dealer's financing desk. Pair it with our <Link to="/tools/affordability" className="text-primary hover:underline">Affordability Calculator</Link> to make sure the payment fits your budget.
            </p>
          </div>

          {/* Scenarios */}
          <div className="space-y-4 mb-6">
            {scenarios.map((scenario) => (
              <div key={scenario.id} className="border border-white/40 bg-white/30 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                <div className="flex items-center justify-between mb-4">
                  <Input value={scenario.name} onChange={(e) => updateScenario(scenario.id, "name", e.target.value)} className="font-bold border-0 p-0 h-auto text-lg bg-transparent focus-visible:ring-0" placeholder="Scenario name" />
                  {scenarios.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeScenario(scenario.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm">Loan Amount ($)</Label>
                    <Input type="number" min="0" placeholder="$0.00" value={scenario.principal} onChange={(e) => updateScenario(scenario.id, "principal", e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-sm">Interest Rate (%)</Label>
                    <Input type="number" min="0" step="0.1" placeholder="6.5" value={scenario.rate} onChange={(e) => updateScenario(scenario.id, "rate", e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-sm">Loan Term (months)</Label>
                    <Input type="number" min="1" step="1" placeholder="60" value={scenario.termMonths} onChange={(e) => updateScenario(scenario.id, "termMonths", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            {scenarios.length < 5 && (
              <Button variant="outline" size="icon" onClick={addScenario} className="h-9 w-9" aria-label="Add scenario">
                <Plus className="h-4 w-4" />
              </Button>
            )}
            <Button onClick={calculateAll} className="flex-1 sm:flex-none">
              Compare Scenarios
            </Button>
          </div>
          {validationMessage && (
            <p className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {validationMessage}
            </p>
          )}

          {/* Results */}
          {results.length > 0 && (
            <div className="border border-border bg-card rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm mb-8">
              <h3 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Comparison Results</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2">Scenario</th>
                      <th className="text-right py-3 px-2">Principal</th>
                      <th className="text-right py-3 px-2">Term</th>
                      <th className="text-right py-3 px-2">Rate</th>
                      <th className="text-right py-3 px-2">Monthly</th>
                      <th className="text-right py-3 px-2">Total Interest</th>
                      <th className="text-right py-3 px-2">Total Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result) => (
                      <tr key={result.id} className={`border-b border-border ${lowestInterest?.id === result.id ? "bg-chart-2/10" : ""}`}>
                        <td className="py-3 px-2 font-medium">
                          {result.name}
                          {lowestInterest?.id === result.id && (
                            <span className="ml-2 text-xs bg-chart-2/20 px-2 py-0.5 rounded-full border border-chart-2">Best</span>
                          )}
                        </td>
                        <td className="text-right py-3 px-2">{formatCurrency(result.principal)}</td>
                        <td className="text-right py-3 px-2">{result.termMonths} mo</td>
                        <td className="text-right py-3 px-2">{result.rate}%</td>
                        <td className="text-right py-3 px-2">{formatCurrency(result.monthlyPayment)}</td>
                        <td className="text-right py-3 px-2 font-bold">{formatCurrency(result.totalInterest)}</td>
                        <td className="text-right py-3 px-2">{formatCurrency(result.totalCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {results.length > 1 && lowestInterest && (
                <div className="mt-3 md:mt-4 p-3 md:p-4 bg-chart-2/10 border border-chart-2 rounded-lg md:rounded-xl">
                  <p className="font-medium text-sm md:text-base">
                    💡 {lowestInterest.name} saves you the most with {formatCurrency(lowestInterest.totalInterest)} in total interest.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* FAQ Section */}
          <div className="border border-border bg-card rounded-xl md:rounded-2xl p-4 md:p-6 mb-8">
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
          <div className="border border-border bg-card rounded-xl md:rounded-2xl p-4 md:p-6">
            <h2 className="text-lg font-bold mb-3">Related Tools & Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/tools/affordability" className="text-primary hover:underline">Car Affordability Calculator</Link> — Find out how much car you can afford
              </li>
              <li>
                <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">Out-the-Door Price Calculator</Link> — Calculate the true total cost by state
              </li>
              <li>
                <Link to="/knowledge/getting-pre-approved" className="text-primary hover:underline">Getting Pre-Approved</Link> — Why you should get pre-approved before visiting the dealer
              </li>
              <li>
                <Link to="/glossary" className="text-primary hover:underline">Auto Shopping Glossary</Link> — APR, principal, amortization, and more
              </li>
            </ul>
          </div>
        </div>
      </main>

    </AdaptiveLayout>
  );
};

export default InterestRateCalculator;
