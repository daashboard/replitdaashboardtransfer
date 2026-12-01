import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, FileText, Calculator, Shield, MessageSquare, Target, CreditCard, TrendingDown, AlertTriangle, CheckCircle, Scale, Percent, HandCoins, Receipt, Circle } from "lucide-react";

// ===== CAR VALUE TOPIC =====
export const ValueTypesTable = () => {
  const data = [
    { 
      type: "Trade-In Value", 
      meaning: "What a dealer pays you (lowest)", 
      use: "Quick sale; tax savings on new purchase",
      color: "text-amber-600 dark:text-amber-400"
    },
    { 
      type: "Private Party Value", 
      meaning: "What you'd get selling directly", 
      use: "Maximizing profit when you have time",
      color: "text-emerald-600 dark:text-emerald-400"
    },
    { 
      type: "Dealer Retail Value", 
      meaning: "What a dealer charges (highest)", 
      use: "Your ceiling when buying used",
      color: "text-destructive"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-primary" />
          The Three Numbers You Need to Know
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Value Type</TableHead>
              <TableHead className="font-semibold">What It Means</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">When You Use It</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className={`font-medium ${row.color}`}>{row.type}</TableCell>
                <TableCell className="text-sm">{row.meaning}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.use}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The gap</strong> between retail and trade-in is the dealer's potential profit. Once you see it, you can push toward the middle.
        </p>
      </CardContent>
    </Card>
  );
};

export const KBBvsEdmundsTable = () => {
  const data = [
    { factor: "Data Source", kbb: "Market estimates, projections", edmunds: "Actual recent transactions" },
    { factor: "Who It Favors", kbb: "Sellers (tends higher)", edmunds: "Buyers (realistic prices)" },
    { factor: "Best For", kbb: "Setting asking price", edmunds: "Knowing what to pay" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Scale className="h-5 w-5 text-chart-2" />
          KBB vs. Edmunds: Which One?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-32">Factor</TableHead>
              <TableHead className="font-semibold text-chart-4">KBB</TableHead>
              <TableHead className="font-semibold text-chart-1">Edmunds</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.factor}</TableCell>
                <TableCell className="text-sm">{row.kbb}</TableCell>
                <TableCell className="text-sm">{row.edmunds}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">Use both.</strong> KBB is your aspiration. Edmunds is your reality check. Together, they create your negotiation range.
        </p>
      </CardContent>
    </Card>
  );
};

// ===== LOAN PRE-APPROVAL TOPIC =====
export const PreQualVsPreApprovalTable = () => {
  const data = [
    { aspect: "Credit Check", preQual: "Soft inquiry", preApproval: "Hard inquiry" },
    { aspect: "Effect on Score", preQual: "Zero", preApproval: "Tiny temporary dip" },
    { aspect: "What They Check", preQual: "Whatever you tell them", preApproval: "Verified documents" },
    { aspect: "What You Get", preQual: "Rough estimate", preApproval: "Firm offer with specific terms" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Pre-Qualification vs. Pre-Approval
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-36"></TableHead>
              <TableHead className="font-semibold text-muted-foreground">Pre-Qualification</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Pre-Approval</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.preQual}</TableCell>
                <TableCell className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{row.preApproval}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const DealerReserveWarning = () => {
  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          The "Dealer Reserve" Scam
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3 text-sm">
          <p className="text-foreground">
            Here's how it works: The lender offers you <strong>6%</strong> based on your credit. The dealer doesn't tell you that rate. They mark it up to <strong>7.5% or 8%</strong> and pocket the difference.
          </p>
          <div className="bg-background rounded-lg p-4 border border-border">
            <p className="text-muted-foreground">
              <strong className="text-foreground">The cost:</strong> This markup costs consumers an average of <strong className="text-destructive">over $1,000</strong> per transaction. On a $30,000 loan, that could cost you close to $2,000 in extra interest.
            </p>
          </div>
          <p className="text-emerald-600 dark:text-emerald-400 font-medium">
            Pre-approval eliminates this game. You already have your rate locked in.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export const PreApprovalBenefitsTable = () => {
  const benefits = [
    "A real budget based on verified finances",
    "A competitive interest rate with no hidden markup",
    "The ability to negotiate car price and financing separately",
    "Serious buyer credibility with dealers",
    "Guaranteed best rate as your floor"
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          What Pre-Approval Gives You
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
          {benefits.map((benefit, index) => (
            <li key={index} className="flex items-start gap-3">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">✓</span>
              <span className="text-sm">{benefit}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

// ===== MSRP VS INVOICE TOPIC =====
export const MSRPvsInvoiceTable = () => {
  const data = [
    { aspect: "Who sets it", msrp: "Manufacturer", invoice: "Manufacturer (bills dealer)" },
    { aspect: "Where you see it", msrp: "Window sticker", invoice: "Dealer's internal paperwork" },
    { aspect: "Your strategy", msrp: "Negotiate BELOW this", invoice: "Get as close to this as possible" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Receipt className="h-5 w-5 text-primary" />
          MSRP vs. Invoice Price
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-36"></TableHead>
              <TableHead className="font-semibold text-destructive">MSRP</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Invoice Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.msrp}</TableCell>
                <TableCell className="text-sm">{row.invoice}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const HiddenDealerProfitTable = () => {
  return (
    <Card className="my-6 border border-amber-500/30 bg-amber-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <HandCoins className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          Dealers Make Money Even "At Invoice"
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3 text-sm">
          <p className="text-foreground">
            When a dealer sells at Invoice Price, they're still making money. Usually <strong>at least 10% profit</strong>.
          </p>
          <div className="grid gap-3">
            <div className="bg-background rounded-lg p-3 border border-border">
              <p className="font-medium text-foreground">Holdback</p>
              <p className="text-muted-foreground">Money the manufacturer pays back to the dealer after the sale. Usually 1-3% of MSRP.</p>
            </div>
            <div className="bg-background rounded-lg p-3 border border-border">
              <p className="font-medium text-foreground">Factory-to-Dealer Incentives</p>
              <p className="text-muted-foreground">Direct cash bonuses, volume discounts, special promotions—completely invisible to you.</p>
            </div>
          </div>
          <p className="text-primary font-medium">
            The dealer's true cost is typically at least $750 below Invoice Price. For slow-selling models, this hidden discount can be $1,000-$10,000 below invoice.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export const NegotiableFeesTable = () => {
  const data = [
    { fee: "Sales Tax", negotiable: "No", notes: "Set by state", canNegotiate: false },
    { fee: "Title & Registration", negotiable: "No", notes: "Government fees", canNegotiate: false },
    { fee: "Destination Fee", negotiable: "No", notes: "Set by manufacturer", canNegotiate: false },
    { fee: "Doc Fee", negotiable: "Maybe", notes: "Look up your state's cap", canNegotiate: "partial" },
    { fee: "Market Adjustments", negotiable: "Yes", notes: "Pure dealer markup—fight these", canNegotiate: true },
    { fee: "Dealer Add-Ons", negotiable: "Yes", notes: "High-profit items you don't need", canNegotiate: true },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Percent className="h-5 w-5 text-chart-3" />
          Which Fees Can You Negotiate?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Fee</TableHead>
              <TableHead className="font-semibold text-center w-28">Negotiable?</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.fee}</TableCell>
                <TableCell className="text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    row.canNegotiate === true 
                      ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                      : row.canNegotiate === "partial"
                      ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {row.negotiable}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

// ===== F&I OFFICE TOPIC =====
export const BackendProfitTable = () => {
  const data = [
    { source: "F&I Products", description: "Extended warranties, GAP insurance, maintenance plans", markup: "50%+ markup" },
    { source: "Dealer Add-Ons", description: "Paint protection, VIN etching, nitrogen tires", markup: "Pennies cost, hundreds charged" },
    { source: "Finance Markup", description: "Adding 1-2% to your interest rate", markup: "Pocketing the difference" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingDown className="h-5 w-5 text-destructive" />
          Where "Backend Profit" Comes From
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Profit Source</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What They Sell</TableHead>
              <TableHead className="font-semibold text-destructive">The Markup</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.source}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-sm font-medium text-destructive">{row.markup}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const GAPInsuranceComparisonTable = () => {
  const data = [
    { source: "Dealer GAP", cost: "$500-$700+", notes: "Plus interest if financed" },
    { source: "Auto Insurance GAP", cost: "$20-30/year", notes: "Add to existing policy" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-chart-2" />
          GAP Insurance: Where to Buy
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Source</TableHead>
              <TableHead className="font-semibold">Typical Cost</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.source}</TableCell>
                <TableCell className={`text-sm font-medium ${index === 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>{row.cost}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">You need GAP if:</strong> Little or no down payment, financing for 72+ months, or rolled negative equity from a previous car.
        </p>
      </CardContent>
    </Card>
  );
};

export const FIBattlePlanChecklist = () => {
  const sections = [
    {
      title: "Before You Get to F&I",
      items: [
        "Get pre-approved for a loan (kills finance markup)",
        "Decide if you need GAP insurance (get external quote first)",
        "Research extended warranty costs from third parties",
        "Commit to refusing dealer add-ons (VIN etching, paint protection)",
      ]
    },
    {
      title: "At the F&I Office",
      items: [
        "Keep everything separate: vehicle price, trade-in, interest rate, each product",
        "Do NOT discuss monthly payments until all prices are locked in",
        "Listen to their pitch, then counter with your research",
        "Review every line item before signing",
        "Verify all numbers match what you negotiated earlier",
      ]
    },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Your F&I Battle Plan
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

// ===== BUYING NEW CAR TOPIC =====
export const DealerPressureScriptsTable = () => {
  const data = [
    { 
      theySay: "We're losing money on this deal", 
      youSay: "I know current market rates. I need an OTD that works for both of us."
    },
    { 
      theySay: "This offer is good today only", 
      youSay: "I don't sign anything under pressure. I'll return if it's still available."
    },
    { 
      theySay: "We can't remove that add-on, it's already installed", 
      youSay: "Then reduce the vehicle price by that amount to keep my agreed OTD."
    },
    { 
      theySay: "What monthly payment are you looking for?", 
      youSay: "I'm not concerned with monthly payment. I'm only focused on the total out-the-door price."
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-chart-4" />
          Scripts for Dealer Pressure Tactics
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold text-destructive">What They Say</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">What You Say</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="text-sm italic">"{row.theySay}"</TableCell>
                <TableCell className="text-sm font-medium">"{row.youSay}"</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ThreeStepSequenceTable = () => {
  const steps = [
    { 
      step: 1, 
      title: "Lock in the Car Price First", 
      description: "Don't bring up trade-in or financing. Just negotiate the vehicle price by itself.",
      color: "bg-chart-1"
    },
    { 
      step: 2, 
      title: "Handle the Trade-In Separately", 
      description: "Get offers from Carvana, CarMax, or Vroom first. By locking in the new car price first, you prevent the shell game.",
      color: "bg-chart-2"
    },
    { 
      step: 3, 
      title: "Financing Comes Last", 
      description: "Get pre-approved from your bank. After everything else is done, ask: \"I'm pre-approved at 4.5%. Can you beat that?\"",
      color: "bg-chart-3"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          The Three-Step Negotiation Sequence
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {steps.map((step) => (
          <div key={step.step} className="flex gap-4 items-start">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full ${step.color} flex items-center justify-center text-white font-bold text-sm`}>
              {step.step}
            </div>
            <div>
              <p className="font-semibold text-foreground">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

// ===== FOUR-SQUARE METHOD TOPIC =====
export const FourSquareExplainedTable = () => {
  const squares = [
    { position: "Top Left", content: "Price of the car", trap: "They inflate this to have room to 'negotiate'" },
    { position: "Bottom Left", content: "Your trade-in value", trap: "They lowball to hide profit elsewhere" },
    { position: "Top Right", content: "Your down payment", trap: "They pressure you for more money upfront" },
    { position: "Bottom Right", content: "Your monthly payment", trap: "They stretch the loan to hit your target" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          The Four Squares Explained
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Position</TableHead>
              <TableHead className="font-semibold">What It Shows</TableHead>
              <TableHead className="font-semibold text-destructive hidden sm:table-cell">The Trap</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {squares.map((sq, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{sq.position}</TableCell>
                <TableCell className="text-sm">{sq.content}</TableCell>
                <TableCell className="text-sm text-destructive hidden sm:table-cell">{sq.trap}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">What they leave out:</strong> The actual interest rate (APR), how long your loan is, and the full breakdown of fees.
        </p>
      </CardContent>
    </Card>
  );
};

export const FourSquareTricksTable = () => {
  const tricks = [
    { 
      trick: "The Sliding Scale", 
      how: "Take profit from one square and hide it in another",
      defense: "Keep each item separate—never bundle"
    },
    { 
      trick: "The Monthly Payment Trap", 
      how: "Once you say \"$400/month,\" they can hit it a dozen ways by stretching the loan",
      defense: "Negotiate only the total OTD price"
    },
    { 
      trick: "The Anchoring Effect", 
      how: "Start high, then 'negotiate' down so reductions feel like winning",
      defense: "Know the invoice price going in"
    },
    { 
      trick: "Cognitive Overload", 
      how: "Change numbers constantly so your brain can't track all four at once",
      defense: "Take notes and insist on written quotes"
    },
  ];

  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Why the Four-Square Works (On Unsuspecting Buyers)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">The Trick</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">How It Works</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Your Defense</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tricks.map((t, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{t.trick}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{t.how}</TableCell>
                <TableCell className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{t.defense}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const FourSquareScriptsTable = () => {
  const scripts = [
    { 
      theySay: "Let's use this Four-Square to find the best payment option.", 
      youSay: "I only negotiate the price of the vehicle first. What's your best out-the-door price today?"
    },
    { 
      theySay: "What monthly payment are you looking for?", 
      youSay: "I'm not discussing payments until we agree on the final price. I already have financing arranged."
    },
    { 
      theySay: "Let's see how we can work the numbers to fit your budget.", 
      youSay: "I appreciate that, but I just need your best OTD price. I'll handle the payment from there."
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-chart-3" />
          Scripts to Shut Down the Four-Square
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold text-destructive">When They Say</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">You Say</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {scripts.map((s, index) => (
              <TableRow key={index}>
                <TableCell className="text-sm italic">"{s.theySay}"</TableCell>
                <TableCell className="text-sm font-medium">"{s.youSay}"</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
