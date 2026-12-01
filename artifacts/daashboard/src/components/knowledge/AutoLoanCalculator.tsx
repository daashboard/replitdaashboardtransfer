import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calculator, DollarSign, Percent, Calendar } from "lucide-react";
import { calculateLoanPresentValue, toNonNegativeNumber } from "@/lib/finance";

export const AutoLoanCalculator = () => {
  const [maxMonthlyPayment, setMaxMonthlyPayment] = useState(400);
  const [downPayment, setDownPayment] = useState(5000);
  const [loanTermMonths, setLoanTermMonths] = useState(48);
  const [interestRate, setInterestRate] = useState(6.0);

  // The payment supports this financed principal; taxes and fees must fit inside it.
  const maxLoanAmount = calculateLoanPresentValue(maxMonthlyPayment, interestRate, loanTermMonths);

  // Total OTD price you can afford
  const maxOTDPrice = maxLoanAmount + downPayment;

  // Subtract ~10% for taxes/fees to get target sticker price
  const maxStickerPrice = maxOTDPrice / 1.10;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="my-6 border border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          Auto Loan Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Max Monthly Payment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="monthly-payment" className="text-sm font-medium">
              Max Monthly Payment
            </Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">$</span>
              <Input
                id="monthly-payment"
                type="number"
                value={maxMonthlyPayment}
                onChange={(e) => setMaxMonthlyPayment(Math.min(2000, toNonNegativeNumber(e.target.value)))}
                min={0}
                max={2000}
                step={25}
                className="w-24 h-8 text-right text-sm font-semibold"
                placeholder="0.00"
              />
            </div>
          </div>
          <Slider
            value={[maxMonthlyPayment]}
            onValueChange={(value) => setMaxMonthlyPayment(value[0])}
            min={0}
            max={2000}
            step={25}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            From Step 5: Your maximum comfortable payment
          </p>
        </div>

        {/* Down Payment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="down-payment" className="text-sm font-medium flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              Down Payment
            </Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">$</span>
              <Input
                id="down-payment"
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(Math.min(30000, toNonNegativeNumber(e.target.value)))}
                min={0}
                max={30000}
                step={500}
                className="w-24 h-8 text-right text-sm font-semibold"
                placeholder="0.00"
              />
            </div>
          </div>
          <Slider
            value={[downPayment]}
            onValueChange={(value) => setDownPayment(value[0])}
            min={0}
            max={30000}
            step={500}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Target: 20% of vehicle price minimum
          </p>
        </div>

        {/* Loan Term */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="loan-term" className="text-sm font-medium flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              Loan Term
            </Label>
            <span className="text-sm font-semibold text-primary">{loanTermMonths} months</span>
          </div>
          <Slider
            id="loan-term"
            value={[loanTermMonths]}
            onValueChange={(value) => setLoanTermMonths(value[0])}
            min={24}
            max={72}
            step={12}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Recommended: 48 months or less
          </p>
        </div>

        {/* Interest Rate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="interest-rate" className="text-sm font-medium flex items-center gap-1.5">
              <Percent className="h-4 w-4 text-muted-foreground" />
              Interest Rate (APR)
            </Label>
            <div className="flex items-center gap-1">
              <Input
                id="interest-rate"
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(Math.min(15, toNonNegativeNumber(e.target.value)))}
                min={0}
                max={15}
                step={0.1}
                className="w-20 h-8 text-right text-sm font-semibold"
              />
              <span className="text-muted-foreground">%</span>
            </div>
          </div>
          <Slider
            value={[interestRate]}
            onValueChange={(value) => setInterestRate(value[0])}
            min={0}
            max={15}
            step={0.25}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Check your pre-approval rate or credit union offers
          </p>
        </div>

        {/* Results */}
        <div className="space-y-3">
          <div className="rounded-lg bg-primary/10 p-4 border border-primary/20">
            <div className="flex items-center justify-between mb-2 gap-3">
              <span className="font-medium text-sm whitespace-nowrap">Maximum All-In Budget</span>
              <span className="text-lg sm:text-xl font-bold text-primary shrink-0">
                {formatCurrency(maxOTDPrice)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Financed principal: {formatCurrency(maxLoanAmount)} + down payment: {formatCurrency(downPayment)}. Taxes and fees must fit inside this budget.
            </p>
          </div>

          <div className="rounded-lg bg-muted/50 p-4 border border-border">
            <div className="flex items-center justify-between mb-2 gap-3">
              <span className="font-medium text-sm whitespace-nowrap">Estimated Pre-Tax Vehicle Price</span>
              <span className="text-lg sm:text-xl font-bold text-foreground shrink-0">
                {formatCurrency(maxStickerPrice)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Assumes taxes and fees are about 10% of the all-in budget. Use an OTD calculator for your actual state and dealer fees.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
