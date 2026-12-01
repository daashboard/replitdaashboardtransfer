import { useState, useRef, forwardRef, useImperativeHandle } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, FileDown, DollarSign, Percent, Tag, Gift, Minus, Receipt, Car, HelpCircle, Save, LockKeyhole } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { CalculatorHeroHeader } from "./CalculatorHeroHeader";
import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { savePendingOtdEstimate, restorePendingOtdEstimate } from "@/lib/pendingOtdEstimate";
import { calculateOtd, toNonNegativeNumber } from "@/lib/finance";
import coveredCarPlaceholder from "@/assets/covered-car-placeholder.png";
import aasLogo from "@/assets/Daashboard_FullLogo_Cropped.png";

const loadImageAsBase64 = (url: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("No canvas context");
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
};

interface LineItem {
  id: string;
  name: string;
  amount: number;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

const FieldTooltip = ({ content }: { content: string }) => (
  <TooltipProvider delayDuration={0}>
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className="inline-flex">
          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground/60 cursor-help hover:text-muted-foreground transition-colors" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs z-50">
        <p className="text-xs">{content}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

interface PublicOTDCalculatorProps {
  stateName: string;
  defaultTaxRate: number;
  docFeeCap: number | null;
  docFeeNote: string;
  stateContent?: string;
}

const NumberInput = ({ label, value, onChange, icon: Icon, tooltip, prefix = "$", id }: {
  label: string; value: number; onChange: (v: number) => void; icon: React.ElementType; tooltip?: string; prefix?: string; id: string;
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-1.5">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
      {tooltip && <FieldTooltip content={tooltip} />}
    </div>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{prefix}</span>
      <Input id={id} type="number" min="0" inputMode="decimal" value={value || ""} onChange={(e) => onChange(toNonNegativeNumber(e.target.value))} className="pl-7 h-9" placeholder="0.00" />
    </div>
  </div>
);

const LineItemSection = ({ title, icon: Icon, items, setItems, color, tooltip, namePlaceholder = "Name" }: {
  title: string; icon: React.ElementType; items: LineItem[]; setItems: React.Dispatch<React.SetStateAction<LineItem[]>>; color?: string; tooltip?: string; namePlaceholder?: string;
}) => {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  const add = () => {
    const amt = toNonNegativeNumber(amount);
    if (!name.trim() && amt === 0) return;
    setItems([...items, { id: crypto.randomUUID(), name: name.trim() || namePlaceholder.replace(/^e\.g\.\s*/i, "") || title, amount: amt }]);
    setName("");
    setAmount("");
  };

  const remove = (id: string) => setItems(items.filter((i) => i.id !== id));

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <Icon className={`h-4 w-4 ${color || "text-muted-foreground"}`} />
        <Label className="text-sm font-medium">{title}</Label>
        {tooltip && <FieldTooltip content={tooltip} />}
      </div>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <span className="text-sm flex-1 truncate">{item.name}</span>
          <span className="text-sm font-medium">{formatCurrency(item.amount)}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(item.id)}>
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      ))}
      <div className="flex gap-2">
        <Input
          placeholder={namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          className="h-8 text-sm"
        />
        <Input
          placeholder="$0.00"
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onBlur={() => { if ((parseFloat(amount) || 0) > 0) add(); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          className="h-8 text-sm w-28"
        />
        <Button variant="outline" size="sm" className="h-8" onClick={add}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      {(name || amount) && (
        <p className="text-xs text-muted-foreground italic">Press Enter or tap + to apply this entry.</p>
      )}
    </div>
  );
};

export interface PublicOTDCalculatorHandle {
  savePendingAndRedirect: () => void;
}

export const PublicOTDCalculator = forwardRef<PublicOTDCalculatorHandle, PublicOTDCalculatorProps>(({ stateName, defaultTaxRate, docFeeCap, docFeeNote, stateContent }, ref) => {
  const [msrp, setMsrp] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [docFee, setDocFee] = useState(docFeeCap ?? 0);
  const [salesTaxRate, setSalesTaxRate] = useState(defaultTaxRate);
  const [localTaxRate, setLocalTaxRate] = useState(0);
  const [titleFee, setTitleFee] = useState(0);
  const [registrationFee, setRegistrationFee] = useState(0);
  const [tradeInCredit, setTradeInCredit] = useState(0);
  const [dealerAddons, setDealerAddons] = useState<LineItem[]>([]);
  const [dealerDiscounts, setDealerDiscounts] = useState<LineItem[]>([]);
  const [rebates, setRebates] = useState<LineItem[]>([]);
  const [otherFees, setOtherFees] = useState<LineItem[]>([]);
  const [saving, setSaving] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { hasPurchased } = useHasPurchased();
  const navigate = useNavigate();

  const snapshotEstimate = () => ({
    stateName,
    msrp,
    sellingPrice,
    docFee,
    salesTaxRate,
    localTaxRate,
    titleFee,
    registrationFee,
    tradeInCredit,
    dealerAddons: dealerAddons.map(({ name, amount }) => ({ name, amount })),
    dealerDiscounts: dealerDiscounts.map(({ name, amount }) => ({ name, amount })),
    rebates: rebates.map(({ name, amount }) => ({ name, amount })),
    otherFees: otherFees.map(({ name, amount }) => ({ name, amount })),
  });

  const handleSaveEstimate = async () => {
    const est = snapshotEstimate();
    if (!user) {
      savePendingOtdEstimate(est);
      toast.success("Estimate saved — sign up and upgrade to unlock it.");
      navigate("/sign-up?redirect=%2Fupgrade");
      return;
    }
    if (!hasPurchased) {
      savePendingOtdEstimate(est);
      toast.info("Upgrade to premium to save this estimate to your account.");
      navigate("/upgrade");
      return;
    }
    setSaving(true);
    const { vehicleProfileId, error } = await restorePendingOtdEstimate(user.id, {
      ...est,
      savedAt: new Date().toISOString(),
    });
    setSaving(false);
    if (error || !vehicleProfileId) {
      toast.error("Couldn't save your estimate. Please try again.");
      return;
    }
    toast.success(`Saved to your ${stateName} vehicle profile`, {
      description: "OTD scenario and estimate are stored in your account.",
      duration: 8000,
      action: {
        label: "Open Profile",
        onClick: () => navigate(`/daashboard/vehicles/${vehicleProfileId}`),
      },
    });
  };

  useImperativeHandle(ref, () => ({
    savePendingAndRedirect: () => {
      savePendingOtdEstimate(snapshotEstimate());
      if (!user) {
        toast.success("Estimate saved — sign up and upgrade to unlock it.");
        navigate("/sign-up?redirect=%2Fupgrade");
      } else if (!hasPurchased) {
        toast.info("Upgrade to premium to save this estimate to your account.");
        navigate("/upgrade");
      } else {
        navigate("/daashboard");
      }
    },
  }));

  // Calculations
  const otd = calculateOtd({
    msrp,
    selling_price: sellingPrice,
    documentation_fee: docFee,
    trade_in_credit: tradeInCredit,
    sales_tax_rate: salesTaxRate,
    title_fee: titleFee,
    registration_fee: registrationFee,
    dealer_addons: dealerAddons,
    dealer_discounts: dealerDiscounts,
    rebates,
    other_fees: otherFees,
  }, { localTaxRate });
  const {
    dealerAddonsTotal,
    dealerDiscountsTotal,
    rebatesTotal,
    otherFeesTotal,
    effectiveSellingPrice,
    netTaxableAmount,
    combinedTaxRate,
    totalSalesTax,
    titleRegTotal,
    outTheDoorPrice,
  } = otd;
  const basePrice = msrp > 0 ? msrp : sellingPrice;

  const handleExportPDF = async () => {
    try {
      toast.info("Generating PDF...");
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const marginX = 18;
      const contentWidth = pageWidth - marginX * 2;

      // Brand palette (matches web app)
      const ink: [number, number, number] = [15, 23, 42];        // slate-900
      const sub: [number, number, number] = [100, 116, 139];     // slate-500
      const line: [number, number, number] = [226, 232, 240];    // slate-200
      const band: [number, number, number] = [248, 250, 252];    // slate-50
      const brand: [number, number, number] = [37, 99, 235];     // blue-600
      const brandTint: [number, number, number] = [239, 246, 255]; // blue-50

      const ensureSpace = (needed: number) => {
        if (y + needed > pageHeight - 22) {
          drawFooter();
          pdf.addPage();
          y = 18;
        }
      };

      const drawFooter = () => {
        pdf.setDrawColor(...line);
        pdf.setLineWidth(0.2);
        pdf.line(marginX, pageHeight - 14, pageWidth - marginX, pageHeight - 14);
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...sub);
        pdf.text("Average Auto Shopper  ·  averageautoshopper.com", marginX, pageHeight - 8);
        const pageStr = `Page ${pdf.getNumberOfPages()}`;
        pdf.text(pageStr, pageWidth - marginX, pageHeight - 8, { align: "right" });
      };

      let y = 14;

      // ---------- HEADER ----------
      const logoBase64 = await loadImageAsBase64(aasLogo);
      const logoWidth = 42;
      const logoHeight = (logoWidth * 118) / 1052;
      const headerHeight = 24;
      pdf.addImage(
        logoBase64,
        "PNG",
        marginX,
        y + (headerHeight - logoHeight) / 2,
        logoWidth,
        logoHeight,
      );

      pdf.setFontSize(13);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...ink);
      pdf.text("Average Auto Shopper", marginX + logoWidth + 5, y + 10);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...sub);
      pdf.text("averageautoshopper.com", marginX + logoWidth + 5, y + 16);

      const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      pdf.setFontSize(9);
      pdf.setTextColor(...sub);
      pdf.text(dateStr, pageWidth - marginX, y + 10, { align: "right" });
      pdf.setFontSize(8.5);
      pdf.text(`${stateName} OTD Estimate`, pageWidth - marginX, y + 16, { align: "right" });

      y += headerHeight + 4;
      pdf.setDrawColor(...line);
      pdf.setLineWidth(0.3);
      pdf.line(marginX, y, pageWidth - marginX, y);
      y += 8;

      // ---------- TITLE ----------
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...ink);
      pdf.text(`${stateName} Out-the-Door Price Estimate`, marginX, y);
      y += 6;
      pdf.setFontSize(9.5);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...sub);
      pdf.text(
        `Personalized cost breakdown based on ${stateName}'s tax and fee structure.`,
        marginX,
        y
      );
      y += 8;

      // ---------- HERO OTD CARD ----------
      const heroH = 24;
      pdf.setFillColor(...brandTint);
      pdf.setDrawColor(...brand);
      pdf.setLineWidth(0.4);
      pdf.roundedRect(marginX, y, contentWidth, heroH, 2.5, 2.5, "FD");
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...sub);
      pdf.text("OUT-THE-DOOR PRICE", marginX + 6, y + 8);
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...brand);
      pdf.text(formatCurrency(outTheDoorPrice), marginX + 6, y + 18);
      if (savingsVsMsrp > 0) {
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...sub);
        pdf.text(`Save ${formatCurrency(savingsVsMsrp)} vs MSRP`, pageWidth - marginX - 6, y + 8, { align: "right" });
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...ink);
        pdf.text(formatCurrency(effectiveSellingPrice), pageWidth - marginX - 6, y + 17, { align: "right" });
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...sub);
        pdf.text("Effective price", pageWidth - marginX - 6, y + 22, { align: "right" });
      }
      y += heroH + 8;

      // ---------- BREAKDOWN SECTION ----------
      const sectionHeader = (label: string) => {
        ensureSpace(10);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...brand);
        pdf.text(label.toUpperCase(), marginX, y);
        y += 2;
        pdf.setDrawColor(...line);
        pdf.setLineWidth(0.2);
        pdf.line(marginX, y, pageWidth - marginX, y);
        y += 5;
      };

      const addLine = (label: string, value: string, opts: { bold?: boolean; emphasize?: boolean } = {}) => {
        ensureSpace(7);
        pdf.setFontSize(opts.emphasize ? 10.5 : 9.5);
        pdf.setFont("helvetica", opts.bold || opts.emphasize ? "bold" : "normal");
        pdf.setTextColor(...(opts.emphasize ? brand : ink));
        pdf.text(label, marginX + 2, y);
        pdf.text(value, pageWidth - marginX - 2, y, { align: "right" });
        y += opts.emphasize ? 7 : 5.5;
      };

      sectionHeader("Price Build-Up");
      addLine("MSRP / Asking Price", formatCurrency(msrp || sellingPrice));
      if (dealerDiscountsTotal > 0) addLine("Dealer Discounts", `− ${formatCurrency(dealerDiscountsTotal)}`);
      if (rebatesTotal > 0) addLine("Rebates / Incentives", `− ${formatCurrency(rebatesTotal)}`);
      addLine("Effective Selling Price", formatCurrency(effectiveSellingPrice), { bold: true });
      y += 2;

      sectionHeader("Taxable Items");
      if (dealerAddonsTotal > 0) addLine("Dealer Add-Ons", formatCurrency(dealerAddonsTotal));
      addLine("Documentation Fee", formatCurrency(docFee));
      if (tradeInCredit > 0) addLine("Trade-In Credit", `− ${formatCurrency(tradeInCredit)}`);
      addLine("Net Taxable Amount", formatCurrency(netTaxableAmount), { bold: true });
      y += 2;

      sectionHeader("Taxes & Government Fees");
      addLine(`Sales Tax (${combinedTaxRate.toFixed(2)}%)`, formatCurrency(totalSalesTax));
      addLine("Title Fee", formatCurrency(titleFee));
      addLine("Registration Fee", formatCurrency(registrationFee));
      if (otherFeesTotal > 0) addLine("Other Fees", formatCurrency(otherFeesTotal));
      y += 3;

      // Total bar
      ensureSpace(14);
      pdf.setFillColor(...band);
      pdf.setDrawColor(...line);
      pdf.roundedRect(marginX, y, contentWidth, 11, 2, 2, "FD");
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...ink);
      pdf.text("OUT-THE-DOOR PRICE", marginX + 4, y + 7);
      pdf.setFontSize(13);
      pdf.setTextColor(...brand);
      pdf.text(formatCurrency(outTheDoorPrice), pageWidth - marginX - 4, y + 7.5, { align: "right" });
      y += 16;

      // ---------- STATE FACTS ----------
      sectionHeader(`${stateName} Car Buying Facts`);
      const docFeeStr = docFeeCap !== null ? `$${docFeeCap.toLocaleString()}` : "No cap";
      addLine("State Sales Tax", `${defaultTaxRate.toFixed(2)}%`);
      addLine("Doc Fee Cap", docFeeStr);
      // Doc fee note
      const noteLines = pdf.splitTextToSize(docFeeNote, contentWidth - 4);
      ensureSpace(noteLines.length * 4 + 2);
      pdf.setFontSize(8.5);
      pdf.setFont("helvetica", "italic");
      pdf.setTextColor(...sub);
      pdf.text(noteLines, marginX + 2, y);
      y += noteLines.length * 4 + 4;

      // ---------- BUYING A CAR IN STATE ----------
      if (stateContent) {
        sectionHeader(`Buying a Car in ${stateName}`);
        const bodyLines = pdf.splitTextToSize(stateContent, contentWidth - 4);
        pdf.setFontSize(9.5);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...ink);
        for (const ln of bodyLines) {
          ensureSpace(5);
          pdf.text(ln, marginX + 2, y);
          y += 4.6;
        }
        y += 4;
      }

      // ---------- DISCLAIMER ----------
      ensureSpace(16);
      pdf.setFillColor(...band);
      pdf.setDrawColor(...line);
      pdf.roundedRect(marginX, y, contentWidth, 14, 2, 2, "FD");
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "italic");
      pdf.setTextColor(...sub);
      const disclaimer =
        "Estimate only. Actual figures vary based on dealer negotiation, lender terms, county/city taxes, and current incentive eligibility. Verify all numbers against your final contract before signing.";
      const dLines = pdf.splitTextToSize(disclaimer, contentWidth - 6);
      pdf.text(dLines, marginX + 3, y + 4.5);
      y += 18;

      // Footer on the final page
      drawFooter();

      pdf.save(`${stateName.toLowerCase().replace(/\s+/g, "-")}-otd-estimate.pdf`);
      toast.success("PDF downloaded!");
    } catch {
      toast.error("Failed to generate PDF");
    }
  };




  const hasInputs = msrp > 0 || sellingPrice > 0;
  const status = outTheDoorPrice > 0 && hasInputs ? "Estimate Ready" : "Draft";
  const statusTone: "ready" | "draft" = outTheDoorPrice > 0 && hasInputs ? "ready" : "draft";
  const timestamp = `Updated just now`;
  const baseMsrp = msrp || sellingPrice;
  const effectiveTaxRate = netTaxableAmount > 0 ? (totalSalesTax / netTaxableAmount) * 100 : 0;
  const taxFeeTotal = totalSalesTax + titleRegTotal + otherFeesTotal + docFee;
  const savingsVsMsrp = baseMsrp > 0 ? baseMsrp - effectiveSellingPrice : 0;

  return (
    <div className="space-y-5">
      <CalculatorHeroHeader
        title={`${stateName} OTD Calculator`}
        status={status}
        statusTone={statusTone}
        timestamp={timestamp}
        image={coveredCarPlaceholder}
        imageAlt={`${stateName} out-the-door price calculator`}
        badges={[{ label: stateName, tone: "info" }]}
        kpis={[
          {
            label: "OTD Price",
            value: formatCurrency(outTheDoorPrice),
            sublabel: savingsVsMsrp > 0 ? `Save ${formatCurrency(savingsVsMsrp)} vs MSRP` : undefined,
            tooltip: "Total out-the-door = net taxable + sales tax + title/registration + other fees.",
          },
          {
            label: "Effective",
            value: formatCurrency(effectiveSellingPrice),
            sublabel: baseMsrp > 0 ? `MSRP ${formatCurrency(baseMsrp)}` : undefined,
            tooltip: "Effective selling price after dealer discounts and rebates.",
          },
          {
            label: "Tax & Fees",
            value: formatCurrency(taxFeeTotal),
            sublabel: effectiveTaxRate > 0 ? `${effectiveTaxRate.toFixed(2)}% effective` : undefined,
            tooltip: "Combined sales tax, title, registration, doc fee, and other fees.",
          },
        ]}
      />

      {/* Pricing Section */}
      <Card className="bg-white border border-slate-200 border-l-4 border-l-emerald-500 rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Vehicle Pricing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <NumberInput label="MSRP / Asking Price" value={msrp} onChange={setMsrp} icon={Tag} id="msrp" tooltip="Manufacturer's Suggested Retail Price or listing price" />
          {msrp === 0 && (
            <NumberInput label="Selling Price (if negotiated)" value={sellingPrice} onChange={setSellingPrice} icon={DollarSign} id="selling-price" tooltip="Use this if you've already negotiated a price" />
          )}
        </CardContent>
      </Card>

      {/* Discounts & Rebates */}
      <Card className="bg-white border border-slate-200 border-l-4 border-l-emerald-400 rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Minus className="h-5 w-5 text-green-500" />
            Discounts & Rebates
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <LineItemSection title="Dealer Discounts" icon={Tag} items={dealerDiscounts} setItems={setDealerDiscounts} color="text-primary" tooltip="Price reductions negotiated directly with the dealer, such as loyalty discounts or markdowns from MSRP" namePlaceholder="e.g. loyalty discount" />
          <LineItemSection title="Rebates / Incentives" icon={Gift} items={rebates} setItems={setRebates} color="text-primary" tooltip="Manufacturer cashback offers or special incentives that reduce the vehicle price — these are different from dealer discounts" namePlaceholder="e.g. manufacturer rebate" />

        </CardContent>
      </Card>

      {/* Fees Section */}
      <Card className="bg-white border border-slate-200 border-l-4 border-l-blue-500 rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Taxes & Fees
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Percent className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="tax-rate" className="text-sm font-medium">State Sales Tax Rate</Label>
                <FieldTooltip content="The state-level tax applied to vehicle purchases — pre-filled based on your selected state" />
              </div>
              <div className="relative">
                <Input id="tax-rate" type="number" value={salesTaxRate || ""} onChange={(e) => setSalesTaxRate(parseFloat(e.target.value) || 0)} className="h-9 pr-7" step={0.01} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Percent className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="local-tax" className="text-sm font-medium">Local Tax Rate</Label>
                <FieldTooltip content="County/city taxes that apply in addition to the state rate" />
              </div>
              <div className="relative">
                <Input id="local-tax" type="number" value={localTaxRate || ""} onChange={(e) => setLocalTaxRate(parseFloat(e.target.value) || 0)} className="h-9 pr-7" step={0.01} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
              </div>
            </div>
          </div>
          <NumberInput label="Documentation Fee" value={docFee} onChange={setDocFee} icon={Receipt} id="doc-fee" tooltip={docFeeNote} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberInput label="Title Fee" value={titleFee} onChange={setTitleFee} icon={Receipt} id="title-fee" tooltip="State fee to transfer the vehicle title into your name" />
            <NumberInput label="Registration Fee" value={registrationFee} onChange={setRegistrationFee} icon={Receipt} id="reg-fee" tooltip="Fee to register the vehicle with your state's DMV and get license plates" />
          </div>
          <LineItemSection title="Dealer Add-Ons" icon={Plus} items={dealerAddons} setItems={setDealerAddons} tooltip="Optional extras the dealer adds to the vehicle, like paint protection, window tinting, or extended warranties" namePlaceholder="e.g. paint protection" />
          <LineItemSection title="Other Fees" icon={Receipt} items={otherFees} setItems={setOtherFees} tooltip="Any additional fees not covered above, such as emissions testing, inspection fees, or electronic filing fees" namePlaceholder="e.g. inspection fee" />

        </CardContent>
      </Card>

      {/* Trade-In */}
      <Card className="bg-white border border-slate-200 border-l-4 border-l-slate-500 rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Car className="h-5 w-5 text-primary" />
            Trade-In
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NumberInput label="Trade-In Credit" value={tradeInCredit} onChange={setTradeInCredit} icon={Car} id="trade-in" tooltip="The value credited for your trade-in vehicle, which reduces the taxable amount" />
        </CardContent>
      </Card>

      {/* Summary */}
      <Card ref={summaryRef} className="bg-white border border-slate-200 border-l-4 border-l-amber-500 rounded-xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Price Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>{msrp > 0 ? "MSRP / Asking Price" : "Selling Price"}</span>
            <span className="font-medium">{formatCurrency(basePrice)}</span>
          </div>
          {dealerDiscountsTotal > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>− Dealer Discounts</span>
              <span className="font-medium">−{formatCurrency(dealerDiscountsTotal)}</span>
            </div>
          )}
          {rebatesTotal > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>− Rebates / Incentives</span>
              <span className="font-medium">−{formatCurrency(rebatesTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-medium border-t border-border pt-2">
            <span>Effective Selling Price</span>
            <span className="font-medium">{formatCurrency(effectiveSellingPrice)}</span>
          </div>
          {dealerAddonsTotal > 0 && (
            <div className="flex justify-between text-sm">
              <span>+ Dealer Add-Ons</span>
              <span className="font-medium">{formatCurrency(dealerAddonsTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span>+ Documentation Fee</span>
            <span className="font-medium">{formatCurrency(docFee)}</span>
          </div>
          {tradeInCredit > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>− Trade-In Credit</span>
              <span className="font-medium">−{formatCurrency(tradeInCredit)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-medium border-t border-border pt-2">
            <span>Net Taxable Amount</span>
            <span>{formatCurrency(netTaxableAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Sales Tax ({combinedTaxRate.toFixed(2)}%)</span>
            <span className="font-medium">{formatCurrency(totalSalesTax)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Title & Registration</span>
            <span className="font-medium">{formatCurrency(titleRegTotal)}</span>
          </div>
          {otherFeesTotal > 0 && (
            <div className="flex justify-between text-sm">
              <span>Other Fees</span>
              <span className="font-medium">{formatCurrency(otherFeesTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t border-slate-200 pt-3 mt-3">
            <span>Out-the-Door Price</span>
            <span className="text-emerald-600">{formatCurrency(outTheDoorPrice)}</span>
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSaveEstimate}
        disabled={saving}
        size="lg"
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base py-6 shadow-md hover:shadow-lg transition-all rounded-xl"
      >
        {user && hasPurchased ? (
          <Save className="h-5 w-5 mr-2" />
        ) : (
          <LockKeyhole className="h-5 w-5 mr-2" />
        )}
        {saving
          ? "Saving..."
          : user && hasPurchased
            ? "Save OTD Estimate to My Account"
            : "Upgrade to Premium to Save OTD Estimate"}
      </Button>
      {!user && (
        <p className="text-xs text-center text-muted-foreground -mt-2">
          Already have an account?{" "}
          <Link
            to="/sign-in?redirect=%2Fupgrade"
            onClick={() => savePendingOtdEstimate(snapshotEstimate())}
            className="text-emerald-700 hover:underline font-medium"
          >
            Sign in to upgrade
          </Link>
        </p>
      )}

      <Button
        onClick={handleExportPDF}
        size="lg"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base py-6 shadow-md hover:shadow-lg transition-all rounded-xl"
      >
        <FileDown className="h-5 w-5 mr-2" />
        Free: Download Full PDF Estimate
      </Button>
    </div>
  );
});

PublicOTDCalculator.displayName = "PublicOTDCalculator";
