import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Calculator, X, Pencil, Check, Copy, HelpCircle, MapPin, Building2, ArrowLeftRight, DollarSign, Receipt, Car, Percent, Tag, Gift, Minus, FileDown, Save, CheckCircle, RotateCcw, Archive } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useOTDScenarios, OTDScenario, DealerAddon, OtherFee, DealerDiscount, Rebate } from "@/hooks/useOTDScenarios";
import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import { OTDComparisonTable } from "./OTDComparisonTable";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { stateTaxData, StateTaxInfo } from "@/data/stateTaxData";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { CalculatorHeroHeader } from "@/components/calculators/CalculatorHeroHeader";
import { useVehicleHeroImage } from "@/hooks/useVehicleHeroImage";
import aasLogo from "@/assets/AAS_IconOnly_Transparent_BG.png.asset.json";
import { useSiteColors } from "@/hooks/useSiteColors";
import { hexToRgb } from "@/lib/colorTokens";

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
interface OTDCalculatorProps {
  vehicleProfileId: string;
}
interface UniqueDealership {
  name: string;
  city: string | null;
  state: string | null;
  key: string;
}
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};
const formatCurrencyPrecise = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};
const calculateOTD = (scenario: OTDScenario, localTaxRate: number = 0) => {
  const dealerAddonsTotal = (scenario.dealer_addons || []).reduce((sum, addon) => sum + (addon.amount || 0), 0);
  const otherFeesTotal = (scenario.other_fees || []).reduce((sum, fee) => sum + (fee.amount || 0), 0);
  const dealerDiscountsTotal = (scenario.dealer_discounts || []).reduce((sum, discount) => sum + (discount.amount || 0), 0);
  const rebatesTotal = (scenario.rebates || []).reduce((sum, rebate) => sum + (rebate.amount || 0), 0);

  // Calculate selling price from MSRP if MSRP is set
  const msrp = scenario.msrp || 0;
  const calculatedSellingPrice = msrp > 0 ? msrp - dealerDiscountsTotal - rebatesTotal : scenario.selling_price;

  // Use calculated or manual selling price
  const effectiveSellingPrice = msrp > 0 ? calculatedSellingPrice : scenario.selling_price;
  const taxableSubtotal = effectiveSellingPrice + dealerAddonsTotal + scenario.documentation_fee;
  const netTaxableAmount = taxableSubtotal - scenario.trade_in_credit;
  const combinedTaxRate = (scenario.sales_tax_rate || 0) + localTaxRate;
  const totalSalesTax = netTaxableAmount * (combinedTaxRate / 100);
  const titleRegTotal = scenario.title_fee + scenario.registration_fee;
  const outTheDoorPrice = netTaxableAmount + totalSalesTax + titleRegTotal + otherFeesTotal;
  return {
    dealerAddonsTotal,
    otherFeesTotal,
    dealerDiscountsTotal,
    rebatesTotal,
    effectiveSellingPrice,
    taxableSubtotal,
    netTaxableAmount,
    combinedTaxRate,
    totalSalesTax,
    titleRegTotal,
    outTheDoorPrice
  };
};
// Currency input that formats to 2 decimals on blur while keeping typing smooth
const FocusDecimalInput = ({
  value,
  onChange,
  className,
  placeholder = "0.00"
}: {
  value: number;
  onChange: (val: number) => void;
  className?: string;
  placeholder?: string;
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");
  const formatted = value ? value.toFixed(2) : "";
  return (
    <Input
      type="text"
      inputMode="decimal"
      className={className}
      value={focused ? draft : formatted}
      placeholder={placeholder}
      onFocus={() => {
        setFocused(true);
        setDraft(value ? String(value) : "");
      }}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^0-9.]/g, "");
        setDraft(raw);
        onChange(raw === "" ? 0 : parseFloat(raw) || 0);
      }}
      onBlur={() => setFocused(false)}
    />
  );
};

// Tooltip helper component

const FieldTooltip = ({
  content
}: {
  content: string;
}) => <TooltipProvider delayDuration={0}>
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
  </TooltipProvider>;

// New Dealership Form component
interface NewDealershipData {
  name: string;
  city: string;
  state: string;
  address: string;
  salesperson_name: string;
  salesperson_phone: string;
  salesperson_email: string;
}
const NewDealershipForm = ({
  scenarioId,
  onSave,
  onCancel
}: {
  scenarioId: string;
  onSave: (scenarioId: string, data: NewDealershipData) => void;
  onCancel: () => void;
}) => {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [address, setAddress] = useState("");
  const [salespersonName, setSalespersonName] = useState("");
  const [salespersonPhone, setSalespersonPhone] = useState("");
  const [salespersonEmail, setSalespersonEmail] = useState("");
  const handleSave = () => {
    onSave(scenarioId, {
      name,
      city,
      state,
      address,
      salesperson_name: salespersonName,
      salesperson_phone: salespersonPhone,
      salesperson_email: salespersonEmail
    });
  };
  return <div className="space-y-3 bg-background p-3 rounded-lg border border-border">
      <div>
        <Label className="text-xs">Dealership Name *</Label>
        <Input value={name} onChange={e => setName(e.target.value)} placeholder="ABC Motors" className="h-8 mt-1" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <Label className="text-xs">City</Label>
          <Input value={city} onChange={e => setCity(e.target.value)} placeholder="Los Angeles" className="h-8 mt-1" />
        </div>
        <div>
          <Label className="text-xs">State</Label>
          <Input value={state} onChange={e => setState(e.target.value)} placeholder="CA" className="h-8 mt-1" maxLength={2} />
        </div>
      </div>
      <div>
        <Label className="text-xs">Address</Label>
        <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="123 Main Street" className="h-8 mt-1" />
      </div>
      <div className="border-t border-border/50 pt-3 mt-3">
        <Label className="text-xs text-muted-foreground mb-2 block">Salesperson (Optional)</Label>
        <div className="space-y-2">
          <div>
            <Label className="text-xs">Name</Label>
            <Input value={salespersonName} onChange={e => setSalespersonName(e.target.value)} placeholder="John Smith" className="h-8 mt-1" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Phone</Label>
              <Input value={salespersonPhone} onChange={e => setSalespersonPhone(e.target.value)} placeholder="(555) 123-4567" className="h-8 mt-1" />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input type="email" value={salespersonEmail} onChange={e => setSalespersonEmail(e.target.value)} placeholder="john@dealer.com" className="h-8 mt-1" />
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>;
};
export const OTDCalculator = ({
  vehicleProfileId
}: OTDCalculatorProps) => {
  const { palette } = useSiteColors();
  const {
    scenarios,
    loading,
    createScenario,
    duplicateScenario,
    updateScenario,
    deleteScenario,
    addDealerAddon,
    updateDealerAddon,
    deleteDealerAddon,
    addOtherFee,
    updateOtherFee,
    deleteOtherFee,
    addDealerDiscount,
    updateDealerDiscount,
    deleteDealerDiscount,
    addRebate,
    updateRebate,
    deleteRebate,
    isNameTaken,
    restoreScenario,
    purgeScenario,
    fetchDeletedScenarios
  } = useOTDScenarios(vehicleProfileId);

  const {
    profiles
  } = useVehicleProfiles();
  const heroImage = useVehicleHeroImage(vehicleProfileId);
  const [activeTab, setActiveTab] = useState<string>("");
  const [newAddonName, setNewAddonName] = useState("");
  const [newAddonAmount, setNewAddonAmount] = useState("");
  const [newFeeName, setNewFeeName] = useState("");
  const [newFeeAmount, setNewFeeAmount] = useState("");
  const [newDiscountName, setNewDiscountName] = useState("");
  const [newDiscountAmount, setNewDiscountAmount] = useState("");
  const [newRebateName, setNewRebateName] = useState("");
  const [newRebateAmount, setNewRebateAmount] = useState("");
  const [editingScenarioId, setEditingScenarioId] = useState<string | null>(null);
  const [editingScenarioName, setEditingScenarioName] = useState("");
  const [showRenameReminder, setShowRenameReminder] = useState<string | null>(null);
  const [localTaxRates, setLocalTaxRates] = useState<Record<string, number>>({});
  const [showNewDealershipForm, setShowNewDealershipForm] = useState<Record<string, boolean>>({});
  const [selectedStates, setSelectedStates] = useState<Record<string, string>>({});
  const [pendingScenarios, setPendingScenarios] = useState<Record<string, Partial<OTDScenario>>>({});
  const [savingScenarioId, setSavingScenarioId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [trashOpen, setTrashOpen] = useState(false);
  const [trashItems, setTrashItems] = useState<OTDScenario[]>([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [pendingPurgeId, setPendingPurgeId] = useState<string | null>(null);

  const openTrash = async () => {
    setTrashOpen(true);
    setTrashLoading(true);
    const items = await fetchDeletedScenarios();
    setTrashItems(items);
    setTrashLoading(false);
  };
  const refreshTrash = async () => {
    const items = await fetchDeletedScenarios();
    setTrashItems(items);
  };


  // Get unique dealerships from all vehicle profiles
  const uniqueDealerships = useMemo<UniqueDealership[]>(() => {
    return profiles.filter(p => p.dealership_name).reduce((acc, current) => {
      const key = `${current.dealership_name}-${current.dealership_city || ''}-${current.dealership_state || ''}`;
      const isDuplicate = acc.find(d => d.key === key);
      if (!isDuplicate) {
        acc.push({
          name: current.dealership_name!,
          city: current.dealership_city,
          state: current.dealership_state,
          key
        });
      }
      return acc;
    }, [] as UniqueDealership[]);
  }, [profiles]);
  const getLocalTaxRate = (scenarioId: string) => localTaxRates[scenarioId] || 0;
  const handleLocalTaxChange = (scenarioId: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setLocalTaxRates(prev => ({
      ...prev,
      [scenarioId]: numValue
    }));
  };
  const handleStateSelect = async (scenarioId: string, abbr: string) => {
    // Handle clearing state selection
    if (abbr === '__clear__') {
      setSelectedStates(prev => {
        const newState = {
          ...prev
        };
        delete newState[scenarioId];
        return newState;
      });
      await updateScenario(scenarioId, {
        sales_tax_rate: 0,
        documentation_fee: 0,
        dealership_state: null
      });
      toast.success('State selection cleared. Tax rate and doc fee reset to 0.');
      return;
    }
    const stateInfo = stateTaxData.find(s => s.abbreviation === abbr);
    if (stateInfo) {
      setSelectedStates(prev => ({
        ...prev,
        [scenarioId]: abbr
      }));
      // Update both sales tax rate and doc fee (if capped, set to cap; otherwise leave current)
      const updates: Partial<OTDScenario> = {
        sales_tax_rate: stateInfo.salesTaxRate,
        dealership_state: abbr
      };
      // If doc fee is capped and current doc fee exceeds cap or is 0, set to cap
      if (stateInfo.docFeeCap !== null) {
        const scenario = scenarios.find(s => s.id === scenarioId);
        const currentDocFee = scenario?.documentation_fee || 0;
        if (currentDocFee === 0 || currentDocFee > stateInfo.docFeeCap) {
          updates.documentation_fee = stateInfo.docFeeCap;
        }
      }
      await updateScenario(scenarioId, updates);
      toast.success(`State set to ${stateInfo.name}: Tax ${stateInfo.salesTaxRate.toFixed(2)}%${stateInfo.docFeeCap !== null ? `, Doc fee cap ${formatCurrency(stateInfo.docFeeCap)}` : ''}`);
    }
  };
  const getSelectedState = (scenarioId: string): StateTaxInfo | undefined => {
    const abbr = selectedStates[scenarioId];
    if (abbr) {
      return stateTaxData.find(s => s.abbreviation === abbr);
    }
    // Fall back to matching by tax rate if no explicit selection
    const scenario = scenarios.find(s => s.id === scenarioId);
    if (scenario?.dealership_state) {
      return stateTaxData.find(s => s.abbreviation === scenario.dealership_state);
    }
    return undefined;
  };
  const handleCreateScenario = async () => {
    const baseName = `Scenario ${scenarios.length + 1}`;
    let name = baseName;
    let counter = scenarios.length + 1;
    while (isNameTaken(name)) {
      counter++;
      name = `Scenario ${counter}`;
    }
    const {
      data,
      error
    } = await createScenario(name);
    if (error) {
      if (error.message !== "Duplicate name") {
        toast.error("Failed to create scenario");
      }
    } else if (data) {
      setActiveTab(data.id);
      toast.success("Scenario created");
    }
  };
  const handleDuplicateScenario = async (sourceId: string) => {
    const {
      data,
      error
    } = await duplicateScenario(sourceId);
    if (error) {
      if (error.message !== "Duplicate name" && error.message !== "Max scenarios reached") {
        toast.error("Failed to duplicate scenario");
      }
    } else if (data) {
      setActiveTab(data.id);
      setShowRenameReminder(data.id);
      toast.success("Scenario duplicated! Remember to rename it.");
      setEditingScenarioId(data.id);
      setEditingScenarioName(data.name);
    }
  };
  const handleExportPDF = async (scenario: OTDScenario) => {
    const localTaxRate = getLocalTaxRate(scenario.id);
    const calcs = calculateOTD(scenario, localTaxRate);
    const selectedState = getSelectedState(scenario.id);
    const currentVehicle = profiles.find(p => p.id === vehicleProfileId);
    try {
      toast.info("Generating PDF...");
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const marginX = 18;
      const contentWidth = pageWidth - marginX * 2;

      // Brand palette (matches web app)
      const ink: [number, number, number] = [15, 23, 42];
      const sub: [number, number, number] = [100, 116, 139];
      const line: [number, number, number] = [226, 232, 240];
      const band: [number, number, number] = [248, 250, 252];
      const brand: [number, number, number] = [37, 99, 235];
      const brandTint: [number, number, number] = [239, 246, 255];
      const green: [number, number, number] = [5, 150, 105];

      // Category palette — pulled from live admin-editable tokens (src/lib/colorTokens.ts)
      const tok = (key: string, fallback: [number, number, number]): [number, number, number] => {
        const rgb = hexToRgb(palette[key] || "");
        return rgb ? [rgb.r, rgb.g, rgb.b] : fallback;
      };
      const catSelling  = tok("cat-selling",  [5, 150, 105]);
      const catDiscount = tok("cat-discount", [34, 197, 94]);
      const catRebate   = tok("cat-rebate",   [132, 204, 22]);
      const catTrade    = tok("cat-trade",    [20, 184, 166]);
      const catDoc      = tok("cat-doc",      [245, 158, 11]);
      const catAddon    = tok("cat-addon",    [249, 115, 22]);
      const catTax      = tok("cat-tax",      [37, 99, 235]);
      const catTitle    = tok("cat-title",    [99, 102, 241]);
      const catReg      = tok("cat-reg",      [14, 165, 233]);
      const catOther    = tok("cat-other",    [6, 182, 212]);
      const catTotal    = tok("cat-total",    [124, 58, 237]);
      const tabMyInfo   = tok("tab-myinfo",   [100, 116, 139]);
      const tabVehicle  = tok("tab-vehicle",  [16, 185, 129]);
      const tabDealer   = tok("tab-dealership", [99, 102, 241]);


      let y = 14;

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

      const ensureSpace = (needed: number) => {
        if (y + needed > pageHeight - 22) {
          drawFooter();
          pdf.addPage();
          y = 18;
        }
      };

      // ---------- HEADER ----------
      const logoBase64 = await loadImageAsBase64(aasLogo.url);
      const logoSize = 24;
      pdf.addImage(logoBase64, "PNG", marginX, y, logoSize, logoSize);

      pdf.setFontSize(13);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...ink);
      pdf.text("Average Auto Shopper", marginX + logoSize + 5, y + 10);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...sub);
      pdf.text("averageautoshopper.com", marginX + logoSize + 5, y + 16);

      const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      pdf.setFontSize(9);
      pdf.setTextColor(...sub);
      pdf.text(dateStr, pageWidth - marginX, y + 10, { align: "right" });
      pdf.setFontSize(8.5);
      pdf.text("OTD Price Breakdown", pageWidth - marginX, y + 16, { align: "right" });

      y += logoSize + 4;
      pdf.setDrawColor(...line);
      pdf.setLineWidth(0.3);
      pdf.line(marginX, y, pageWidth - marginX, y);
      y += 8;

      // ---------- TITLE ----------
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...ink);
      pdf.text("Out-the-Door Price Breakdown", marginX, y);
      y += 6;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...sub);
      pdf.text(scenario.name, marginX, y);
      if (scenario.is_counter_offer) {
        pdf.setTextColor(180, 83, 9);
        pdf.setFont("helvetica", "bold");
        pdf.text("COUNTER OFFER", pageWidth - marginX, y, { align: "right" });
      }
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
      pdf.text(formatCurrency(calcs.outTheDoorPrice), marginX + 6, y + 18);

      if ((scenario.msrp || 0) > 0 && (calcs.dealerDiscountsTotal + calcs.rebatesTotal) > 0) {
        const savings = calcs.dealerDiscountsTotal + calcs.rebatesTotal;
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...sub);
        pdf.text(`Save ${formatCurrency(savings)} vs MSRP`, pageWidth - marginX - 6, y + 8, { align: "right" });
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...ink);
        pdf.text(formatCurrency(calcs.effectiveSellingPrice), pageWidth - marginX - 6, y + 17, { align: "right" });
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...sub);
        pdf.text("Effective price", pageWidth - marginX - 6, y + 22, { align: "right" });
      }
      y += heroH + 8;

      // ---------- HELPERS ----------
      const sectionHeader = (label: string, color: [number, number, number] = brand) => {
        ensureSpace(10);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...color);
        pdf.text(label.toUpperCase(), marginX, y);
        y += 2;
        pdf.setDrawColor(...color);
        pdf.setLineWidth(0.4);
        pdf.line(marginX, y, pageWidth - marginX, y);
        y += 5;
      };

      const addLine = (
        label: string,
        value: string,
        opts: { bold?: boolean; emphasize?: boolean; muted?: boolean; indent?: number; negative?: boolean; color?: [number, number, number] } = {}
      ) => {
        ensureSpace(7);
        pdf.setFontSize(opts.emphasize ? 10.5 : 9.5);
        pdf.setFont("helvetica", opts.bold || opts.emphasize ? "bold" : "normal");
        const color = opts.color
          ? opts.color
          : opts.emphasize ? brand : opts.muted ? sub : opts.negative ? green : ink;
        pdf.setTextColor(...color);
        pdf.text(label, marginX + 2 + (opts.indent || 0), y);
        pdf.setTextColor(...(opts.color || (opts.emphasize ? brand : opts.muted ? sub : opts.negative ? green : ink)));
        pdf.text(value, pageWidth - marginX - 2, y, { align: "right" });
        y += opts.emphasize ? 7 : 5.5;
      };

      const addNote = (text: string) => {
        const noteLines = pdf.splitTextToSize(text, contentWidth - 4);
        ensureSpace(noteLines.length * 4 + 2);
        pdf.setFontSize(8.5);
        pdf.setFont("helvetica", "italic");
        pdf.setTextColor(...sub);
        pdf.text(noteLines, marginX + 2, y);
        y += noteLines.length * 4 + 3;
      };

      // ---------- VEHICLE ----------
      if (currentVehicle) {
        const vParts: string[] = [];
        if (currentVehicle.model_year) vParts.push(String(currentVehicle.model_year));
        if (currentVehicle.make) vParts.push(currentVehicle.make);
        if (currentVehicle.model) vParts.push(currentVehicle.model);
        if (currentVehicle.trim) vParts.push(currentVehicle.trim);
        if (vParts.length || currentVehicle.condition || currentVehicle.stock_number || currentVehicle.vin) {
          sectionHeader("Vehicle", tabMyInfo);
          if (vParts.length) addLine("Vehicle", vParts.join(" "));
          if (currentVehicle.condition) addLine("Condition", currentVehicle.condition === "new" ? "New" : "Pre-Owned");
          if (currentVehicle.stock_number) addLine("Stock #", currentVehicle.stock_number);
          if (currentVehicle.vin) addLine("VIN", currentVehicle.vin);
          y += 2;
        }
      }

      // ---------- DEALERSHIP ----------
      if (scenario.dealership_name) {
        sectionHeader("Dealership", tabDealer);
        addLine("Name", scenario.dealership_name);
        const loc = [scenario.dealership_city, scenario.dealership_state].filter(Boolean).join(", ");
        if (loc) addLine("Location", loc);
        y += 2;
      }

      // ---------- STATE INFO ----------
      if (selectedState) {
        sectionHeader(`${selectedState.name} Car Buying Facts`, tabMyInfo);
        addLine("State Sales Tax", `${selectedState.salesTaxRate.toFixed(2)}%`);
        addLine("Doc Fee Cap", selectedState.docFeeCap !== null ? formatCurrency(selectedState.docFeeCap) : "No cap");
        addNote(selectedState.docFeeNote);
        y += 1;
      }

      // ---------- PRICE BUILD-UP ----------
      sectionHeader("Price Build-Up", catSelling);
      if ((scenario.msrp || 0) > 0) {
        addLine("MSRP", formatCurrency(scenario.msrp || 0), { color: catSelling, bold: true });
        (scenario.dealer_discounts || []).forEach(d => {
          if ((d.amount || 0) > 0) addLine(`Discount: ${d.name}`, `− ${formatCurrency(d.amount)}`, { indent: 3, color: catDiscount });
        });
        if (calcs.dealerDiscountsTotal > 0) addLine("Dealer Discounts Total", `− ${formatCurrency(calcs.dealerDiscountsTotal)}`, { bold: true, color: catDiscount });
        (scenario.rebates || []).forEach(r => {
          if ((r.amount || 0) > 0) addLine(`Rebate: ${r.name}`, `− ${formatCurrency(r.amount)}`, { indent: 3, color: catRebate });
        });
        if (calcs.rebatesTotal > 0) addLine("Rebates Total", `− ${formatCurrency(calcs.rebatesTotal)}`, { bold: true, color: catRebate });
        addLine("Effective Selling Price", formatCurrency(calcs.effectiveSellingPrice), { bold: true, color: catSelling });
      } else {
        addLine("Selling Price", formatCurrency(scenario.selling_price || 0), { bold: true, color: catSelling });
      }
      y += 2;

      // ---------- TAXABLE ITEMS ----------
      sectionHeader("Taxable Items", catAddon);
      (scenario.dealer_addons || []).forEach(a => {
        if ((a.amount || 0) > 0) addLine(`Add-On: ${a.name}`, formatCurrency(a.amount), { indent: 3, color: catAddon });
      });
      if (calcs.dealerAddonsTotal > 0) addLine("Dealer Add-Ons Total", formatCurrency(calcs.dealerAddonsTotal), { bold: true, color: catAddon });
      addLine("Documentation Fee", formatCurrency(scenario.documentation_fee || 0), { color: catDoc });
      if ((scenario.trade_in_credit || 0) > 0) addLine("Trade-In Credit", `− ${formatCurrency(scenario.trade_in_credit)}`, { color: catTrade });
      addLine("Net Taxable Amount", formatCurrency(calcs.netTaxableAmount), { bold: true });
      y += 2;

      // ---------- TAXES & FEES ----------
      sectionHeader("Taxes & Government Fees", catTax);
      const stateTaxAmt = calcs.netTaxableAmount * ((scenario.sales_tax_rate || 0) / 100);
      const localTaxAmt = calcs.netTaxableAmount * (localTaxRate / 100);
      if ((scenario.sales_tax_rate || 0) > 0) addLine(`State Sales Tax (${(scenario.sales_tax_rate || 0).toFixed(2)}%)`, formatCurrency(stateTaxAmt), { color: catTax });
      if (localTaxRate > 0) addLine(`Local Tax (${localTaxRate.toFixed(2)}%)`, formatCurrency(localTaxAmt), { color: catTax });
      addLine(`Total Sales Tax (${calcs.combinedTaxRate.toFixed(2)}%)`, formatCurrency(calcs.totalSalesTax), { bold: true, color: catTax });
      addLine("Title Fee", formatCurrency(scenario.title_fee || 0), { color: catTitle });
      addLine("Registration Fee", formatCurrency(scenario.registration_fee || 0), { color: catReg });
      (scenario.other_fees || []).forEach(f => {
        if ((f.amount || 0) > 0) addLine(`Other: ${f.name}`, formatCurrency(f.amount), { indent: 3, color: catOther });
      });
      if (calcs.otherFeesTotal > 0) addLine("Other Fees Total", formatCurrency(calcs.otherFeesTotal), { bold: true, color: catOther });
      y += 3;

      // ---------- TOTAL BAR ----------
      ensureSpace(14);
      pdf.setFillColor(...brandTint);
      pdf.setDrawColor(...brand);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(marginX, y, contentWidth, 11, 2, 2, "FD");
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...brand);
      pdf.text("OUT-THE-DOOR PRICE", marginX + 4, y + 7);
      pdf.setFontSize(13);
      pdf.setTextColor(...brand);
      pdf.text(formatCurrency(calcs.outTheDoorPrice), pageWidth - marginX - 4, y + 7.5, { align: "right" });
      y += 16;

      // ---------- SAVINGS CALLOUT ----------
      if ((scenario.msrp || 0) > 0 && (calcs.dealerDiscountsTotal + calcs.rebatesTotal) > 0) {
        const totalSavings = calcs.dealerDiscountsTotal + calcs.rebatesTotal;
        const savingsPct = (totalSavings / scenario.msrp! * 100).toFixed(2);
        ensureSpace(10);
        pdf.setFontSize(9.5);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...green);
        pdf.text(`Total Savings from MSRP: ${formatCurrency(totalSavings)} (${savingsPct}% off)`, pageWidth / 2, y + 2, { align: "center" });
        y += 8;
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

      drawFooter();

      const fileName = `OTD-${scenario.name.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success("PDF downloaded!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export PDF");
    }
  };
  const handleDeleteScenario = (id: string) => {
    setPendingDeleteId(id);
  };
  const confirmDeleteScenario = async () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    const { error } = await deleteScenario(id);
    if (error) {
      toast.error("Failed to delete scenario");
    } else {
      if (activeTab === id) {
        setActiveTab(scenarios.find(s => s.id !== id)?.id || "");
      }
      toast.success("Scenario moved to Trash — recoverable for 30 days");
    }
  };
  const handleRestoreScenario = async (id: string) => {
    const { error } = await restoreScenario(id);
    if (error) {
      toast.error("Failed to restore scenario");
    } else {
      toast.success("Scenario restored");
      await refreshTrash();
    }
  };
  const confirmPurgeScenario = async () => {
    if (!pendingPurgeId) return;
    const id = pendingPurgeId;
    setPendingPurgeId(null);
    const { error } = await purgeScenario(id);
    if (error) {
      toast.error("Failed to permanently delete scenario");
    } else {
      toast.success("Scenario permanently deleted");
      await refreshTrash();
    }
  };

  const handleStartRename = (scenario: OTDScenario) => {
    setEditingScenarioId(scenario.id);
    setEditingScenarioName(scenario.name);
  };
  const handleSaveRename = async () => {
    if (!editingScenarioId || !editingScenarioName.trim()) return;
    if (isNameTaken(editingScenarioName.trim(), editingScenarioId)) {
      toast.error("A scenario with this name already exists");
      return;
    }
    const {
      error
    } = await updateScenario(editingScenarioId, {
      name: editingScenarioName.trim()
    });
    if (error) {
      if (error.message !== "Duplicate name") {
        toast.error("Failed to rename scenario");
      }
    } else {
      toast.success("Scenario renamed");
      setShowRenameReminder(null);
    }
    setEditingScenarioId(null);
    setEditingScenarioName("");
  };
  const handleCancelRename = () => {
    setEditingScenarioId(null);
    setEditingScenarioName("");
  };
  const handleFieldChange = (scenarioId: string, field: keyof OTDScenario, value: string | boolean) => {
    const parsed = typeof value === 'boolean' ? value : (parseFloat(value) || 0);
    setPendingScenarios(prev => ({
      ...prev,
      [scenarioId]: { ...(prev[scenarioId] || {}), [field]: parsed as any, status: "draft" },
    }));
  };
  const hasPendingChanges = (scenarioId: string) =>
    !!pendingScenarios[scenarioId] && Object.keys(pendingScenarios[scenarioId]).length > 0;
  const handleSaveScenario = async (scenarioId: string) => {
    const pending = pendingScenarios[scenarioId];
    if (!pending || Object.keys(pending).length === 0) return;
    setSavingScenarioId(scenarioId);
    const { error } = await updateScenario(scenarioId, { ...pending, status: "saved" });
    setSavingScenarioId(null);
    if (error) {
      toast.error("Failed to save changes");
      return;
    }
    setPendingScenarios(prev => {
      const next = { ...prev };
      delete next[scenarioId];
      return next;
    });
    toast.success("Changes saved");
  };
  const handleMarkSaved = async (scenarioId: string) => {
    setSavingScenarioId(scenarioId);
    const { error } = await updateScenario(scenarioId, { status: "saved" });
    setSavingScenarioId(null);
    if (error) {
      toast.error("Failed to save scenario");
    } else {
      toast.success("Scenario saved");
    }
  };
  const handleDiscardScenario = (scenarioId: string) => {
    setPendingScenarios(prev => {
      const next = { ...prev };
      delete next[scenarioId];
      return next;
    });
  };
  const handleDealershipSelect = async (scenarioId: string, dealershipKey: string) => {
    if (dealershipKey === "new") {
      setShowNewDealershipForm(prev => ({
        ...prev,
        [scenarioId]: true
      }));
      return;
    }
    if (dealershipKey === "clear") {
      await updateScenario(scenarioId, {
        dealership_name: null,
        dealership_city: null,
        dealership_state: null
      });
      return;
    }
    const dealership = uniqueDealerships.find(d => d.key === dealershipKey);
    if (dealership) {
      await updateScenario(scenarioId, {
        dealership_name: dealership.name,
        dealership_city: dealership.city,
        dealership_state: dealership.state
      });
      setShowNewDealershipForm(prev => ({
        ...prev,
        [scenarioId]: false
      }));
    }
  };
  const handleNewDealershipSave = async (scenarioId: string, data: {
    name: string;
    city: string;
    state: string;
    address: string;
    salesperson_name: string;
    salesperson_phone: string;
    salesperson_email: string;
  }) => {
    if (!data.name.trim()) {
      toast.error("Please enter a dealership name");
      return;
    }
    await updateScenario(scenarioId, {
      dealership_name: data.name.trim(),
      dealership_city: data.city.trim() || null,
      dealership_state: data.state.trim() || null
    });
    setShowNewDealershipForm(prev => ({
      ...prev,
      [scenarioId]: false
    }));
    toast.success("Dealership info saved");
  };
  const handleAddAddon = async (scenarioId: string) => {
    if (!newAddonName.trim()) {
      toast.error("Please enter an add-on name");
      return;
    }
    const amount = parseFloat(newAddonAmount) || 0;
    const {
      error
    } = await addDealerAddon(scenarioId, newAddonName.trim(), amount);
    if (error) {
      toast.error("Failed to add addon");
    } else {
      setNewAddonName("");
      setNewAddonAmount("");
    }
  };
  const handleUpdateAddon = async (addonId: string, field: "name" | "amount", value: string) => {
    const updates = field === "amount" ? {
      amount: parseFloat(value) || 0
    } : {
      name: value
    };
    await updateDealerAddon(addonId, updates);
  };
  const handleDeleteAddon = async (addonId: string) => {
    await deleteDealerAddon(addonId);
  };
  const handleAddFee = async (scenarioId: string) => {
    if (!newFeeName.trim()) {
      toast.error("Please enter a fee name");
      return;
    }
    const amount = parseFloat(newFeeAmount) || 0;
    const {
      error
    } = await addOtherFee(scenarioId, newFeeName.trim(), amount);
    if (error) {
      toast.error("Failed to add fee");
    } else {
      setNewFeeName("");
      setNewFeeAmount("");
    }
  };
  const handleUpdateFee = async (feeId: string, field: "name" | "amount", value: string) => {
    const updates = field === "amount" ? {
      amount: parseFloat(value) || 0
    } : {
      name: value
    };
    await updateOtherFee(feeId, updates);
  };
  const handleDeleteFee = async (feeId: string) => {
    await deleteOtherFee(feeId);
  };

  // Discount handlers
  const handleAddDiscount = async (scenarioId: string) => {
    if (!newDiscountName.trim()) {
      toast.error("Please enter a discount name");
      return;
    }
    const amount = parseFloat(newDiscountAmount) || 0;
    const {
      error
    } = await addDealerDiscount(scenarioId, newDiscountName.trim(), amount);
    if (error) {
      toast.error("Failed to add discount");
    } else {
      setNewDiscountName("");
      setNewDiscountAmount("");
    }
  };
  const handleUpdateDiscount = async (discountId: string, field: "name" | "amount", value: string) => {
    const updates = field === "amount" ? {
      amount: parseFloat(value) || 0
    } : {
      name: value
    };
    await updateDealerDiscount(discountId, updates);
  };
  const handleDeleteDiscount = async (discountId: string) => {
    await deleteDealerDiscount(discountId);
  };

  // Rebate handlers
  const handleAddRebate = async (scenarioId: string) => {
    if (!newRebateName.trim()) {
      toast.error("Please enter a rebate name");
      return;
    }
    const amount = parseFloat(newRebateAmount) || 0;
    const {
      error
    } = await addRebate(scenarioId, newRebateName.trim(), amount);
    if (error) {
      toast.error("Failed to add rebate");
    } else {
      setNewRebateName("");
      setNewRebateAmount("");
    }
  };
  const handleUpdateRebate = async (rebateId: string, field: "name" | "amount", value: string) => {
    const updates = field === "amount" ? {
      amount: parseFloat(value) || 0
    } : {
      name: value
    };
    await updateRebate(rebateId, updates);
  };
  const handleDeleteRebate = async (rebateId: string) => {
    await deleteRebate(rebateId);
  };
  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading scenarios...</div>;
  }
  if (!activeTab && scenarios.length > 0) {
    setActiveTab(scenarios[0].id);
  }
  const activeScenario = scenarios.find(s => s.id === activeTab);
  const activeCalcs = activeScenario ? calculateOTD(activeScenario, getLocalTaxRate(activeScenario.id)) : null;

  const persistedStatus = activeScenario?.status ?? "draft";
  let activeStatus: string;
  let activeStatusTone: "draft" | "ready" | "saved";
  if (persistedStatus === "saved") {
    activeStatus = "Saved";
    activeStatusTone = "saved";
  } else if (activeCalcs && activeCalcs.outTheDoorPrice > 0) {
    activeStatus = "Estimate Ready";
    activeStatusTone = "ready";
  } else {
    activeStatus = "Draft";
    activeStatusTone = "draft";
  }

  const formatRelative = (iso?: string) => {
    if (!iso) return "Live Estimate";
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Updated just now";
    if (mins < 60) return `Updated ${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `Updated ${hrs}h ago`;
    return `Updated ${Math.floor(hrs / 24)}d ago`;
  };

  const activeBadges = activeScenario ? [
    activeScenario.dealership_state && { label: activeScenario.dealership_state, tone: "info" as const },
    activeScenario.dealership_name && { label: activeScenario.dealership_name, tone: "neutral" as const },
    activeScenario.is_counter_offer && { label: "Counter Offer", tone: "warn" as const },
  ].filter(Boolean) as { label: string; tone: "info" | "neutral" | "warn" }[] : [];

  return <div className="space-y-4 max-w-full">
      {activeScenario && activeCalcs && (
        <CalculatorHeroHeader
          title={`OTD — ${activeScenario.name}`}
          status={activeStatus}
          statusTone={activeStatusTone}
          timestamp={formatRelative(activeScenario.updated_at)}
          image={heroImage}
          imageAlt={`Out-the-door price for ${activeScenario.name}`}
          badges={activeBadges}
          kpis={[
            {
              label: "OTD Price",
              value: formatCurrency(activeCalcs.outTheDoorPrice),
              sublabel: activeScenario.msrp > 0 ? `MSRP ${formatCurrency(activeScenario.msrp)}` : undefined,
              tooltip: "Total out-the-door price including taxes and fees.",
            },
            {
              label: "Tax & Fees",
              value: formatCurrency(activeCalcs.totalSalesTax + (activeScenario.title_fee || 0) + (activeScenario.registration_fee || 0)),
              sublabel: activeCalcs.combinedTaxRate > 0 ? `${activeCalcs.combinedTaxRate.toFixed(2)}% tax` : undefined,
              tooltip: "Combined sales tax plus title and registration fees.",
            },
            {
              label: "Net Price",
              value: formatCurrency(activeCalcs.netTaxableAmount),
              sublabel: activeCalcs.dealerDiscountsTotal + activeCalcs.rebatesTotal > 0
                ? `−${formatCurrency(activeCalcs.dealerDiscountsTotal + activeCalcs.rebatesTotal)} off`
                : undefined,
              tooltip: "Net taxable amount after trade-in credit (the figure tax is applied to).",
            },
          ]}
        />
      )}

      {scenarios.length === 0 ? <div className="text-center py-8">
          <Calculator className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No OTD scenarios yet</p>
          <Button onClick={handleCreateScenario}>
            <Plus className="h-4 w-4 mr-2" />
            Create First Scenario
          </Button>
        </div> : <>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4 max-w-full">
              <div className="w-full overflow-x-auto scrollbar-thin">
                <TabsList className="bg-secondary w-max">
                  {scenarios.map(scenario => <TabsTrigger key={scenario.id} value={scenario.id} className="text-xs whitespace-nowrap">
                      {scenario.name}
                      {scenario.status === "saved" && (
                        <CheckCircle className="h-3 w-3 ml-1 text-emerald-500" />
                      )}
                    </TabsTrigger>)}
                </TabsList>
              </div>
              {scenarios.length < 5 && <Button variant="outline" size="icon" onClick={handleCreateScenario} className="h-8 w-8" aria-label="Add scenario">
                  <Plus className="h-4 w-4" />
                </Button>}
              <Button
                variant="ghost"
                size="sm"
                onClick={openTrash}
                className="w-full sm:w-auto text-muted-foreground hover:text-foreground"
                title="View deleted scenarios (kept for 30 days)"
              >
                <Archive className="h-4 w-4 sm:mr-1" />
                <span className="sm:inline">Trash</span>
              </Button>

            </div>

            {scenarios.map(baseScenario => {
          const pending = pendingScenarios[baseScenario.id];
          const scenario = pending ? { ...baseScenario, ...pending } : baseScenario;
          const isDirty = !!pending && Object.keys(pending).length > 0;
          const isSaving = savingScenarioId === scenario.id;
          const localTaxRate = getLocalTaxRate(scenario.id);
          const calcs = calculateOTD(scenario, localTaxRate);
          return <TabsContent key={scenario.id} value={scenario.id} className="space-y-6">
                  {/* Rename Reminder */}
                  {showRenameReminder === scenario.id && <Alert className="bg-primary/10 border-primary/30">
                      <AlertDescription className="text-sm">
                        This is a duplicate. Please rename it to something meaningful (e.g., "Dealer B Quote").
                      </AlertDescription>
                    </Alert>}

                  {/* Scenario Header with Name Edit */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 max-w-full">
                    <div className="flex items-center gap-2 min-w-0">
                      {editingScenarioId === scenario.id ? <>
                          <Input value={editingScenarioName} onChange={e => setEditingScenarioName(e.target.value)} onKeyDown={e => {
                    if (e.key === "Enter") handleSaveRename();
                    if (e.key === "Escape") handleCancelRename();
                    }} className="h-8 w-full sm:max-w-xs" placeholder="Scenario name" autoFocus />
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleSaveRename}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancelRename}>
                            <X className="h-4 w-4" />
                          </Button>
                        </> : <>
                          <span className="font-semibold text-lg truncate">{scenario.name}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleStartRename(scenario)} title="Rename scenario">
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 justify-start sm:justify-end">
                      {isDirty ? (
                        <>
                          <Button size="sm" onClick={() => handleSaveScenario(scenario.id)} disabled={isSaving}>
                            <Check className="h-4 w-4 sm:mr-1" />
                            <span className="hidden sm:inline">{isSaving ? "Saving…" : "Save Changes"}</span>
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDiscardScenario(scenario.id)} disabled={isSaving}>
                            <X className="h-4 w-4 sm:mr-1" />
                            <span className="hidden sm:inline">Discard</span>
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleMarkSaved(scenario.id)}
                          disabled={isSaving || scenario.status === "saved"}
                          className={
                            scenario.status === "saved"
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                              : "bg-blue-600 hover:bg-blue-700 text-white"
                          }
                        >
                          {scenario.status === "saved" ? (
                            <><CheckCircle className="h-4 w-4 sm:mr-1" /> Saved</>
                          ) : (
                            <><Save className="h-4 w-4 sm:mr-1" /> Save OTD</>
                          )}
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleDuplicateScenario(scenario.id)} title="Duplicate scenario" disabled={scenarios.length >= 5}>
                        <Copy className="h-4 w-4 sm:mr-1" />
                        <span className="hidden sm:inline">Duplicate</span>
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleExportPDF(scenario)}
                        title="Download full PDF breakdown"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm hover:shadow-md transition-all"
                      >
                        <FileDown className="h-4 w-4 sm:mr-1" />
                        <span className="hidden sm:inline">Download PDF</span>
                      </Button>
                      {scenarios.length > 1 && <Button variant="outline" size="sm" onClick={() => handleDeleteScenario(scenario.id)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>}
                    </div>
                    {isDirty && (
                      <div className="w-full text-xs text-amber-600 dark:text-amber-400 sm:text-right">
                        Unsaved changes
                      </div>
                    )}
                  </div>

                  {/* Dealership & Counter Offer Section */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="h-4 w-4 text-primary" />
                      <span className="font-medium">Dealership</span>
                      <FieldTooltip content="Associate this scenario with a specific dealership. Useful for comparing quotes from different dealers." />
                    </div>
                    
                    {/* Dealership Selector */}
                    {!showNewDealershipForm[scenario.id] ? <div className="space-y-3">
                        <Select value={scenario.dealership_name ? `${scenario.dealership_name}-${scenario.dealership_city || ''}-${scenario.dealership_state || ''}` : undefined} onValueChange={v => handleDealershipSelect(scenario.id, v)}>
                          <SelectTrigger className="w-full bg-background">
                            <SelectValue placeholder="Select a dealership...">
                              {scenario.dealership_name ? <span>
                                  {scenario.dealership_name}
                                  {scenario.dealership_city && `, ${scenario.dealership_city}`}
                                  {scenario.dealership_state && ` ${scenario.dealership_state}`}
                                </span> : "Select a dealership..."}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent className="bg-background">
                            {uniqueDealerships.length > 0 && <>
                                {uniqueDealerships.map(dealer => <SelectItem key={dealer.key} value={dealer.key}>
                                    {dealer.name}
                                    {dealer.city && `, ${dealer.city}`}
                                    {dealer.state && ` ${dealer.state}`}
                                  </SelectItem>)}
                              </>}
                            <SelectItem value="new" className="text-primary">
                              <span className="flex items-center gap-1">
                                <Plus className="h-3 w-3" />
                                Add New Dealership
                              </span>
                            </SelectItem>
                            {scenario.dealership_name && <SelectItem value="clear" className="text-muted-foreground">
                                Clear Selection
                              </SelectItem>}
                          </SelectContent>
                        </Select>
                      </div> : <NewDealershipForm scenarioId={scenario.id} onSave={handleNewDealershipSave} onCancel={() => setShowNewDealershipForm(prev => ({
                ...prev,
                [scenario.id]: false
              }))} />}

                    {/* Counter Offer Toggle */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`counter-${scenario.id}`} className="text-sm">
                          Mark as Counter Offer
                        </Label>
                        <FieldTooltip content="Mark this scenario as your counter offer to the dealership. Helps track your negotiation position." />
                      </div>
                      <Switch id={`counter-${scenario.id}`} checked={scenario.is_counter_offer} onCheckedChange={checked => updateScenario(scenario.id, {
                  is_counter_offer: checked
                })} />
                    </div>
                  </div>

                  {/* Out-the-Door Price Summary Card — mirrors floating KPI tile */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <span className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-500 font-semibold">Out-the-Door (OTD) Price</span>
                      {scenario.is_counter_offer && <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-600 px-1.5 py-0">
                          <ArrowLeftRight className="h-3 w-3 mr-1" />
                          Counter Offer
                        </Badge>}
                    </div>
                    <p
                      className="text-3xl sm:text-4xl font-bold text-emerald-600 leading-tight"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {formatCurrency(calcs.outTheDoorPrice)}
                    </p>
                    {scenario.dealership_name && <p className="text-xs sm:text-sm text-slate-500 mt-2">
                        {scenario.dealership_name}
                        {scenario.dealership_city && `, ${scenario.dealership_city}`}
                        {scenario.dealership_state && ` ${scenario.dealership_state}`}
                      </p>}

                    {/* Price Explanation */}
                    {(scenario.selling_price || 0) > 0 && <div className="mt-4 pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-600 text-left">
                        {(() => {
                  const sellingPrice = scenario.selling_price || 0;
                  const tradeAllowance = scenario.trade_in_credit || 0;
                  const otdBeforeTrade = calcs.outTheDoorPrice + tradeAllowance;
                  const amountAboveSelling = otdBeforeTrade - sellingPrice;
                  const percentIncrease = sellingPrice > 0 ? amountAboveSelling / sellingPrice * 100 : 0;
                  return <>
                              <p>
                                The total out-the-door price of <span className="font-semibold text-slate-900">{formatCurrency(otdBeforeTrade)}</span>
                                {tradeAllowance > 0 && " (not including your Trade Allowance)"} is{" "}
                                <span className="font-semibold text-slate-900">{formatCurrency(amountAboveSelling)}</span> more than the selling price of{" "}
                                <span className="font-semibold text-slate-900">{formatCurrency(sellingPrice)}</span>, representing a{" "}
                                <span className="font-semibold text-slate-900">{percentIncrease.toFixed(2)}%</span> increase.
                              </p>
                              {tradeAllowance > 0 && <p className="mt-2">
                                  With your trade allowance, the total out-the-door is{" "}
                                  <span className="font-semibold text-slate-900">{formatCurrency(calcs.outTheDoorPrice)}</span>.
                                </p>}
                            </>;
                })()}
                      </div>}
                  </div>

                  {/* State Selector - Moved above Purchase Details */}
                  <div className="bg-white border border-slate-200 border-l-4 border-l-slate-400 rounded-xl p-4 space-y-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Select State for Estimates</span>
                      <FieldTooltip content="Select a state to auto-populate the sales tax rate and doc fee cap. This links the state to both the Doc Fee (in Purchase Details) and the State Tax Rate (in Taxes & Fees)." />
                    </div>
                    <Select value={selectedStates[scenario.id] || scenario.dealership_state || undefined} onValueChange={abbr => handleStateSelect(scenario.id, abbr)}>
                      <SelectTrigger className="w-full bg-background">
                        <SelectValue placeholder="Choose a state...">
                          {(() => {
                      const stateInfo = getSelectedState(scenario.id);
                      if (stateInfo) {
                        return `${stateInfo.name} (${stateInfo.abbreviation})`;
                      }
                      return "Choose a state...";
                    })()}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="max-h-60 bg-background">
                        <SelectItem value="__clear__" className="text-muted-foreground italic">
                          Clear State Selection
                        </SelectItem>
                        {stateTaxData.map(state => <SelectItem key={state.abbreviation} value={state.abbreviation}>
                            {state.name} ({state.abbreviation}) - Tax: {state.salesTaxRate.toFixed(2)}%
                            {state.docFeeCap !== null && ` | Doc Fee Cap: $${state.docFeeCap}`}
                          </SelectItem>)}
                      </SelectContent>
                    </Select>
                    {(() => {
                const selectedState = getSelectedState(scenario.id);
                if (selectedState) {
                  return <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-border/50">
                            <div className="bg-background/50 rounded-md p-2 text-xs">
                              <span className="font-medium text-chart-2">State Tax Rate:</span>{" "}
                              <span className="text-foreground">{selectedState.salesTaxRate.toFixed(2)}%</span>
                            </div>
                            <div className="bg-background/50 rounded-md p-2 text-xs">
                              <span className="font-medium text-slate-600">Doc Fee:</span>{" "}
                              <span className="text-foreground">{selectedState.docFeeNote}</span>
                            </div>
                          </div>;
                }
                return null;
              })()}
                  </div>

                  {/* Two Column Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column - Purchase Details */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <div className="p-1.5 rounded-md bg-emerald-50">
                          <Car className="h-4 w-4 text-emerald-600" />
                        </div>
                        <h3 className="font-semibold text-base text-slate-900" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                          Purchase Details
                        </h3>
                      </div>
                      
                      {/* Selling Price Section - Expanded with MSRP, Discounts, Rebates */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-selling rounded-xl p-4 space-y-4 shadow-sm">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                          <DollarSign className="h-4 w-4 text-cat-selling" />
                          <span className="font-semibold text-cat-selling">Selling Price Calculation</span>
                          <FieldTooltip content="Calculate your selling price from MSRP minus discounts and rebates, or enter directly." />
                        </div>
                        
                        {/* MSRP */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">MSRP</span>
                            <FieldTooltip content="Manufacturer's Suggested Retail Price - the sticker price before any discounts." />
                          </div>
                          <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.msrp || ""} onChange={e => handleFieldChange(scenario.id, "msrp", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                        </div>

                        {/* Dealer Discounts */}
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Tag className="h-4 w-4 text-cat-discount" />
                              <span className="font-medium text-cat-discount">Dealer Discounts</span>
                              <FieldTooltip content="Price reductions offered by the dealer, such as loyalty discounts, military discounts, or negotiated price cuts." />
                            </div>
                            <span className="text-sm font-semibold text-cat-discount">
                              −{formatCurrency(calcs.dealerDiscountsTotal)}
                              {(scenario.msrp || 0) > 0 && calcs.dealerDiscountsTotal > 0 && <span className="ml-1 text-xs font-normal">
                                  ({(calcs.dealerDiscountsTotal / scenario.msrp * 100).toFixed(2)}% off)
                                </span>}
                            </span>
                          </div>
                          
                          {(scenario.dealer_discounts || []).map(discount => <div key={discount.id} className="flex items-center gap-2 bg-emerald-50 rounded-md p-2 border border-emerald-100">
                              <Input value={discount.name} onChange={e => handleUpdateDiscount(discount.id, "name", e.target.value)} className="flex-1 h-8 text-sm bg-background" placeholder="Discount name" />
                              <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={discount.amount || ""} onChange={e => handleUpdateDiscount(discount.id, "amount", e.target.value)} className="w-full text-right h-8 text-sm bg-background pl-5" placeholder="0.00" /></div>
                              {(scenario.msrp || 0) > 0 && (discount.amount || 0) > 0 && <span className="text-xs text-emerald-600 whitespace-nowrap">
                                  {(discount.amount / scenario.msrp * 100).toFixed(2)}%
                                </span>}
                              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteDiscount(discount.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>)}
                          
                          <div className="flex items-center gap-2">
                            <Input value={newDiscountName} onChange={e => setNewDiscountName(e.target.value)} className="flex-1 h-8 text-sm" placeholder="New discount" />
                            <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={newDiscountAmount} onChange={e => setNewDiscountAmount(e.target.value)} className="w-full text-right h-8 text-sm pl-5" placeholder="0.00" /></div>
                            <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleAddDiscount(scenario.id)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>

                        {/* Rebates */}
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Gift className="h-4 w-4 text-cat-rebate" />
                              <span className="font-medium text-cat-rebate">Rebates</span>
                              <FieldTooltip content="Manufacturer rebates, cashback offers, or incentive programs that reduce your price." />
                            </div>
                            <span className="text-sm font-semibold text-cat-rebate">
                              −{formatCurrency(calcs.rebatesTotal)}
                              {(scenario.msrp || 0) > 0 && calcs.rebatesTotal > 0 && <span className="ml-1 text-xs font-normal">
                                  ({(calcs.rebatesTotal / scenario.msrp * 100).toFixed(2)}% off)
                                </span>}
                            </span>
                          </div>
                          
                          {(scenario.rebates || []).map(rebate => <div key={rebate.id} className="flex items-center gap-2 bg-amber-50 rounded-md p-2 border border-amber-100">
                              <Input value={rebate.name} onChange={e => handleUpdateRebate(rebate.id, "name", e.target.value)} className="flex-1 h-8 text-sm bg-background" placeholder="Rebate name" />
                              <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={rebate.amount || ""} onChange={e => handleUpdateRebate(rebate.id, "amount", e.target.value)} className="w-full text-right h-8 text-sm bg-background pl-5" placeholder="0.00" /></div>
                              {(scenario.msrp || 0) > 0 && (rebate.amount || 0) > 0 && <span className="text-xs text-cat-rebate whitespace-nowrap">
                                  {(rebate.amount / scenario.msrp * 100).toFixed(2)}%
                                </span>}
                              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteRebate(rebate.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>)}
                          
                          <div className="flex items-center gap-2">
                            <Input value={newRebateName} onChange={e => setNewRebateName(e.target.value)} className="flex-1 h-8 text-sm" placeholder="New rebate" />
                            <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={newRebateAmount} onChange={e => setNewRebateAmount(e.target.value)} className="w-full text-right h-8 text-sm pl-5" placeholder="0.00" /></div>
                            <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleAddRebate(scenario.id)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>

                        {/* Calculated or Manual Selling Price */}
                        <div className="pt-3 border-t-2 border-chart-1/30 space-y-2">
                          {(scenario.msrp || 0) > 0 ? <>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">MSRP − Discounts − Rebates =</span>
                              </div>
                              <div className="flex items-center justify-between bg-chart-1/10 rounded-md p-3">
                                <span className="font-semibold text-cat-selling">Calculated Selling Price</span>
                                <span className="text-xl font-bold text-cat-selling">{formatCurrency(calcs.effectiveSellingPrice)}</span>
                              </div>
                              {calcs.dealerDiscountsTotal + calcs.rebatesTotal > 0 && <p className="text-xs text-cat-discount text-center">
                                  Total savings: {formatCurrency(calcs.dealerDiscountsTotal + calcs.rebatesTotal)} 
                                  ({((calcs.dealerDiscountsTotal + calcs.rebatesTotal) / scenario.msrp * 100).toFixed(2)}% off MSRP)
                                </p>}
                            </> : <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">Selling Price</span>
                                <FieldTooltip content="Enter MSRP above to calculate from discounts, or enter the selling price directly here." />
                              </div>
                              <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.selling_price || ""} onChange={e => handleFieldChange(scenario.id, "selling_price", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                            </div>}
                        </div>
                      </div>

                      {/* Trade Allowance */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-trade rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ArrowLeftRight className="h-4 w-4 text-cat-trade" />
                            <span className="font-medium">Trade Allowance</span>
                            <FieldTooltip content="The value the dealer is offering for your trade-in vehicle. This reduces the taxable amount in most states." />
                          </div>
                          <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.trade_in_credit || ""} onChange={e => handleFieldChange(scenario.id, "trade_in_credit", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                        </div>
                        {(scenario.trade_in_credit || 0) > 0 && <p className="text-xs text-cat-trade bg-[rgb(var(--cat-trade-rgb)/0.08)] border border-[rgb(var(--cat-trade-rgb)/0.2)] rounded px-2 py-1">
                            Reduces your taxable amount by {formatCurrency(scenario.trade_in_credit || 0)}
                          </p>}
                      </div>

                      {/* Doc Fee */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-doc rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Receipt className="h-4 w-4 text-cat-doc" />
                            <span className="font-medium">Doc Fee</span>
                            <FieldTooltip content="The dealer's documentation fee for processing paperwork. This is negotiable in many states and may have legal caps. Select a state above to see applicable caps." />
                          </div>
                          <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.documentation_fee || ""} onChange={e => handleFieldChange(scenario.id, "documentation_fee", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                        </div>
                        {(() => {
                    const selectedState = getSelectedState(scenario.id);
                    if (selectedState?.docFeeCap !== null && selectedState?.docFeeCap !== undefined) {
                      const docFee = scenario.documentation_fee || 0;
                      const exceedsCap = docFee > selectedState.docFeeCap;
                      return <div className={`text-xs rounded px-2 py-1 ${exceedsCap ? 'bg-destructive/10 text-destructive' : 'bg-muted/50 text-muted-foreground'}`}>
                                {exceedsCap ? <span className="font-medium">⚠️ Exceeds {selectedState.name} cap of {formatCurrency(selectedState.docFeeCap)}</span> : <span>{selectedState.name} cap: {formatCurrency(selectedState.docFeeCap)}</span>}
                              </div>;
                    }
                    return null;
                  })()}
                      </div>

                      {/* Dealer Add-ons */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-addon rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Plus className="h-4 w-4 text-cat-addon" />
                            <span className="font-medium">Dealer Add-ons</span>
                            <FieldTooltip content="Optional products like paint protection, window tint, nitrogen tires, extended warranties, etc. These are often negotiable or can be declined." />
                          </div>
                          <span className="text-sm font-semibold text-cat-addon">{formatCurrency(calcs.dealerAddonsTotal)}</span>
                        </div>
                        
                        <div className="space-y-2 mt-2">
                          {(scenario.dealer_addons || []).map(addon => <div key={addon.id} className="flex items-center gap-2 bg-slate-50 rounded-md p-2 border border-slate-200">
                              <Input value={addon.name} onChange={e => handleUpdateAddon(addon.id, "name", e.target.value)} className="flex-1 h-8 text-sm bg-background" placeholder="Add-on name" />
                              <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={addon.amount || ""} onChange={e => handleUpdateAddon(addon.id, "amount", e.target.value)} className="w-full text-right h-8 text-sm bg-background pl-5" placeholder="0.00" /></div>
                              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteAddon(addon.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>)}
                          
                          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                            <Input value={newAddonName} onChange={e => setNewAddonName(e.target.value)} className="flex-1 h-8 text-sm" placeholder="New add-on" />
                            <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={newAddonAmount} onChange={e => setNewAddonAmount(e.target.value)} className="w-full text-right h-8 text-sm pl-5" placeholder="0.00" /></div>
                            <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleAddAddon(scenario.id)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Taxes & Fees */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <div className="p-1.5 rounded-md bg-blue-50">
                          <Percent className="h-4 w-4 text-blue-600" />
                        </div>
                        <h3 className="font-semibold text-base text-slate-900" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                          Taxes & Fees
                        </h3>
                      </div>

                      {/* Sales Tax */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-tax rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Percent className="h-4 w-4 text-cat-tax" />
                            <span className="font-medium">State Tax Rate</span>
                            <FieldTooltip content="Base state sales tax rate. This is auto-filled when you select a state above. Local taxes may apply on top of this rate." />
                          </div>
                          <div className="flex items-center gap-1">
                            <Input type="number" step="0.01" value={scenario.sales_tax_rate || ""} onChange={e => handleFieldChange(scenario.id, "sales_tax_rate", e.target.value)} className="w-20 text-right h-9 font-medium" placeholder="0.00" />
                            <span className="text-muted-foreground font-medium">%</span>
                          </div>
                        </div>
                        
                        {/* Local Tax Adjustment */}
                        <div className="flex items-center justify-between pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Local Tax Adjustment</span>
                            <FieldTooltip content="Additional local/county/city tax rate that stacks on top of the state rate. Check your local jurisdiction for the exact rate—typically 0.5% to 3%." />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-muted-foreground text-sm">+</span>
                            <Input type="number" step="0.01" value={localTaxRate || ""} onChange={e => handleLocalTaxChange(scenario.id, e.target.value)} className="w-20 text-right h-9" placeholder="0.00" />
                            <span className="text-muted-foreground">%</span>
                          </div>
                        </div>

                        {/* Combined Rate & Estimated Tax */}
                        <div className="bg-slate-50 border border-slate-200 rounded-md p-3 mt-2 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Combined Rate</span>
                            <span className="font-semibold text-cat-tax">{calcs.combinedTaxRate.toFixed(2)}%</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Estimated Tax</span>
                            <span className="font-semibold text-foreground">{formatCurrencyPrecise(calcs.totalSalesTax)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Title Fee */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-title rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Receipt className="h-4 w-4 text-cat-title" />
                            <span className="font-medium">Title Fee</span>
                            <FieldTooltip content="State fee for transferring the vehicle title to your name. Set by the DMV." />
                          </div>
                          <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.title_fee || ""} onChange={e => handleFieldChange(scenario.id, "title_fee", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                        </div>
                      </div>

                      {/* Registration Fee */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-reg rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Receipt className="h-4 w-4 text-cat-reg" />
                            <span className="font-medium">Registration Fee</span>
                            <FieldTooltip content="State fee for license plate registration. Set by the DMV." />
                          </div>
                          <div className="relative w-32"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">$</span><Input type="number" value={scenario.registration_fee || ""} onChange={e => handleFieldChange(scenario.id, "registration_fee", e.target.value)} className="w-full text-right h-9 font-medium pl-6" placeholder="0.00" /></div>
                        </div>
                      </div>

                      {/* Other Fees (Dynamic like Dealer Add-ons) */}
                      <div className="bg-white border border-slate-200 border-l-4 border-l-cat-other rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Plus className="h-4 w-4 text-cat-other" />
                            <span className="font-medium">Other Fees</span>
                            <FieldTooltip content="Other non-taxable fees like emissions testing, inspection, electronic filing, etc." />
                          </div>
                          <span className="text-sm font-semibold text-cat-other">{formatCurrency(calcs.otherFeesTotal)}</span>
                        </div>
                        
                        <div className="space-y-2 mt-2">
                          {(scenario.other_fees || []).map(fee => <div key={fee.id} className="flex items-center gap-2 bg-slate-50 rounded-md p-2 border border-slate-200">
                              <Input value={fee.name} onChange={e => handleUpdateFee(fee.id, "name", e.target.value)} className="flex-1 h-8 text-sm bg-background" placeholder="Fee name" />
                              <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><FocusDecimalInput value={fee.amount || 0} onChange={(val) => handleUpdateFee(fee.id, "amount", String(val))} className="w-full text-right h-8 text-sm bg-background pl-5" placeholder="0.00" /></div>
                              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteFee(fee.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>)}
                          
                          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                            <Input value={newFeeName} onChange={e => setNewFeeName(e.target.value)} className="flex-1 h-8 text-sm" placeholder="New fee" />
                            <div className="relative w-24"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">$</span><Input type="number" value={newFeeAmount} onChange={e => setNewFeeAmount(e.target.value)} className="w-full text-right h-8 text-sm pl-5" placeholder="0.00" /></div>
                            <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleAddFee(scenario.id)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Price Breakdown Summary */}
                      <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 border-l-4 border-l-cat-total rounded-xl p-4 space-y-2 shadow-md">
                        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                          <Calculator className="h-4 w-4 text-cat-total" />
                          <h4
                            className="font-semibold text-slate-900"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                          >
                            Price Breakdown
                          </h4>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">Selling Price</span>
                          <span className="font-medium text-slate-900">{formatCurrency(calcs.effectiveSellingPrice || 0)}</span>
                        </div>

                        {calcs.dealerAddonsTotal > 0 && <div className="flex justify-between text-sm">
                            <span className="text-slate-500">+ Dealer Add-ons</span>
                            <span className="font-medium text-slate-900">{formatCurrency(calcs.dealerAddonsTotal)}</span>
                          </div>}

                        {(scenario.documentation_fee || 0) > 0 && <div className="flex justify-between text-sm">
                            <span className="text-slate-500">+ Doc Fee</span>
                            <span className="font-medium text-slate-900">{formatCurrency(scenario.documentation_fee || 0)}</span>
                          </div>}

                        {(scenario.trade_in_credit || 0) > 0 && <div className="flex justify-between text-sm">
                            <span className="text-emerald-600">− Trade Allowance</span>
                            <span className="font-medium text-emerald-600">−{formatCurrency(scenario.trade_in_credit || 0)}</span>
                          </div>}

                        <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                          <span className="text-slate-500">Net Taxable</span>
                          <span className="font-medium text-slate-900">{formatCurrency(calcs.netTaxableAmount)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">
                            + Sales Tax ({calcs.combinedTaxRate.toFixed(2)}%{localTaxRate > 0 ? ` incl. ${localTaxRate.toFixed(2)}% local` : ''})
                          </span>
                          <span className="font-medium text-slate-900">{formatCurrencyPrecise(calcs.totalSalesTax)}</span>
                        </div>

                        {calcs.titleRegTotal > 0 && <div className="flex justify-between text-sm">
                            <span className="text-slate-500">+ Title & Reg</span>
                            <span className="font-medium text-slate-900">{formatCurrency(calcs.titleRegTotal)}</span>
                          </div>}

                        {calcs.otherFeesTotal > 0 && <div className="flex justify-between text-sm">
                            <span className="text-slate-500">+ Other Fees</span>
                            <span className="font-medium text-slate-900">{formatCurrency(calcs.otherFeesTotal)}</span>
                          </div>}

                        <div className="flex justify-between font-bold text-lg pt-3 border-t border-slate-200">
                          <span
                            className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-500 font-semibold self-center"
                          >
                            Out-the-Door
                          </span>
                          <span
                            className="text-emerald-600"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                          >
                            {formatCurrency(calcs.outTheDoorPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>;
        })}
          </Tabs>
          
          {/* Comparison Table */}
          <OTDComparisonTable scenarios={scenarios} localTaxRates={localTaxRates} />
        </>}

      {/* Delete confirmation */}
      <AlertDialog open={!!pendingDeleteId} onOpenChange={(open) => !open && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this OTD scenario?</AlertDialogTitle>
            <AlertDialogDescription>
              This scenario will be moved to the Trash. You can restore it within 30 days; after that it will be permanently deleted automatically.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteScenario} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Move to Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Permanent delete confirmation */}
      <AlertDialog open={!!pendingPurgeId} onOpenChange={(open) => !open && setPendingPurgeId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently delete this scenario?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The scenario and all of its addons, fees, discounts, and rebates will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPurgeScenario} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Trash dialog */}
      <Dialog open={trashOpen} onOpenChange={setTrashOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Deleted OTD scenarios</DialogTitle>
            <DialogDescription>
              Items are kept for 30 days from the date of deletion and then permanently removed automatically.
            </DialogDescription>
          </DialogHeader>
          {trashLoading ? (
            <div className="text-sm text-muted-foreground py-6 text-center">Loading…</div>
          ) : trashItems.length === 0 ? (
            <div className="text-sm text-muted-foreground py-6 text-center">No deleted scenarios.</div>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {trashItems.map(item => {
                const deletedAt = item.deleted_at ? new Date(item.deleted_at) : null;
                const daysLeft = deletedAt
                  ? Math.max(0, 30 - Math.floor((Date.now() - deletedAt.getTime()) / 86400000))
                  : 0;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        Deleted {deletedAt ? deletedAt.toLocaleDateString() : "—"} · {daysLeft} day{daysLeft === 1 ? "" : "s"} left
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button size="sm" variant="outline" onClick={() => handleRestoreScenario(item.id)}>
                        <RotateCcw className="h-4 w-4 mr-1" /> Restore
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setPendingPurgeId(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>;
};
