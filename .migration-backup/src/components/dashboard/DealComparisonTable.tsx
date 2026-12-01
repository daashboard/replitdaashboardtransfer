import { useState } from "react";
import { Deal, calculateFinancePayment, calculateFinanceTotalCost, calculateLeasePayment, calculateLeaseTotalCost } from "@/hooks/useDeals";
import { OTDScenario } from "@/hooks/useOTDScenarios";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, X } from "lucide-react";

interface DealComparisonTableProps {
  deals: Deal[];
  otdScenarios: OTDScenario[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatCurrencyPrecise = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const calculateOTD = (scenario: OTDScenario) => {
  const dealerAddonsTotal = (scenario.dealer_addons || []).reduce(
    (sum, addon) => sum + (addon.amount || 0),
    0
  );
  const otherFeesTotal = (scenario.other_fees || []).reduce(
    (sum, fee) => sum + (fee.amount || 0),
    0
  );
  
  const taxableSubtotal = scenario.selling_price + dealerAddonsTotal + scenario.documentation_fee;
  const netTaxableAmount = taxableSubtotal - scenario.trade_in_credit;
  const totalSalesTax = netTaxableAmount * ((scenario.sales_tax_rate || 0) / 100);
  const titleRegTotal = scenario.title_fee + scenario.registration_fee;
  const outTheDoorPrice = netTaxableAmount + totalSalesTax + titleRegTotal + otherFeesTotal;

  return outTheDoorPrice;
};

interface DealCalculations {
  id: string;
  name: string;
  acquisitionType: string;
  otdPrice: number;
  monthlyPayment: number | null;
  totalCost: number;
  tradeInValue: number;
  downPayment: number;
  apr: number | null;
  term: number | null;
  isCash: boolean;
}

export const DealComparisonTable = ({ deals, otdScenarios }: DealComparisonTableProps) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const selectedDeals = deals.filter(d => selectedIds.includes(d.id));
  
  // Calculate values for each deal
  const dealCalcs: DealCalculations[] = selectedDeals.map(deal => {
    const otdScenario = otdScenarios.find(s => s.id === deal.otd_scenario_id);
    const otdPrice = otdScenario ? calculateOTD(otdScenario) : 0;
    
    let monthlyPayment: number | null = 0;
    let totalCost = 0;
    let downPayment = 0;
    let apr: number | null = 0;
    let term: number | null = 0;
    let isCash = false;

    if (deal.acquisition_type === "Cash") {
      isCash = true;
      const tradeIn = deal.trade_in_value || 0;
      totalCost = otdPrice - tradeIn;
      monthlyPayment = null;
      apr = null;
      term = null;
    } else if (deal.acquisition_type === "Finance") {
      downPayment = deal.finance_down_payment || 0;
      apr = deal.finance_apr || 0;
      term = deal.finance_term_months || 60;
      const amountToFinance = otdPrice - downPayment - (deal.trade_in_value || 0);
      monthlyPayment = calculateFinancePayment(amountToFinance, apr, term);
      totalCost = calculateFinanceTotalCost(monthlyPayment, term, downPayment);
    } else {
      const capitalizedCost = deal.lease_capitalized_cost || otdPrice;
      const residualValue = deal.lease_residual_value || 0;
      const moneyFactor = deal.lease_money_factor || 0;
      term = deal.lease_term_months || 36;
      apr = moneyFactor * 2400; // Convert money factor to APR equivalent
      downPayment = deal.lease_due_at_signing || 0;
      monthlyPayment = calculateLeasePayment(capitalizedCost, residualValue, moneyFactor, term);
      totalCost = calculateLeaseTotalCost(monthlyPayment, term, downPayment);
    }

    return {
      id: deal.id,
      name: deal.name,
      acquisitionType: deal.acquisition_type,
      otdPrice,
      monthlyPayment,
      totalCost,
      tradeInValue: deal.trade_in_value || 0,
      downPayment,
      apr,
      term,
      isCash,
    };
  });

  // Find lowest/highest values for highlighting
  const getLowest = (key: keyof DealCalculations) => {
    const values = dealCalcs
      .map(c => c[key] as number | null)
      .filter((v): v is number => v !== null && v > 0);
    return values.length > 0 ? Math.min(...values) : 0;
  };
  
  const getHighest = (key: keyof DealCalculations) => {
    const values = dealCalcs
      .map(c => c[key] as number | null)
      .filter((v): v is number => v !== null);
    return values.length > 0 ? Math.max(...values) : 0;
  };

  const lowestOTD = getLowest('otdPrice');
  const lowestMonthlyPayment = getLowest('monthlyPayment');
  const lowestTotalCost = getLowest('totalCost');
  const lowestAPR = getLowest('apr');
  const lowestDownPayment = getLowest('downPayment');
  const highestTradeIn = getHighest('tradeInValue'); // Higher is better

  // Check if any deal has monthly payments (not Cash)
  const hasNonCashDeals = dealCalcs.some(d => !d.isCash);

  const isLowestValue = (value: number, lowest: number) => 
    value > 0 && value === lowest && selectedDeals.length > 1;
  
  const isHighestValue = (value: number, highest: number) => 
    value > 0 && value === highest && selectedDeals.length > 1;

  if (deals.length < 2) {
    return null;
  }

  return (
    <div className="space-y-4">
      {!showComparison ? (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setShowComparison(true)}
          className="w-full"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Compare Deals
        </Button>
      ) : (
        <div className="bg-card border border-border rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Compare Deals</h4>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6"
              onClick={() => {
                setShowComparison(false);
                setSelectedIds([]);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Deal Selection */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Select up to 3 deals to compare:</p>
            <div className="flex flex-wrap gap-3">
              {deals.map(deal => (
                <label 
                  key={deal.id} 
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    checked={selectedIds.includes(deal.id)}
                    onCheckedChange={() => toggleSelection(deal.id)}
                    disabled={!selectedIds.includes(deal.id) && selectedIds.length >= 3}
                  />
                  <span className="text-sm">{deal.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          {selectedDeals.length >= 2 && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">Item</TableHead>
                    {dealCalcs.map(d => (
                      <TableHead key={d.id} className="text-right min-w-28">
                        {d.name}
                        <span className="block text-xs text-muted-foreground font-normal">
                          {d.acquisitionType}
                        </span>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-muted-foreground">OTD Price</TableCell>
                    {dealCalcs.map(d => (
                      <TableCell 
                        key={d.id} 
                        className={`text-right ${isLowestValue(d.otdPrice, lowestOTD) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {d.otdPrice > 0 ? formatCurrency(d.otdPrice) : '—'}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Trade-In Value</TableCell>
                    {dealCalcs.map(d => (
                      <TableCell 
                        key={d.id} 
                        className={`text-right ${isHighestValue(d.tradeInValue, highestTradeIn) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {d.tradeInValue > 0 ? `−${formatCurrency(d.tradeInValue)}` : '—'}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Down Payment</TableCell>
                    {dealCalcs.map(d => (
                      <TableCell 
                        key={d.id} 
                        className={`text-right ${isLowestValue(d.downPayment, lowestDownPayment) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {d.downPayment > 0 ? formatCurrency(d.downPayment) : '—'}
                      </TableCell>
                    ))}
                  </TableRow>
                  {hasNonCashDeals && (
                    <>
                      <TableRow>
                        <TableCell className="text-muted-foreground">APR</TableCell>
                        {dealCalcs.map(d => (
                          <TableCell 
                            key={d.id} 
                            className={`text-right ${d.apr !== null && isLowestValue(d.apr, lowestAPR) ? 'text-green-600 font-medium' : ''}`}
                          >
                            {d.isCash ? 'N/A' : d.apr !== null && d.apr > 0 ? `${d.apr.toFixed(2)}%` : '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-muted-foreground">Term</TableCell>
                        {dealCalcs.map(d => (
                          <TableCell key={d.id} className="text-right">
                            {d.isCash ? 'N/A' : d.term !== null ? `${d.term} mo` : '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    </>
                  )}
                  {hasNonCashDeals && (
                    <TableRow className="border-t-2 bg-secondary/30">
                      <TableCell className="font-semibold">Est. Monthly</TableCell>
                      {dealCalcs.map(d => {
                        const isLowest = d.monthlyPayment !== null && isLowestValue(d.monthlyPayment, lowestMonthlyPayment);
                        return (
                          <TableCell 
                            key={d.id} 
                            className={`text-right font-bold ${isLowest ? 'text-green-600' : d.isCash ? 'text-muted-foreground' : 'text-primary'}`}
                          >
                            {d.isCash ? 'N/A' : d.monthlyPayment !== null && d.monthlyPayment > 0 ? formatCurrencyPrecise(d.monthlyPayment) : '—'}
                            {isLowest && (
                              <span className="block text-xs font-normal text-green-600">Lowest</span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  )}
                  <TableRow className={hasNonCashDeals ? "bg-secondary/30" : "border-t-2 bg-secondary/30"}>
                    <TableCell className="font-semibold">{dealCalcs.every(d => d.isCash) ? 'Amount Due' : 'Total Cost'}</TableCell>
                    {dealCalcs.map(d => {
                      const isLowest = isLowestValue(d.totalCost, lowestTotalCost);
                      return (
                        <TableCell 
                          key={d.id} 
                          className={`text-right font-bold ${isLowest ? 'text-green-600' : 'text-primary'}`}
                        >
                          {d.totalCost > 0 ? formatCurrency(d.totalCost) : '—'}
                          {isLowest && (
                            <span className="block text-xs font-normal text-green-600">Lowest</span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {/* Difference from lowest monthly - only show if there are non-cash deals */}
                  {hasNonCashDeals && selectedDeals.length > 1 && lowestMonthlyPayment > 0 && (
                    <TableRow className="bg-secondary/10">
                      <TableCell className="text-xs text-muted-foreground">vs. Lowest Monthly</TableCell>
                      {dealCalcs.map(d => {
                        if (d.isCash || d.monthlyPayment === null) {
                          return (
                            <TableCell key={d.id} className="text-right text-xs text-muted-foreground">
                              N/A
                            </TableCell>
                          );
                        }
                        const diff = d.monthlyPayment - lowestMonthlyPayment;
                        return (
                          <TableCell key={d.id} className="text-right text-xs">
                            {diff === 0 ? (
                              <span className="text-green-600">—</span>
                            ) : d.monthlyPayment > 0 ? (
                              <span className="text-destructive">+{formatCurrencyPrecise(diff)}/mo</span>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {selectedDeals.length < 2 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Select at least 2 deals to compare
            </p>
          )}
        </div>
      )}
    </div>
  );
};
