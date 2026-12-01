import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Fuel, Calculator } from "lucide-react";

export const GasBillCalculator = () => {
  const [monthlyMiles, setMonthlyMiles] = useState(1188);
  const [mpg, setMpg] = useState(30);
  const [gasPrice, setGasPrice] = useState(3.5);

  const gallonsNeeded = monthlyMiles / mpg;
  const monthlyCost = gallonsNeeded * gasPrice;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <Card className="my-6 border border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          Gas Bill Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Monthly Miles */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="monthly-miles" className="text-sm font-medium">
              Monthly Miles Driven
            </Label>
            <span className="text-sm font-semibold text-primary">
              {monthlyMiles.toLocaleString()} mi
            </span>
          </div>
          <Slider
            id="monthly-miles"
            value={[monthlyMiles]}
            onValueChange={(value) => setMonthlyMiles(value[0])}
            min={100}
            max={3000}
            step={50}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Average American: ~1,188 miles/month
          </p>
        </div>

        {/* MPG */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="mpg" className="text-sm font-medium">
              Vehicle MPG
            </Label>
            <span className="text-sm font-semibold text-primary">{mpg} MPG</span>
          </div>
          <Slider
            id="mpg"
            value={[mpg]}
            onValueChange={(value) => setMpg(value[0])}
            min={10}
            max={60}
            step={1}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Trucks: ~20 MPG | Sedans: ~30 MPG | Hybrids: ~50 MPG
          </p>
        </div>

        {/* Gas Price */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="gas-price" className="text-sm font-medium">
              Gas Price per Gallon
            </Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">$</span>
              <Input
                id="gas-price"
                type="number"
                value={gasPrice}
                onChange={(e) => setGasPrice(parseFloat(e.target.value) || 0)}
                min={1}
                max={10}
                step={0.1}
                className="w-20 h-8 text-right text-sm font-semibold"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="rounded-lg bg-primary/10 p-4 border border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fuel className="h-5 w-5 text-primary" />
              <span className="font-medium">Estimated Monthly Gas Cost</span>
            </div>
            <span className="text-xl font-bold text-primary">
              {formatCurrency(monthlyCost)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {gallonsNeeded.toFixed(1)} gallons × {formatCurrency(gasPrice)} = {formatCurrency(monthlyCost)}/month
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
