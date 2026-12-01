import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tag, Car, DollarSign, CheckCircle, Filter, Percent, Clock, AlertTriangle, Search, Circle } from "lucide-react";

export const InventoryStatusTable = () => {
  const data = [
    { 
      status: "In Stock", 
      meaning: "Car is physically at the dealership right now", 
      action: "Schedule a test drive ASAP—these move fast",
      urgency: "high"
    },
    { 
      status: "In-Transit", 
      meaning: "Car is on its way to the dealer (typically 3-30 days)", 
      action: "Put down a deposit NOW to reserve it before it arrives",
      urgency: "medium"
    },
    { 
      status: "Pending Sale", 
      meaning: "Another buyer is in the process of purchasing", 
      action: "Call to be the backup buyer in case the deal falls through",
      urgency: "low"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Tag className="h-5 w-5 text-primary" />
          Decoding Inventory Status Labels
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-32">Status</TableHead>
              <TableHead className="font-semibold">What It Means</TableHead>
              <TableHead className="font-semibold">What You Should Do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    row.urgency === "high" 
                      ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                      : row.urgency === "medium"
                      ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {row.status}
                  </span>
                </TableCell>
                <TableCell className="text-sm">{row.meaning}</TableCell>
                <TableCell className="text-sm font-medium text-primary">{row.action}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">Pro tip:</strong> "In-Transit" is your opportunity to skip the line and secure a popular vehicle before other shoppers even see it on the lot.
        </p>
      </CardContent>
    </Card>
  );
};

export const DemoLoanerComparisonTable = () => {
  const data = [
    { 
      aspect: "What They Are", 
      demoVehicle: "Cars used for customer test drives", 
      serviceLoaner: "Cars loaned to customers during repairs"
    },
    { 
      aspect: "Typical Mileage", 
      demoVehicle: "1,000 - 5,000 miles", 
      serviceLoaner: "3,000 - 7,000 miles"
    },
    { 
      aspect: "Typical Age", 
      demoVehicle: "Usually current model year", 
      serviceLoaner: "Less than 1 year old"
    },
    { 
      aspect: "Discount Potential", 
      demoVehicle: "10-25% off MSRP", 
      serviceLoaner: "10-30% off MSRP"
    },
    { 
      aspect: "Feature Level", 
      demoVehicle: "Usually loaded (for impressive test drives)", 
      serviceLoaner: "Varies—check the trim level"
    },
    { 
      aspect: "Condition Concern", 
      demoVehicle: "Driven hard during test drives", 
      serviceLoaner: "Generally driven more gently"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Car className="h-5 w-5 text-chart-2" />
          Demo Cars vs. Service Loaners
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-40"></TableHead>
              <TableHead className="font-semibold text-chart-4">Demo Vehicle</TableHead>
              <TableHead className="font-semibold text-chart-1">Service Loaner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.demoVehicle}</TableCell>
                <TableCell className="text-sm">{row.serviceLoaner}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const WarrantyWarningTable = () => {
  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          The Warranty Catch Nobody Tells You
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3 text-sm">
          <p className="text-foreground">
            <strong>The warranty clock starts when the dealer first registers the car—NOT when you buy it.</strong>
          </p>
          <div className="bg-background rounded-lg p-4 border border-border">
            <p className="text-muted-foreground">
              <strong className="text-foreground">Example:</strong> A demo car sitting on the lot for 6 months means you're buying a vehicle with warranty that's already 6 months old. On a 3-year/36,000-mile warranty, you're down to 2.5 years before you even drive it home.
            </p>
          </div>
          <p className="text-primary font-medium">
            Always ask: "When was this vehicle first registered?"
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export const NegotiationFormulasTable = () => {
  const data = [
    { 
      factor: "Mileage Deduction", 
      formula: "$0.20 - $0.40 per mile on the odometer",
      example: "5,000 miles × $0.30 = $1,500 off"
    },
    { 
      factor: "Age Deduction (8+ months on lot)", 
      formula: "~20% off MSRP, plus mileage deduction",
      example: "$45,000 MSRP × 20% = $9,000 off"
    },
    { 
      factor: "Warranty Adjustment", 
      formula: "Additional discount for warranty time lost",
      example: "6 months lost = negotiate extra $300-500"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Percent className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          How to Negotiate Demo & Loaner Cars
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Negotiation Factor</TableHead>
              <TableHead className="font-semibold">Formula</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Example</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.factor}</TableCell>
                <TableCell className="text-sm text-primary font-medium">{row.formula}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.example}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">Stack these deductions.</strong> A demo car with 5,000 miles that's been on the lot for 8 months should receive both the mileage and age deductions.
        </p>
      </CardContent>
    </Card>
  );
};

export const FilterPriorityTable = () => {
  const data = [
    { 
      priority: 1, 
      filter: "Maximum Budget", 
      reason: "Non-negotiable ceiling—don't waste time on cars you can't afford",
      type: "constraint"
    },
    { 
      priority: 2, 
      filter: "Vehicle Type", 
      reason: "Sedan, SUV, truck—match to your actual needs",
      type: "constraint"
    },
    { 
      priority: 3, 
      filter: "Must-Have Features", 
      reason: "AWD, safety tech, cargo space—your real requirements",
      type: "constraint"
    },
    { 
      priority: 4, 
      filter: "Safety Ratings", 
      reason: "IIHS/NHTSA ratings should be non-negotiable",
      type: "constraint"
    },
    { 
      priority: 5, 
      filter: "Trim Level", 
      reason: "Filter by specific trim to skip stripped-down base models",
      type: "preference"
    },
    { 
      priority: 6, 
      filter: "Color/Appearance", 
      reason: "Apply last—don't eliminate great deals over paint",
      type: "preference"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Filter className="h-5 w-5 text-chart-3" />
          Filter Priority Order
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-16 text-center">#</TableHead>
              <TableHead className="font-semibold">Filter</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Why This Order</TableHead>
              <TableHead className="font-semibold text-center w-28">Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="text-center font-bold text-primary">{row.priority}</TableCell>
                <TableCell className="font-medium">{row.filter}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{row.reason}</TableCell>
                <TableCell className="text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    row.type === "constraint"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {row.type === "constraint" ? "Constraint" : "Preference"}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The trim level trick:</strong> If you want a Honda CR-V EX-L (not the base LX), filter by that specific trim. You'll skip stripped-down models and only see well-equipped options.
        </p>
      </CardContent>
    </Card>
  );
};

export const NewVsUsedMythTable = () => {
  const data = [
    { 
      myth: "Always separate new and used searches", 
      reality: "44% of buyers consider both—let the actual value guide you",
      isMyth: true
    },
    { 
      myth: "New cars are always a bad deal", 
      reality: "Depends on incentives, rates, and used car premiums in your market",
      isMyth: true
    },
    { 
      myth: "Used cars are always cheaper overall", 
      reality: "Sometimes a new car with 0% APR beats a used car at 8% APR",
      isMyth: true
    },
    { 
      myth: "Demo/loaner cars are risky", 
      reality: "They're often great deals if you negotiate properly and check warranty",
      isMyth: true
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Search className="h-5 w-5 text-chart-5" />
          Online Shopping Myths vs. Reality
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold text-destructive">Common Myth</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Reality</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="text-sm">
                  <span className="flex items-center gap-2">
                    <span className="text-destructive">✗</span>
                    {row.myth}
                  </span>
                </TableCell>
                <TableCell className="text-sm">
                  <span className="flex items-center gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                    {row.reality}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const DealerWebsiteChecklist = () => {
  const sections = [
    {
      title: "Before You Start Searching",
      items: [
        "Set your absolute maximum budget (not a range—a ceiling)",
        "Decide: search both new AND used together",
        "List your must-have constraints (not preferences)",
        "Know your required safety rating minimums",
      ]
    },
    {
      title: "While Searching",
      items: [
        "Filter by trim level to skip base models",
        "Pay special attention to 'In-Transit' inventory",
        "Look specifically for demo cars and service loaners",
        "Check multiple dealer websites—inventory varies widely",
      ]
    },
    {
      title: "When You Find Something Good",
      items: [
        "For In-Transit: call immediately to put down a deposit",
        "For demos/loaners: ask when vehicle was first registered",
        "Calculate mileage deduction: $0.20-$0.40 per mile",
        "For 8+ month old inventory: expect ~20% off MSRP",
        "Verify warranty start date before negotiating",
        "Schedule test drive for In-Stock vehicles ASAP",
      ]
    },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Online Car Shopping Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-6">
        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            <h4 className="font-semibold text-sm mb-3 text-foreground">{section.title}</h4>
            <ul className="space-y-2">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex items-start gap-3">
                  <Circle className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
