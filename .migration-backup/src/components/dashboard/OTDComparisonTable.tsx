import { useState } from "react";
import { OTDScenario } from "@/hooks/useOTDScenarios";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BarChart3, X, Building2, ArrowLeftRight } from "lucide-react";

interface OTDComparisonTableProps {
  scenarios: OTDScenario[];
  localTaxRates: Record<string, number>;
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

const calculateOTD = (scenario: OTDScenario, localTaxRate: number = 0) => {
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
  const combinedTaxRate = (scenario.sales_tax_rate || 0) + localTaxRate;
  const totalSalesTax = netTaxableAmount * (combinedTaxRate / 100);
  const titleRegTotal = scenario.title_fee + scenario.registration_fee;
  const outTheDoorPrice = netTaxableAmount + totalSalesTax + titleRegTotal + otherFeesTotal;

  return {
    dealerAddonsTotal,
    otherFeesTotal,
    taxableSubtotal,
    netTaxableAmount,
    combinedTaxRate,
    totalSalesTax,
    titleRegTotal,
    outTheDoorPrice,
  };
};

export const OTDComparisonTable = ({ scenarios, localTaxRates }: OTDComparisonTableProps) => {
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

  const selectedScenarios = scenarios.filter(s => selectedIds.includes(s.id));
  
  // Pre-calculate all values for comparison
  const scenarioCalcs = selectedScenarios.map(s => ({
    id: s.id,
    sellingPrice: s.selling_price || 0,
    docFee: s.documentation_fee || 0,
    tradeIn: s.trade_in_credit || 0,
    ...calculateOTD(s, localTaxRates[s.id] || 0)
  }));

  // Find lowest values per line item (lower is better for costs, higher is better for trade-in)
  const getLowest = (key: keyof typeof scenarioCalcs[0]) => {
    const values = scenarioCalcs.map(c => c[key] as number).filter(v => v > 0);
    return values.length > 0 ? Math.min(...values) : 0;
  };
  
  const getHighest = (key: keyof typeof scenarioCalcs[0]) => {
    const values = scenarioCalcs.map(c => c[key] as number);
    return Math.max(...values);
  };

  const lowestSellingPrice = getLowest('sellingPrice');
  const lowestDealerAddons = getLowest('dealerAddonsTotal');
  const lowestDocFee = getLowest('docFee');
  const highestTradeIn = getHighest('tradeIn'); // Higher is better
  const lowestNetTaxable = getLowest('netTaxableAmount');
  const lowestSalesTax = getLowest('totalSalesTax');
  const lowestTitleReg = getLowest('titleRegTotal');
  const lowestOtherFees = getLowest('otherFeesTotal');
  const lowestOTD = getLowest('outTheDoorPrice');

  const isLowestValue = (value: number, lowest: number) => 
    value > 0 && value === lowest && selectedScenarios.length > 1;
  
  const isHighestValue = (value: number, highest: number) => 
    value > 0 && value === highest && selectedScenarios.length > 1;

  if (scenarios.length < 2) {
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
          Compare Scenarios
        </Button>
      ) : (
        <div className="bg-card border border-border rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Compare Scenarios</h4>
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

          {/* Scenario Selection */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Select up to 3 scenarios to compare:</p>
            <div className="flex flex-wrap gap-3">
              {scenarios.map(scenario => (
                <label 
                  key={scenario.id} 
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    checked={selectedIds.includes(scenario.id)}
                    onCheckedChange={() => toggleSelection(scenario.id)}
                    disabled={!selectedIds.includes(scenario.id) && selectedIds.length >= 3}
                  />
                  <span className="text-sm">{scenario.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          {selectedScenarios.length >= 2 && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">Item</TableHead>
                    {selectedScenarios.map(s => (
                      <TableHead key={s.id} className="text-center min-w-32">
                        <div className="flex flex-col items-center gap-1">
                          <span>{s.name}</span>
                          {s.is_counter_offer && (
                            <Badge variant="outline" className="text-xs px-1.5 py-0 h-5 flex items-center gap-1">
                              <ArrowLeftRight className="h-3 w-3" />
                              Counter
                            </Badge>
                          )}
                          {s.dealership_name && (
                            <span className="text-xs text-muted-foreground font-normal flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {s.dealership_name}
                              {s.dealership_city && s.dealership_state && (
                                <span className="text-muted-foreground/70">
                                  ({s.dealership_city}, {s.dealership_state})
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Selling Price</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.sellingPrice, lowestSellingPrice) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrency(c.sellingPrice)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Dealer Add-ons</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.dealerAddonsTotal, lowestDealerAddons) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrency(c.dealerAddonsTotal)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Doc Fee</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.docFee, lowestDocFee) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrency(c.docFee)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Trade Allowance</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isHighestValue(c.tradeIn, highestTradeIn) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {c.tradeIn > 0 ? `−${formatCurrency(c.tradeIn)}` : '—'}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow className="border-t-2">
                    <TableCell className="text-muted-foreground">Net Taxable</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right font-medium ${isLowestValue(c.netTaxableAmount, lowestNetTaxable) ? 'text-green-600' : ''}`}
                      >
                        {formatCurrency(c.netTaxableAmount)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Sales Tax</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.totalSalesTax, lowestSalesTax) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrencyPrecise(c.totalSalesTax)}
                        <span className="text-xs text-muted-foreground ml-1">
                          ({c.combinedTaxRate.toFixed(2)}%)
                        </span>
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Title & Reg</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.titleRegTotal, lowestTitleReg) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrency(c.titleRegTotal)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">Other Fees</TableCell>
                    {scenarioCalcs.map(c => (
                      <TableCell 
                        key={c.id} 
                        className={`text-right ${isLowestValue(c.otherFeesTotal, lowestOtherFees) ? 'text-green-600 font-medium' : ''}`}
                      >
                        {formatCurrency(c.otherFeesTotal)}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow className="border-t-2 bg-secondary/30">
                    <TableCell className="font-semibold">Out-the-Door (OTD)</TableCell>
                    {scenarioCalcs.map(c => {
                      const isLowest = isLowestValue(c.outTheDoorPrice, lowestOTD);
                      return (
                        <TableCell 
                          key={c.id} 
                          className={`text-right font-bold ${isLowest ? 'text-green-600' : 'text-primary'}`}
                        >
                          {formatCurrency(c.outTheDoorPrice)}
                          {isLowest && (
                            <span className="block text-xs font-normal text-green-600">Lowest</span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {/* Difference from lowest */}
                  {selectedScenarios.length > 1 && (
                    <TableRow className="bg-secondary/10">
                      <TableCell className="text-xs text-muted-foreground">vs. Lowest</TableCell>
                      {scenarioCalcs.map(c => {
                        const diff = c.outTheDoorPrice - lowestOTD;
                        return (
                          <TableCell key={c.id} className="text-right text-xs">
                            {diff === 0 ? (
                              <span className="text-green-600">—</span>
                            ) : (
                              <span className="text-destructive">+{formatCurrency(diff)}</span>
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

          {selectedScenarios.length < 2 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Select at least 2 scenarios to compare
            </p>
          )}
        </div>
      )}
    </div>
  );
};
