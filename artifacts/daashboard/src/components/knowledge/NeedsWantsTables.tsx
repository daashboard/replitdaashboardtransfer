import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Target, AlertTriangle, DollarSign, XCircle, CheckCircle2, Circle } from "lucide-react";

export const NeedsVsWantsTable = () => {
  const data = [
    { 
      category: "Definition", 
      needs: "Features required for the car to work for your real life",
      wants: "Nice-to-haves that don't affect core functionality"
    },
    { 
      category: "Shopping Priority", 
      needs: "Find the cheapest car that meets ALL needs first",
      wants: "Only consider after needs are met AND budget allows"
    },
    { 
      category: "Budget Impact", 
      needs: "Non-negotiable—must be in your budget",
      wants: "Can be cut if budget is tight"
    },
    { 
      category: "Decision Rule", 
      needs: "Car doesn't make shortlist without these",
      wants: "Nice bonus, but you can live without them"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Needs vs. Wants: The Key Differences
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-28"></TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">✓ NEEDS</TableHead>
              <TableHead className="font-semibold text-amber-600 dark:text-amber-400">✗ WANTS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.category}</TableCell>
                <TableCell className="text-sm">{row.needs}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.wants}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const RealNeedsTable = () => {
  const data = [
    { category: "Life Requirements", need: "Passenger Capacity", question: "Do you REGULARLY transport more than 4 people?", notANeed: "\"Just in case\" scenarios" },
    { category: "Life Requirements", need: "Cargo Space", question: "Do you haul equipment for work or specific activities?", notANeed: "\"Extra space is nice to have\"" },
    { category: "Life Requirements", need: "AWD/4WD", question: "Unplowed roads, steep hills in snow, rural areas?", notANeed: "City with regular plowing, mild winters" },
    { category: "Financial", need: "Fuel Economy", question: "Does saving $500+/year on gas matter to your budget?", notANeed: "You have budget flexibility" },
    { category: "Financial", need: "Reliability", question: "Can you afford surprise $1,500 repairs?", notANeed: "You have a robust emergency fund" },
    { category: "Safety", need: "Crash Test Ratings", question: "Always non-negotiable. Check IIHS ratings.", notANeed: "Never skip this one" },
    { category: "Safety", need: "Specific Safety Tech", question: "BSM for highway commute? LATCH for child seats?", notANeed: "\"More safety is always better\"" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          What Actually Counts as a Need?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Feature</TableHead>
              <TableHead className="font-semibold">It's a Need IF...</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">It's NOT a Need IF...</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.need}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400">{row.question}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.notANeed}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CommonWantsTable = () => {
  const data = [
    { category: "Comfort", items: "Leather seats, heated/ventilated seats, panoramic sunroof, bigger wheels", reality: "Cloth seats work fine. People survived for decades." },
    { category: "Tech", items: "Built-in GPS, remote start, wireless charging pad", reality: "Your phone already does navigation better, for free." },
    { category: "Driver Assist", items: "Self-parking, head-up display, traffic jam assist", reality: "Repairs cost $1,200-$2,500 when sensors break." },
    { category: "Performance", items: "Turbo engine, sport suspension, paddle shifters", reality: "Base engine merges on highways just fine." },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <XCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          Common "Wants" That Blow Budgets
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold">Common Wants</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Reality Check</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.category}</TableCell>
                <TableCell className="text-sm">{row.items}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.reality}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const PackageTrapTable = () => {
  const data = [
    { want: "Heated Seats", package: "Premium Package", packageCost: "$4,500", actualCost: "$200-400 aftermarket", verdict: "Skip the package" },
    { want: "Better Audio", package: "Technology Package", packageCost: "$3,200", actualCost: "$500-800 aftermarket", verdict: "Skip the package" },
    { want: "Sunroof", package: "Luxury Package", packageCost: "$5,000", actualCost: "Can't add later", verdict: "Need it? Budget for it." },
    { want: "Remote Start", package: "Convenience Package", packageCost: "$2,800", actualCost: "$200-400 aftermarket", verdict: "Skip the package" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          The Package Trap: What You're Really Paying
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">You Want</TableHead>
              <TableHead className="font-semibold">Package Required</TableHead>
              <TableHead className="font-semibold">Package Cost</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Verdict</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.want}</TableCell>
                <TableCell className="text-sm">{row.package}</TableCell>
                <TableCell className="text-sm font-medium text-destructive">{row.packageCost}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.verdict}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong>The Rule:</strong> If the feature you want is only available in a package thousands more than base price, evaluate whether that ONE feature is worth ALL the extras you're forced to buy.
        </p>
      </CardContent>
    </Card>
  );
};

export const FuelEconomyComparisonTable = () => {
  const data = [
    { mpg: "25 MPG", annualGas: "$1,680", fiveYearCost: "$8,400", savings: "—" },
    { mpg: "30 MPG", annualGas: "$1,400", fiveYearCost: "$7,000", savings: "$1,400" },
    { mpg: "35 MPG", annualGas: "$1,200", fiveYearCost: "$6,000", savings: "$2,400" },
    { mpg: "40 MPG", annualGas: "$1,050", fiveYearCost: "$5,250", savings: "$3,150" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-chart-4" />
          Fuel Economy Math (12,000 mi/year @ $3.50/gal)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Vehicle MPG</TableHead>
              <TableHead className="font-semibold">Annual Gas Cost</TableHead>
              <TableHead className="font-semibold">5-Year Cost</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Savings vs. 25 MPG</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.mpg}</TableCell>
                <TableCell>{row.annualGas}</TableCell>
                <TableCell>{row.fiveYearCost}</TableCell>
                <TableCell className={row.savings !== "—" ? "font-semibold text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}>
                  {row.savings}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const NeedsWantsChecklist = () => {
  const items = [
    "Write down your NEEDS list—be ruthless and honest about your actual life",
    "Find the cheapest trim level that meets ALL your needs",
    "Get the price on that vehicle and lock it in as your target",
    "Only THEN consider wants—and only if budget allows",
    "For each \"want,\" ask: Is this required for the car to do its job?",
    "Check if wants require expensive packages—calculate the real cost",
    "When the salesperson upsells, decline anything not on your needs list",
    "Remember: confusion between needs and wants is expensive",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Your Needs vs. Wants Battle Plan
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
