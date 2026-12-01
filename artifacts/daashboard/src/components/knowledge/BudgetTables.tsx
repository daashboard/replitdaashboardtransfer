import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle } from "lucide-react";

export const InsuranceCostTable = () => {
  const data = [
    { situation: "Clean record, age 25-54", cost: "$215" },
    { situation: "Senior driver (55+)", cost: "$270" },
    { situation: "Young driver (19-25)", cost: "$537" },
    { situation: "One at-fault accident", cost: "$310" },
    { situation: "DUI on record", cost: "$377" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Average Monthly Insurance Costs by Driver Profile</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Your Situation</TableHead>
              <TableHead className="text-right font-semibold">Average Monthly Cost</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.situation}</TableCell>
                <TableCell className="text-right font-medium">{row.cost}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const MaintenanceCostTable = () => {
  const data = [
    { type: "Small sedan", cost: "$114" },
    { type: "Medium sedan", cost: "$149" },
    { type: "Compact SUV", cost: "$146" },
    { type: "Midsize pickup", cost: "$142" },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Monthly Maintenance Savings Targets by Vehicle Type</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Vehicle Type</TableHead>
              <TableHead className="text-right font-semibold">Monthly Savings Target</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.type}</TableCell>
                <TableCell className="text-right font-medium">{row.cost}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const BudgetBreakdownTable = () => {
  const data = [
    { item: "MAB (Maximum Automotive Budget)", amount: "$600", isTotal: false },
    { item: "Insurance", amount: "−$215", isTotal: false },
    { item: "Gas", amount: "−$139", isTotal: false },
    { item: "Maintenance", amount: "−$149", isTotal: false },
    { item: "Left for Car Payment", amount: "$97", isTotal: true },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Example Budget Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Budget Item</TableHead>
              <TableHead className="text-right font-semibold">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index} className={row.isTotal ? "border-t-2 bg-secondary/30" : ""}>
                <TableCell className={row.isTotal ? "font-bold" : ""}>{row.item}</TableCell>
                <TableCell className={`text-right ${row.isTotal ? "font-bold text-primary" : "font-medium"}`}>
                  {row.amount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

