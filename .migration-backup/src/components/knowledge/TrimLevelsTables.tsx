import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Layers, DollarSign, AlertTriangle, CheckCircle, TrendingUp, Wrench, Package, Circle } from "lucide-react";

export const TrimPricingExampleTable = () => {
  const data = [
    { 
      trim: "LE (Base)", 
      price: "$28,850", 
      increase: "—",
      value: "Great basic value—modern base trims are well-equipped",
      recommendation: "start"
    },
    { 
      trim: "XLE Premium", 
      price: "$33,250", 
      increase: "+$4,400",
      value: "Real improvements in features and comfort",
      recommendation: "sweet-spot"
    },
    { 
      trim: "Limited", 
      price: "$37,155", 
      increase: "+$8,305 over base",
      value: "Mostly luxury and higher repair risk",
      recommendation: "caution"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Real Example: 2025 Toyota RAV4 Trim Pricing
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Trim Level</TableHead>
              <TableHead className="font-semibold">MSRP</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Price Increase</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Value Assessment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>
                  <span className={`font-medium ${
                    row.recommendation === "sweet-spot" 
                      ? "text-emerald-600 dark:text-emerald-400" 
                      : row.recommendation === "caution"
                      ? "text-amber-600 dark:text-amber-400"
                      : ""
                  }`}>
                    {row.trim}
                  </span>
                  {row.recommendation === "sweet-spot" && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">Sweet Spot</span>
                  )}
                </TableCell>
                <TableCell className="font-semibold">{row.price}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.increase}</TableCell>
                <TableCell className="text-sm hidden md:table-cell">{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The pattern:</strong> The jump from base to mid-tier often provides real value. The jump from mid-tier to top trim is usually diminishing returns plus increased repair costs.
        </p>
      </CardContent>
    </Card>
  );
};

export const FeatureBundlingTrapTable = () => {
  const data = [
    { 
      wanted: "Heated Seats", 
      bundledWith: "Leather, Chrome Trim, Premium Floor Mats, Power Liftgate",
      packageCost: "$4,500",
      actualCost: "~$300 aftermarket"
    },
    { 
      wanted: "Sunroof", 
      bundledWith: "Upgraded Audio, Navigation, Leather, Power Seats",
      packageCost: "$3,800",
      actualCost: "N/A (can't add later)"
    },
    { 
      wanted: "Blind Spot Monitoring", 
      bundledWith: "Rear Cross-Traffic Alert, Park Assist, 360° Camera",
      packageCost: "$2,200",
      actualCost: "~$400 aftermarket"
    },
    { 
      wanted: "Remote Start", 
      bundledWith: "Keyless Entry Package, Premium Audio, Wireless Charging",
      packageCost: "$1,800",
      actualCost: "~$200-400 aftermarket"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Package className="h-5 w-5 text-chart-4" />
          The Feature Bundling Trap
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">What You Want</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What You're Forced to Buy</TableHead>
              <TableHead className="font-semibold text-destructive">Package Cost</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400 hidden md:table-cell">Aftermarket</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.wanted}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.bundledWith}</TableCell>
                <TableCell className="font-semibold text-destructive">{row.packageCost}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400 hidden md:table-cell">{row.actualCost}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The lesson:</strong> Before jumping trim levels for one feature, check if you can add it aftermarket for a fraction of the cost.
        </p>
      </CardContent>
    </Card>
  );
};

export const HiddenRepairCostsTable = () => {
  const data = [
    { 
      feature: "Adaptive/Laser LED Headlights", 
      appeal: "Amazing visibility at night, auto-adjusting beams",
      repairCost: "$3,000+ per unit",
      risk: "high"
    },
    { 
      feature: "Bumper Radar Sensors", 
      appeal: "Smart safety tech, automatic braking",
      repairCost: "$1,500-2,500 per sensor",
      risk: "high"
    },
    { 
      feature: "Smart Windshield (with sensors)", 
      appeal: "Lane assist, rain-sensing wipers, HUD",
      repairCost: "$2,000+ to replace",
      risk: "high"
    },
    { 
      feature: "Premium Leather Interior", 
      appeal: "Feels luxurious and prestigious",
      repairCost: "Minimal trade-in value boost",
      risk: "medium"
    },
    { 
      feature: "Panoramic Sunroof", 
      appeal: "Open, airy cabin feel",
      repairCost: "$1,200-2,500 if motor/seal fails",
      risk: "medium"
    },
    { 
      feature: "Air Suspension", 
      appeal: "Adjustable ride height, smooth ride",
      repairCost: "$2,000-4,000 per corner",
      risk: "high"
    },
  ];

  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          The Financial Horror Show: Features That Cost Later
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Premium Feature</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Why It Seems Great</TableHead>
              <TableHead className="font-semibold text-destructive">The Repair Trap</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.feature}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.appeal}</TableCell>
                <TableCell>
                  <span className={`text-sm font-medium ${
                    row.risk === "high" 
                      ? "text-destructive" 
                      : "text-amber-600 dark:text-amber-400"
                  }`}>
                    {row.repairCost}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-foreground mt-4 px-1 font-medium">
          A minor fender bender on a base model might cost $500 to fix. The same damage on a loaded model with radar sensors and adaptive headlights? $5,000+.
        </p>
      </CardContent>
    </Card>
  );
};

export const TrimLevelStrategyTable = () => {
  const data = [
    { 
      trim: "Base Trim", 
      pros: "Lowest price, cheapest repairs, best value retention",
      cons: "May lack some safety tech, fewer creature comforts",
      bestFor: "Budget-conscious buyers, short ownership periods"
    },
    { 
      trim: "Mid-Range Trim", 
      pros: "Best feature-to-price ratio, reasonable repair costs",
      cons: "Some bundled features you may not want",
      bestFor: "Most buyers—the 'sweet spot' for value"
    },
    { 
      trim: "Top Trim", 
      pros: "All features included, prestige factor",
      cons: "Highest repair costs, worst depreciation, feature overload",
      bestFor: "Leasing (repairs covered), very high income"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Layers className="h-5 w-5 text-chart-2" />
          Trim Level Strategy Guide
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-28">Trim Type</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Pros</TableHead>
              <TableHead className="font-semibold text-destructive hidden sm:table-cell">Cons</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Best For</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.trim}</TableCell>
                <TableCell className="text-sm">{row.pros}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.cons}</TableCell>
                <TableCell className="text-sm text-primary font-medium hidden md:table-cell">{row.bestFor}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ModernBaseTrimTable = () => {
  const data = [
    { 
      feature: "Apple CarPlay / Android Auto", 
      then: "Premium package only",
      now: "Standard on most base trims"
    },
    { 
      feature: "Automatic Emergency Braking", 
      then: "Top trim or expensive option",
      now: "Standard on most new vehicles"
    },
    { 
      feature: "Backup Camera", 
      then: "Higher trims only",
      now: "Legally required on all new cars"
    },
    { 
      feature: "Keyless Entry", 
      then: "Mid-tier upgrade",
      now: "Often standard"
    },
    { 
      feature: "LED Headlights", 
      then: "Premium feature",
      now: "Increasingly standard"
    },
    { 
      feature: "Adaptive Cruise Control", 
      then: "Top trim only",
      now: "Often included in base safety package"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          Don't Dismiss the Base Model: What's Standard Now
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Feature</TableHead>
              <TableHead className="font-semibold text-muted-foreground">5-10 Years Ago</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Today</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.feature}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.then}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400">{row.now}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">Bottom line:</strong> Today's base trim often has features that were premium options just a few years ago. Always check what's actually included before assuming you need to upgrade.
        </p>
      </CardContent>
    </Card>
  );
};

export const TrimLevelChecklist = () => {
  const sections = [
    {
      title: "Before You Start Shopping",
      items: [
        "List your 3-5 non-negotiable features (be honest—not wants)",
        "Set a hard budget ceiling (total out-the-door, not sticker)",
        "Decide if you're buying or leasing (affects trim strategy)",
      ]
    },
    {
      title: "Research Phase",
      items: [
        "Find the lowest trim level that includes your must-haves",
        "Compare what's bundled vs. what you actually want",
        "Check if desired features are available as standalone options",
        "Google replacement costs for premium features (headlights, sensors)",
        "Review what's now standard on base trims—you may be surprised",
      ]
    },
    {
      title: "At the Dealership",
      items: [
        "Test drive the trim you've targeted, not the loaded one on display",
        "Ask about standalone package options vs. jumping trim levels",
        "Get the out-the-door price for your target trim before discussing upgrades",
        "Resist the 'for just $50 more per month' upsell trap",
        "Remember: the goal is reliable transportation, not the fanciest car",
      ]
    },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Trim Level Shopping Checklist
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
