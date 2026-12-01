import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, TrendingUp, CreditCard, AlertCircle, ExternalLink, Circle } from "lucide-react";

export const CreditTierTable = () => {
  const data = [
    { range: "781-850", tier: "Superprime", apr: "5.27%", meaning: "You're golden. Lenders love you.", color: "text-emerald-600 dark:text-emerald-400" },
    { range: "661-780", tier: "Prime", apr: "6.78%", meaning: "The sweet spot most should aim for.", color: "text-primary" },
    { range: "601-660", tier: "Nonprime", apr: "9.97%", meaning: "You qualify, but you're paying for it.", color: "text-amber-600 dark:text-amber-400" },
    { range: "501-600", tier: "Subprime", apr: "13.38%", meaning: "Ouch. This is expensive.", color: "text-orange-600 dark:text-orange-400" },
    { range: "300-500", tier: "Deep Subprime", apr: "15.97%", meaning: "You're being punished with every payment.", color: "text-destructive" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Credit Score Tiers & Average APR (New Car, Q2 2025)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Credit Score</TableHead>
              <TableHead className="font-semibold">Tier</TableHead>
              <TableHead className="font-semibold">Avg. APR</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What This Means</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.range}</TableCell>
                <TableCell className={row.color}>{row.tier}</TableCell>
                <TableCell className="font-medium">{row.apr}</TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.meaning}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CreditScoreFactorsTable = () => {
  const data = [
    { factor: "Payment History", weight: "35%", tip: "Have you paid bills on time? This is the biggest factor.", icon: "🎯" },
    { factor: "Amount Owed (Utilization)", weight: "30%", tip: "How much of your available credit are you using? Lower is better.", icon: "💳" },
    { factor: "Length of Credit History", weight: "15%", tip: "How long have you had credit? Older is better.", icon: "📅" },
    { factor: "New Credit", weight: "10%", tip: "Too many new accounts makes you look desperate.", icon: "🆕" },
    { factor: "Credit Mix", weight: "10%", tip: "Different types of credit (cards, loans). Nice but not critical.", icon: "🔀" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          FICO Score Breakdown: What Matters Most
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Factor</TableHead>
              <TableHead className="font-semibold text-center">Weight</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Means</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">
                  <span className="mr-2">{row.icon}</span>
                  {row.factor}
                </TableCell>
                <TableCell className="text-center font-bold text-primary">{row.weight}</TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.tip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong>Key insight:</strong> Payment history + utilization = 65% of your score. Focus here for fast results.
        </p>
      </CardContent>
    </Card>
  );
};

export const UtilizationTargetsTable = () => {
  const data = [
    { target: "Under 30%", rating: "Decent", description: "Won't hurt you too bad", color: "text-amber-600 dark:text-amber-400" },
    { target: "Under 10%", rating: "Good", description: "Definitely helps your score", color: "text-primary" },
    { target: "Under 5%", rating: "Optimal", description: "Maximum score benefit", color: "text-emerald-600 dark:text-emerald-400" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-chart-4" />
          Credit Utilization Targets
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Utilization</TableHead>
              <TableHead className="font-semibold">Rating</TableHead>
              <TableHead className="font-semibold">Impact</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.target}</TableCell>
                <TableCell className={`font-semibold ${row.color}`}>{row.rating}</TableCell>
                <TableCell className="text-muted-foreground">{row.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const DisputeContactsTable = () => {
  const data = [
    { bureau: "Equifax", website: "equifax.com/personal/credit-report-services/credit-dispute/", phone: "(866) 349-5191" },
    { bureau: "Experian", website: "experian.com/disputes/main.html", phone: "(888) 397-3742" },
    { bureau: "TransUnion", website: "dispute.transunion.com", phone: "(800) 916-8800" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <ExternalLink className="h-5 w-5 text-primary" />
          Credit Bureau Dispute Contacts
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Bureau</TableHead>
              <TableHead className="font-semibold">Dispute Website</TableHead>
              <TableHead className="font-semibold">Phone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.bureau}</TableCell>
                <TableCell className="text-primary text-sm break-all">{row.website}</TableCell>
                <TableCell className="whitespace-nowrap">{row.phone}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const RapidTacticsTable = () => {
  const data = [
    { tactic: "The Massive Paydown", description: "Pay down cards with the highest utilization percentage first, not the highest balance.", priority: "1" },
    { tactic: "All Zero Except One (AZEO)", description: "Pay all cards to zero except one with a tiny $5-10 balance.", priority: "2" },
    { tactic: "Request Credit Limit Increases", description: "More available credit = lower utilization (don't spend more!).", priority: "3" },
    { tactic: "Become an Authorized User", description: "Ask a family member with 780+ score to add you to their card.", priority: "4" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-chart-2" />
          Rapid-Fire Tactics for 30-60 Days
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-8">#</TableHead>
              <TableHead className="font-semibold">Tactic</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">How It Works</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.priority}</TableCell>
                <TableCell className="font-medium">{row.tactic}</TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CreditScoreChecklist = () => {
  const items = [
    "Pull all three credit reports from AnnualCreditReport.com",
    "Check for errors: wrong info, account status, balances, duplicates",
    "Dispute any mistakes with each bureau showing the error",
    "Verify disputes were resolved and get updated reports",
    "Pay down credit card balances to under 10% utilization",
    "Pay balances BEFORE statement closing date (not due date)",
    "Set up autopay for all minimum payments",
    "Request credit limit increases (if disciplined)",
    "Wait at least one billing cycle for score to update",
    "Get pre-approved from your bank or credit union",
    "Do all rate shopping within a 14-day window",
    "Have documents ready: proof of income, residence, ID",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Pre-Dealership Credit Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <Circle className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <span className="text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export const LenderFactorsTable = () => {
  const data = [
    { factor: "Down Payment", ideal: "20%+", impact: "Lower risk = better rate, especially if borderline between tiers" },
    { factor: "Debt-to-Income (DTI)", ideal: "Under 36%", impact: "Shows you're not drowning in other obligations" },
    { factor: "Employment Stability", ideal: "2+ years", impact: "Stable income is a big deal to lenders" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-chart-2" />
          Other Factors Lenders Consider (Beyond Credit Score)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Factor</TableHead>
              <TableHead className="font-semibold">Ideal Target</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Why It Matters</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.factor}</TableCell>
                <TableCell className="font-semibold text-primary">{row.ideal}</TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.impact}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
