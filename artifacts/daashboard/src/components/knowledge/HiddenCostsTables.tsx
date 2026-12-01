import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertTriangle, DollarSign, Car, Circle } from "lucide-react";

export const DepreciationTable = () => {
  const data = [
    { period: "Year 1", percentLost: "16% - 20%", exampleValue: "$32,000 - $33,600" },
    { period: "Year 2", percentLost: "~10%", exampleValue: "$28,800 - $30,200" },
    { period: "Year 3", percentLost: "~10%", exampleValue: "$25,900 - $27,200" },
    { period: "Year 5", percentLost: "45% - 60% total", exampleValue: "$16,000 - $22,000" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Depreciation on a $40,000 Vehicle
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Time Period</TableHead>
              <TableHead className="font-semibold">Value Lost</TableHead>
              <TableHead className="text-right font-semibold">Approx. Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.period}</TableCell>
                <TableCell>{row.percentLost}</TableCell>
                <TableCell className="text-right">{row.exampleValue}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const HiddenCostsMaintenanceTable = () => {
  const data = [
    { type: "Small Sedan", annual: "~$1,366", monthly: "$114" },
    { type: "Medium Sedan", annual: "~$1,786", monthly: "$149" },
    { type: "Compact SUV", annual: "~$1,746", monthly: "$146" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Car className="h-5 w-5 text-primary" />
          Maintenance Costs by Vehicle Type (15,000 miles/year)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Type of Car</TableHead>
              <TableHead className="font-semibold">Annual Cost</TableHead>
              <TableHead className="text-right font-semibold">Monthly Savings Target</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.annual}</TableCell>
                <TableCell className="text-right font-medium text-primary">{row.monthly}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CommonRepairCostsTable = () => {
  const data = [
    { repair: "New Brakes (all four)", cost: "$548" },
    { repair: "Alternator Replacement", cost: "$754" },
    { repair: "Collision Sensor Repair", cost: "$1,200 - $2,500" },
    { repair: "Timing Belt Replacement", cost: "$500 - $1,000" },
    { repair: "Transmission Repair", cost: "$1,800 - $3,500" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-chart-2" />
          Common Repair Costs
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Repair Type</TableHead>
              <TableHead className="text-right font-semibold">Average Cost</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.repair}</TableCell>
                <TableCell className="text-right font-medium">{row.cost}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const UpfrontFeesTable = () => {
  const data = [
    { fee: "Sales Tax (avg. 7%)", example: "$2,100", negotiable: "No" },
    { fee: "Registration & Title", example: "$200 - $500", negotiable: "No" },
    { fee: "Documentation Fee", example: "$200 - $500", negotiable: "Sometimes" },
    { fee: "Dealer Prep Fee", example: "$100 - $500", negotiable: "Yes" },
    { fee: "VIN Etching Fee", example: "$200 - $400", negotiable: "Yes (decline)" },
    { fee: "Market Adjustment (ADM)", example: "$500 - $5,000+", negotiable: "Yes" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-destructive" />
          Upfront Fees on a $30,000 Vehicle
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Fee Type</TableHead>
              <TableHead className="font-semibold">Example Amount</TableHead>
              <TableHead className="text-right font-semibold">Negotiable?</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.fee}</TableCell>
                <TableCell>{row.example}</TableCell>
                <TableCell className={`text-right font-medium ${row.negotiable === "Yes" || row.negotiable === "Yes (decline)" ? "text-emerald-600 dark:text-emerald-400" : row.negotiable === "Sometimes" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}>
                  {row.negotiable}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const HiddenCostsChecklist = () => {
  const items = [
    "Calculate your Total Cost of Ownership (TCO), not just the payment",
    "Consider buying a 1-2 year old car to avoid first-year depreciation",
    "Open a separate savings account for maintenance ($115-$150/month)",
    "Keep records of all maintenance and repairs",
    "Always ask for the Out-the-Door (OTD) price before negotiating",
    "Question every line item on the final price sheet",
    "Decline unnecessary fees like VIN etching and dealer prep",
    "Get the OTD price in writing before signing anything",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Hidden Costs Protection Checklist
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
