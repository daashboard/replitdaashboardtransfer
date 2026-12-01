import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, AlertTriangle, CheckCircle, Eye, Car, Gauge, Target, Circle } from "lucide-react";

export const SafetyTypesTable = () => {
  const data = [
    { 
      type: "Active Safety", 
      goal: "Stop the crash before it happens", 
      when: "Before impact (constantly monitoring)", 
      examples: "ABS, ESC, AEB, ACC, BSM" 
    },
    { 
      type: "Passive Safety", 
      goal: "Protect you during the crash", 
      when: "During and after impact", 
      examples: "Airbags, seatbelts, crumple zones" 
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Active vs. Passive Safety Features
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Type</TableHead>
              <TableHead className="font-semibold">Goal</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">When It Works</TableHead>
              <TableHead className="font-semibold">Examples</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.type}</TableCell>
                <TableCell className="text-sm">{row.goal}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.when}</TableCell>
                <TableCell className="text-sm">{row.examples}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const FoundationFeaturesTable = () => {
  const data = [
    { 
      feature: "ABS", 
      name: "Anti-lock Braking System", 
      description: "Stops wheels from locking up when you slam on the brakes, allowing you to steer while braking hard",
      impact: "Foundation for all modern safety systems"
    },
    { 
      feature: "ESC/ESP", 
      name: "Electronic Stability Control", 
      description: "Keeps your car from spinning out during sudden maneuvers by applying brakes to individual wheels",
      impact: "Cuts fatal single-vehicle crashes in half"
    },
    { 
      feature: "TPMS", 
      name: "Tire Pressure Monitoring", 
      description: "Alerts you when tire pressure is low—prevents handling issues, blowouts, and poor fuel economy",
      impact: "Mandatory since 2007"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Gauge className="h-5 w-5 text-chart-1" />
          Foundation Features (The Basics)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Acronym</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Why It Matters</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{row.description}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400 hidden sm:table-cell">{row.impact}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CollisionAvoidanceTable = () => {
  const data = [
    { 
      feature: "FCW", 
      name: "Forward Collision Warning", 
      description: "Warns you when you're about to rear-end someone with beeps/flashing lights",
      active: false,
      priority: "High"
    },
    { 
      feature: "AEB/CIB", 
      name: "Automatic Emergency Braking", 
      description: "Actually hits the brakes for you when you're about to crash",
      active: true,
      priority: "Critical"
    },
    { 
      feature: "DBS/BA", 
      name: "Dynamic Brake Support", 
      description: "Applies full braking force when you don't press hard enough in emergencies",
      active: true,
      priority: "High"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Collision Avoidance Features (Must-Haves)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Acronym</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold text-center">Priority</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    row.priority === "Critical" 
                      ? "bg-destructive/10 text-destructive" 
                      : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                  }`}>
                    {row.priority}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">AEB is the single most important ADAS feature.</strong> Many insurance companies offer discounts, and it's required for top IIHS safety ratings.
        </p>
      </CardContent>
    </Card>
  );
};

export const AwarenessTable = () => {
  const data = [
    { 
      feature: "BSM", 
      name: "Blind Spot Monitoring", 
      description: "Lights up a warning on your side mirror when a vehicle is in your blind spot",
      scenario: "Highway lane changes"
    },
    { 
      feature: "RCTA", 
      name: "Rear Cross-Traffic Alert", 
      description: "Watches for cars when you're backing out of parking spaces with limited visibility",
      scenario: "Parking lots"
    },
    { 
      feature: "R-AEB", 
      name: "Rear Automatic Emergency Braking", 
      description: "Stops you from backing into obstacles at low speeds",
      scenario: "Parking & reversing"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Eye className="h-5 w-5 text-chart-2" />
          Awareness Features (Extra Eyes)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Acronym</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Best For</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-sm text-chart-2 hidden md:table-cell">{row.scenario}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const LaneManagementTable = () => {
  const data = [
    { 
      feature: "LDW", 
      name: "Lane Departure Warning", 
      description: "Alerts you when drifting out of lane without signaling (beep or vibration)",
      intervenes: false
    },
    { 
      feature: "LKA", 
      name: "Lane Keep Assist", 
      description: "Gives a gentle steering nudge to guide you back toward center of lane",
      intervenes: true
    },
    { 
      feature: "LCA", 
      name: "Lane Change Assistance", 
      description: "Works with BSM to ensure safe lane changes",
      intervenes: false
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Car className="h-5 w-5 text-chart-4" />
          Lane Management Features
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Acronym</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold text-center">Takes Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-center">
                  {row.intervenes ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">Yes</span>
                  ) : (
                    <span className="text-muted-foreground">Warning Only</span>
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

export const LuxuryFeaturesTable = () => {
  const data = [
    { 
      feature: "ACC", 
      name: "Adaptive Cruise Control", 
      description: "Maintains set following distance, slowing and accelerating with traffic",
      note: "Stop-and-go ACC can handle bumper-to-bumper traffic"
    },
    { 
      feature: "ISA/TSR", 
      name: "Intelligent Speed Assistance", 
      description: "Reads speed limit signs and can limit your speed accordingly",
      note: "Mandatory in Europe since 2022"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Target className="h-5 w-5 text-chart-3" />
          Advanced Comfort Features
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Acronym</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-primary">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-sm text-chart-3 hidden md:table-cell">{row.note}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">Important:</strong> ACC makes highway driving less tiring, but you still need to pay attention. Hands on wheel, eyes on road.
        </p>
      </CardContent>
    </Card>
  );
};

export const NHTSARecommendationsTable = () => {
  const data = [
    { feature: "FCW", name: "Forward Collision Warning", description: "Warns of impending forward collision" },
    { feature: "LDW", name: "Lane Departure Warning", description: "Warns when leaving lane unintentionally" },
    { feature: "CIB", name: "Crash Imminent Braking", description: "Automatic braking when crash is imminent (AEB)" },
    { feature: "DBS", name: "Dynamic Brake Support", description: "Supplements braking force in emergencies" },
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          NHTSA Recommended Features
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-20">Feature</TableHead>
              <TableHead className="font-semibold">Full Name</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Purpose</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-bold text-emerald-600 dark:text-emerald-400">{row.feature}</TableCell>
                <TableCell className="font-medium text-sm">{row.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          If a car has all four of these features that meet NHTSA performance standards, you're in good shape from a safety baseline.
        </p>
      </CardContent>
    </Card>
  );
};

export const SafetyShoppingChecklist = () => {
  const items = [
    "Prioritize AEB—this should be non-negotiable on any vehicle",
    "Check NHTSA recommendations: FCW, LDW, CIB, DBS",
    "Look for IIHS Top Safety Pick or Top Safety Pick+ ratings",
    "Verify good crash test ratings in all categories (front, side, rollover)",
    "Check headlight ratings (IIHS tests these—many cars have awful headlights)",
    "Evaluate visibility from driver's seat during test drive",
    "Test drive with all safety features turned ON",
    "Pay attention to how LKA feels—helpful or annoying?",
    "Verify blind spot warnings are easy to see and understand",
    "Check if FCW gives enough notice without constant false alarms",
    "Remember: Your car is NOT self-driving—Level 2 is driver assistance only",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Safety Feature Shopping Checklist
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
