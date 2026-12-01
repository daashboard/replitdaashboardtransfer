import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, FileText, AlertTriangle, CheckCircle, Shield, Wrench, Clock, Scale, Ban, Gauge, Thermometer, BookOpen, Circle } from "lucide-react";

// ===== DELIVERY CHECKLIST TOPIC =====
export const DeliveryExteriorChecklist = () => {
  const items = [
    "Walk around entire exterior checking for scratches, dents, or dings",
    "Verify paint looks consistent everywhere (no color mismatches)",
    "Check that panel gaps are even on all doors and body panels",
    "Open and close every door, hood, and trunk—check for smooth operation",
    "Inspect all glass for chips, cracks, or imperfections",
    "Verify correct wheels, tires, and wheel covers match your order",
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Car className="h-5 w-5 text-primary" />
          Exterior Walk-Around Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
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

export const VINVerificationTable = () => {
  const locations = [
    { location: "Dashboard", description: "Visible through windshield on driver's side" },
    { location: "Driver's Door Jamb", description: "Sticker on the door frame" },
    { location: "Sales Contract", description: "Must match exactly" },
    { location: "Monroney Sticker", description: "The window sticker" },
    { location: "Insurance Documents", description: "What you submitted for coverage" },
  ];

  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Critical: VIN Must Match All Locations
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Location</TableHead>
              <TableHead className="font-semibold">Where to Find It</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {locations.map((loc, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{loc.location}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{loc.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-destructive font-medium mt-3 px-1">
          If these don't match, don't sign anything. A new car should have under 60 miles. 200+ miles? Stop and ask questions.
        </p>
      </CardContent>
    </Card>
  );
};

export const DeliveryInteriorChecklist = () => {
  const sections = [
    {
      title: "Seats & Interior",
      items: ["Test all seat adjustments", "Test all seat belts", "Test climate control (AC and heat)", "Verify floor mats, headrests, cargo covers present"]
    },
    {
      title: "Tech & Infotainment",
      items: ["Infotainment system is responsive", "Backup camera works with clear image", "Connect your phone via Bluetooth", "Test Apple CarPlay/Android Auto", "Test all key fobs"]
    },
    {
      title: "Under the Hood",
      items: ["Engine oil topped off", "Coolant level correct", "Brake fluid level correct", "Windshield washer fluid filled", "Tire pressure matches door jamb spec"]
    },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Interior & Mechanical Checklist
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

export const DeliveryDocumentsTable = () => {
  const documents = [
    { document: "Owner's Manual", critical: true },
    { document: "Warranty Card/Booklet", critical: true },
    { document: "Registration Certificate", critical: true },
    { document: "All Key Fobs (usually two)", critical: true },
    { document: "Service Schedule", critical: false },
    { document: "Roadside Assistance Info", critical: false },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-chart-2" />
          Documents You Must Receive
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Document</TableHead>
              <TableHead className="font-semibold text-center w-24">Priority</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{doc.document}</TableCell>
                <TableCell className="text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    doc.critical 
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {doc.critical ? "Required" : "Nice to Have"}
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

// ===== READING CAR CONTRACT TOPIC =====
export const ContractFeesTable = () => {
  const fees = [
    { fee: "Additional Dealer Markup (ADM)", what: "Extra charge above MSRP", action: "Challenge it. Negotiate or walk.", danger: true },
    { fee: "Doc Fee", what: "Dealer's paperwork charge", action: "Check your state's cap.", danger: false },
    { fee: "Dealer-Installed Features", what: "Stuff they added", action: "Make sure you agreed. If not, refuse.", danger: true },
    { fee: "Sales Tax", what: "State tax", action: "Mandatory. Verify calculation.", danger: false },
    { fee: "Registration/Title Fees", what: "Government fees", action: "Should be actual cost, not marked up.", danger: false },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Scale className="h-5 w-5 text-primary" />
          Contract Fee Section: What to Verify
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Fee Type</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Is</TableHead>
              <TableHead className="font-semibold">What You Should Do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.map((f, index) => (
              <TableRow key={index}>
                <TableCell className={`font-medium ${f.danger ? "text-destructive" : ""}`}>{f.fee}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{f.what}</TableCell>
                <TableCell className="text-sm">{f.action}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const LoanDisclosuresTable = () => {
  const disclosures = [
    { term: "APR", meaning: "Yearly cost including interest and fees", tip: "Compare this, not just interest rate" },
    { term: "Finance Charge", meaning: "Total dollars you'll pay in interest/fees", tip: "This is the real cost of borrowing" },
    { term: "Amount Financed", meaning: "How much they're lending you", tip: "Should match your expected loan amount" },
    { term: "Total of Payments", meaning: "Final amount you'll pay over loan life", tip: "Subtract Amount Financed to see total interest cost" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-chart-3" />
          Required Loan Disclosures (Federal Law)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Term</TableHead>
              <TableHead className="font-semibold">What It Means</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Pro Tip</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {disclosures.map((d, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium text-primary">{d.term}</TableCell>
                <TableCell className="text-sm">{d.meaning}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{d.tip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ContractRedFlagsTable = () => {
  const redFlags = [
    { 
      flag: "Mandatory Binding Arbitration", 
      risk: "You give up the right to appeal and join class actions",
      action: "Ask them to strike it. If they refuse, consider walking."
    },
    { 
      flag: "Conditional Delivery", 
      risk: "'Subject to financing approval' means deal isn't final",
      action: "Don't take the car until financing is 100% approved."
    },
    { 
      flag: "Products You Declined", 
      risk: "Extended warranties or GAP showing up mysteriously",
      action: "Cross-check every F&I product against what you agreed to."
    },
  ];

  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Legal Fine Print Red Flags
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Red Flag</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">The Risk</TableHead>
              <TableHead className="font-semibold text-primary">Your Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {redFlags.map((rf, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium text-destructive">{rf.flag}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{rf.risk}</TableCell>
                <TableCell className="text-sm font-medium">{rf.action}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ContractReviewChecklist = () => {
  const items = [
    "VIN and Mileage match the actual vehicle",
    "Price is right (not just monthly payment—total OTD)",
    "Fees are legit (no surprise ADMs, doc fees within state cap)",
    "Loan terms are clear (check APR, Finance Charge, Total of Payments)",
    "No sneaky add-ons you didn't agree to",
    "Arbitration clause reviewed (try to remove)",
    "No conditional delivery language",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Final Contract Review Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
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

// ===== RIGHTS AFTER SALE TOPIC =====
export const CoolingOffMythTable = () => {
  return (
    <Card className="my-6 border border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Ban className="h-5 w-5 text-destructive" />
          The Myth That Costs People Thousands
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3 text-sm">
          <p className="text-foreground">
            That three-day "cooling off period" everyone talks about? <strong className="text-destructive">It doesn't exist</strong> for car purchases.
          </p>
          <p className="text-muted-foreground">
            The federal three-day rule was designed for door-to-door salespeople and temporary sales setups—not dealerships with actual storefronts.
          </p>
          <p className="text-foreground font-medium">
            The moment you sign and drive off, that car is yours.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export const WaysToGetOutTable = () => {
  const ways = [
    { 
      way: "Conditional Sales / Financing Falls Through", 
      description: "If contract says 'subject to lender's credit approval' and they can't get you financed",
      likelihood: "Automatic"
    },
    { 
      way: "Fraud", 
      description: "If you can prove the dealer lied (car was totaled but sold as clean)",
      likelihood: "Requires lawyer"
    },
    { 
      way: "Purchased Return Option (Some States)", 
      description: "In California and a few other places, you can buy a limited 3-day cancellation option",
      likelihood: "Must buy upfront"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-chart-2" />
          The Few Ways You CAN Get Out
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Escape Route</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">How It Works</TableHead>
              <TableHead className="font-semibold">Reality Check</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ways.map((w, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{w.way}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{w.description}</TableCell>
                <TableCell className="text-sm">{w.likelihood}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const LemonLawCriteriaTable = () => {
  const qualifies = [
    { example: "Brakes that fail repeatedly", qualifies: true },
    { example: "Steering problems", qualifies: true },
    { example: "Engine that stalls", qualifies: true },
    { example: "Minor rattles", qualifies: false },
    { example: "Small paint chips", qualifies: false },
    { example: "Weird AC smell", qualifies: false },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Scale className="h-5 w-5 text-chart-3" />
          What Makes a Car a "Lemon"?
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-4">
          The defect must <strong className="text-foreground">substantially impair</strong> the car's use, value, or safety.
        </p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Example</TableHead>
              <TableHead className="font-semibold text-center w-32">Typically Qualifies?</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {qualifies.map((q, index) => (
              <TableRow key={index}>
                <TableCell className="text-sm">{q.example}</TableCell>
                <TableCell className="text-center">
                  {q.qualifies ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ Yes</span>
                  ) : (
                    <span className="text-destructive font-bold">✗ No</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CancelableProductsTable = () => {
  const products = [
    "Extended warranties",
    "GAP insurance",
    "Credit insurance",
    "Maintenance packages",
  ];

  return (
    <Card className="my-6 border border-border bg-emerald-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          Products You CAN Cancel (Get Prorated Refunds)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
          {products.map((product, index) => (
            <li key={index} className="flex items-center gap-3">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
              <span className="text-sm">{product}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground mt-4 px-1">
          <strong className="text-foreground">Federal law says</strong> dealers CANNOT require these products to get approved for a loan.
        </p>
      </CardContent>
    </Card>
  );
};

// ===== CAR MAINTENANCE TOPIC =====
export const MaintenanceUpsellsTable = () => {
  const services = [
    { 
      service: "Engine Oil", 
      manual: "Every 5,000-7,500 miles", 
      dealer: "Every 3,000 miles",
      verdict: "Follow your manual"
    },
    { 
      service: "Timing Belt", 
      manual: "60,000-100,000 miles OR 4-5 years", 
      dealer: "Sometimes bundled with extras",
      verdict: "Non-negotiable—check both mileage AND age"
    },
    { 
      service: "Fuel Injector Cleaning", 
      manual: "Usually NOT listed", 
      dealer: "Every 15,000-30,000 miles",
      verdict: "Decline unless running problems"
    },
    { 
      service: "Power Steering Flush", 
      manual: "Only if specified", 
      dealer: "Pushed regardless",
      verdict: "Decline unless in manual or fluid looks bad"
    },
    { 
      service: "Transmission Flush", 
      manual: "Drain-and-fill at specified interval", 
      dealer: "Full flush ($$$)",
      verdict: "Follow manual—drain-and-fill usually enough"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Wrench className="h-5 w-5 text-primary" />
          Maintenance: What Manual Says vs. What Dealers Push
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Service</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400 hidden sm:table-cell">Manual Says</TableHead>
              <TableHead className="font-semibold text-destructive hidden md:table-cell">Dealer Pushes</TableHead>
              <TableHead className="font-semibold">What You Should Do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((s, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{s.service}</TableCell>
                <TableCell className="text-sm hidden sm:table-cell">{s.manual}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{s.dealer}</TableCell>
                <TableCell className="text-sm font-medium text-primary">{s.verdict}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const MaintenanceDefenseQuestions = () => {
  const questions = [
    "Can you show me where this service is listed in the manufacturer's maintenance schedule for this mileage?",
    "What is the exact mileage interval in my owner's manual?",
    "Can I see the current condition of the part?",
    "What's the measurement of remaining brake pad thickness?",
    "Is this a flush or a drain-and-fill? What does my manual specify?",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Defense Questions to Ask Service Advisors
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {questions.map((q, index) => (
            <li key={index} className="flex items-start gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                {index + 1}
              </span>
              <span className="italic">"{q}"</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export const WarrantyActInfo = () => {
  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-chart-2" />
          Your Legal Protection: Magnuson-Moss Warranty Act
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3 text-sm">
          <p className="text-foreground font-medium">
            You don't have to service at the dealership to keep your warranty valid.
          </p>
          <p className="text-muted-foreground">
            You can choose any mechanic. But you must:
          </p>
          <ul className="space-y-1 ml-4">
            <li className="flex items-center gap-2">
              <span className="text-primary">•</span>
              Use correct fluids (type, viscosity, certification)
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary">•</span>
              Follow the right intervals
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary">•</span>
              Keep detailed documentation
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

// ===== FIRST 1000 MILES TOPIC =====
export const BreakInRulesTable = () => {
  const rules = [
    { 
      do: "Change speed and load constantly", 
      dont: "Use cruise control",
      why: "Helps piston rings seat properly"
    },
    { 
      do: "Keep RPMs under 4,000", 
      dont: "Floor it or use wide-open throttle",
      why: "Prevents excessive friction and heat"
    },
    { 
      do: "Let engine warm up fully", 
      dont: "Drive hard right after starting",
      why: "Ensures proper lubrication"
    },
    { 
      do: "Drive city/suburban routes", 
      dont: "Long highway cruise at constant speed",
      why: "Varied RPMs help engine break in"
    },
    { 
      do: "Stop and cool during hard use", 
      dont: "Tow anything for first 500-1,000 miles",
      why: "Protects transmission and gears"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Gauge className="h-5 w-5 text-primary" />
          Break-In Rules: First 1,000 Miles
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">DO</TableHead>
              <TableHead className="font-semibold text-destructive">DON'T</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Why</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((r, index) => (
              <TableRow key={index}>
                <TableCell className="text-sm">{r.do}</TableCell>
                <TableCell className="text-sm">{r.dont}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{r.why}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const BreakInTimelineTable = () => {
  const timeline = [
    { when: "Right Away", focus: "Interior/Exterior", task: "Apply UV protectants, use sunshades" },
    { when: "0-200 Miles", focus: "Brakes, Tires", task: "No hard braking or cornering" },
    { when: "0-500 Miles", focus: "Drivetrain", task: "No towing whatsoever" },
    { when: "0-1,000 Miles", focus: "Engine", task: "Vary RPMs, stay under 4,000, no cruise control" },
    { when: "1,000 Miles+", focus: "Checkup", task: "Consider early oil change, post-break-in inspection" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5 text-chart-3" />
          Your Break-In Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">When</TableHead>
              <TableHead className="font-semibold">Focus Area</TableHead>
              <TableHead className="font-semibold">What to Do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {timeline.map((t, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium text-primary">{t.when}</TableCell>
                <TableCell className="text-sm">{t.focus}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{t.task}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const BrakeBeddingInfo = () => {
  const steps = [
    "Find a safe, empty road",
    "Do 8-10 moderate stops from 30-40 mph down to 10 mph",
    "Don't come to complete stops—keep rolling",
    "Let things cool down between each stop",
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Thermometer className="h-5 w-5 text-chart-4" />
          Brake Bedding (First 200 Miles)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-4">
          No hard or panic stops for the first 200 miles. Hard braking can "glaze" new pads, making them smooth instead of grippy.
        </p>
        <p className="text-sm font-medium text-foreground mb-3">How to bed them in:</p>
        <ol className="space-y-2">
          {steps.map((step, index) => (
            <li key={index} className="flex items-start gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-chart-4/20 text-chart-4 flex items-center justify-center font-bold text-xs">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
};

export const EarlyOilChangeDebate = () => {
  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          The Early Oil Change Debate
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="bg-background rounded-lg p-3 border border-border">
          <p className="text-sm font-medium text-foreground">Manufacturers say:</p>
          <p className="text-sm text-muted-foreground">Wait for normal interval (5,000-10,000 miles).</p>
        </div>
        <div className="bg-background rounded-lg p-3 border border-border">
          <p className="text-sm font-medium text-foreground">Experienced mechanics say:</p>
          <p className="text-sm text-muted-foreground">Get that metal-contaminated oil out at 1,000 miles.</p>
        </div>
        <p className="text-sm font-medium text-primary">
          An oil change at 1,000 miles is cheap insurance. It's not required, but it makes sense.
        </p>
      </CardContent>
    </Card>
  );
};
