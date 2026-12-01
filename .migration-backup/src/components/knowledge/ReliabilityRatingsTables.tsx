import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { BarChart3, Scale, DollarSign, AlertTriangle, CheckCircle, Users, Building, Circle } from "lucide-react";

export const JDPowerComparisonTable = () => {
  const data = [
    { 
      aspect: "Time Period", 
      iqs: "First 90 days", 
      vds: "Problems in the last year for 3-year-old cars"
    },
    { 
      aspect: "Who Cares", 
      iqs: "New car buyers worried about delivery issues", 
      vds: "Used car buyers or anyone thinking long-term"
    },
    { 
      aspect: "What Problems Count", 
      iqs: "Fit/finish, tech annoyances, control layout", 
      vds: "Stuff that actually breaks after some use"
    },
    { 
      aspect: "Real-World Value", 
      iqs: "Tells you about the unboxing experience", 
      vds: "Tells you if it'll still run in a few years"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          J.D. Power: IQS vs. VDS Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-32">What It Measures</TableHead>
              <TableHead className="font-semibold text-amber-600 dark:text-amber-400">IQS (Initial Quality)</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">VDS (Vehicle Dependability)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.iqs}</TableCell>
                <TableCell className="text-sm">{row.vds}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const RatingSourcesComparisonTable = () => {
  const data = [
    { 
      source: "Consumer Reports", 
      funding: "Subscriber-funded nonprofit",
      focus: "20 major trouble spots, long-term reliability",
      bias: "Favors proven technology over innovation",
      icon: <Users className="h-4 w-4 text-emerald-600" />
    },
    { 
      source: "J.D. Power", 
      funding: "Sells data to manufacturers",
      focus: "IQS: 90-day issues; VDS: 3-year issues",
      bias: "Counts tech annoyances equally with mechanical issues",
      icon: <Building className="h-4 w-4 text-amber-600" />
    },
    { 
      source: "RepairPal", 
      funding: "Independent repair shops",
      focus: "Post-warranty repair costs and severity",
      bias: "Best for long-term (10+ years) ownership",
      icon: <DollarSign className="h-4 w-4 text-chart-4" />
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Scale className="h-5 w-5 text-chart-2" />
          The Money Trail: Who Pays for These Ratings?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Source</TableHead>
              <TableHead className="font-semibold">Funding</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Focus</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Inherent Bias</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {row.icon}
                    {row.source}
                  </div>
                </TableCell>
                <TableCell className="text-sm">{row.funding}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.focus}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{row.bias}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const RepairPalMetricsTable = () => {
  const data = [
    { 
      metric: "Cost", 
      description: "Average annual spending on unscheduled repairs",
      whyItMatters: "Predicts your out-of-pocket expenses"
    },
    { 
      metric: "Frequency", 
      description: "How often the car needs to go to the shop",
      whyItMatters: "Convenience and time impact"
    },
    { 
      metric: "Severity", 
      description: "Probability that when something breaks, it's expensive",
      whyItMatters: "Risk of surprise $5,000+ repair bills"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-chart-4" />
          RepairPal: The "What Will This Actually Cost Me?" Metrics
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-28">Metric</TableHead>
              <TableHead className="font-semibold">What It Measures</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Why It Matters</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.metric}</TableCell>
                <TableCell className="text-sm">{row.description}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400 hidden sm:table-cell">{row.whyItMatters}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The severity metric is gold for long-term owners.</strong> A car might have great early scores, but if the one problem at 100,000 miles is a $6,000 transmission, RepairPal catches that risk.
        </p>
      </CardContent>
    </Card>
  );
};

export const WhichSourceTable = () => {
  const data = [
    { 
      situation: "Buying a brand-new or redesigned model", 
      source: "Consumer Reports",
      lookAt: "Predicted Reliability",
      why: "They forecast based on shared parts and brand history"
    },
    { 
      situation: "Buying a 3-year-old used car", 
      source: "J.D. Power VDS",
      lookAt: "Problems Per 100 Vehicles (PP100)",
      why: "Shows what actually broke for real owners at this age"
    },
    { 
      situation: "Worried about post-warranty costs", 
      source: "RepairPal",
      lookAt: "Annual Repair Cost & Severity",
      why: "Only source tracking expensive repairs after warranty"
    },
    { 
      situation: "Evaluating new tech/infotainment", 
      source: "J.D. Power IQS",
      lookAt: "Initial Quality Score",
      why: "Tech problems show up fast in the first 90 days"
    },
    { 
      situation: "Long-term mechanical risk", 
      source: "Consumer Reports",
      lookAt: "Overall Reliability Rating",
      why: "Heavy focus on the 20 major trouble spots"
    },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Which Source Should You Trust?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Your Situation</TableHead>
              <TableHead className="font-semibold">Best Source</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What to Look At</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Why</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium text-sm">{row.situation}</TableCell>
                <TableCell className="text-sm font-semibold text-primary">{row.source}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.lookAt}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{row.why}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const EVReliabilityWarningTable = () => {
  const data = [
    { 
      category: "Hybrid (Established)", 
      examples: "Honda, Hyundai, Kia, Lexus, Toyota hybrids",
      status: "Crazy reliable",
      recommendation: "Safe to buy new"
    },
    { 
      category: "EV/PHEV (First Gen)", 
      examples: "Rivian R1S/R1T, Ford F-150 Lightning, Subaru Solterra",
      status: "Below-average predicted reliability",
      recommendation: "Wait for 2nd or 3rd model year"
    },
    { 
      category: "Radical Redesigns", 
      examples: "New platforms, turbocharged engines, new electronics",
      status: "Unpredictable—even from reliable brands",
      recommendation: "Research extensively or wait"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          New Technology Reliability Warning
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Examples</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Recommendation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.category}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.examples}</TableCell>
                <TableCell className={`text-sm font-medium ${
                  row.status.includes("reliable") 
                    ? "text-emerald-600 dark:text-emerald-400" 
                    : row.status.includes("Below") 
                      ? "text-destructive" 
                      : "text-amber-600 dark:text-amber-400"
                }`}>
                  {row.status}
                </TableCell>
                <TableCell className="text-sm hidden md:table-cell">{row.recommendation}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The smart move:</strong> If you want an EV or PHEV, wait for the second or third model year unless you're okay being a beta tester.
        </p>
      </CardContent>
    </Card>
  );
};

export const ReliabilityResearchChecklist = () => {
  const items = [
    "Check Consumer Reports for individual model rating (not brand average)",
    "Look up J.D. Power VDS for 3-year-old dependability data",
    "Check J.D. Power IQS if tech/infotainment quality matters to you",
    "Review RepairPal for post-warranty repair costs and severity",
    "Look for patterns—if 3+ sources flag the same problem, it's real",
    "For EVs/PHEVs: check if it's first model year (wait if so)",
    "Don't confuse 90-day IQS with long-term reliability",
    "Prioritize mechanical issues over tech annoyances",
    "Factor in resale value—reliable cars hold value better",
    "Use RepairPal's Annual Repair Cost for realistic ownership budgeting",
    "After narrowing to 3-5 finalists, test drive each one",
    "For used cars: always get a pre-purchase inspection",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Reliability Research Checklist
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
