import React, { useEffect, useMemo, useRef, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useDealRooms,
  type DealRoom,
  type DealRoomQuote,
  type DealRoomVehicle,
  type DealerThread,
} from "@/hooks/useDealRooms";
import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import { useDealerships } from "@/hooks/useDealerships";
import { toast } from "sonner";
import {
  ArrowDownRight, ArrowUpRight, BadgeCheck, Building2, CarFront, ChevronRight,
  CircleDollarSign, ClipboardList, FilePlus2, Mail, MapPin, Pencil, Plus,
  RefreshCw, ShieldCheck, SlidersHorizontal, Sparkles, Trash2, X,
} from "lucide-react";
import "./DealRooms.css";
import { normalizeDealerQuote } from "@/lib/dealRoomMath";
import { buildDealerOutreachDraft } from "@/lib/dealRoomOutreach";
import { calculateOtd } from "@/lib/finance";
import { supabase } from "@/integrations/supabase/client";

type WorksheetExtraction = {
  dealershipName: string | null; msrp: number | null; dealerDiscount: number | null;
  unconditionalRebates: number | null;
  conditionalIncentives: Array<{ name: string; amount: number; eligibility: string; claimedByBuyer: false }>;
  dealerAddOns: number | null; documentationFee: number | null; taxes: number | null;
  titleAndRegistration: number | null; otherFees: number | null; quotedOutTheDoor: number | null;
  quotedApr: number | null; termMonths: number | null;
  evidence: Array<{ field: string; excerpt: string; confidence: number }>;
  unresolvedFields: string[];
};
type StoredWorksheet = { id: string; fileName: string; status: string; extractionConfidence: number | null; createdAt: string };
type SavedOtdScenario = {
  id: string;
  vehicleProfileId: string;
  name: string;
  dealershipName: string | null;
  dealershipCity: string | null;
  dealershipState: string | null;
  msrp: number;
  sellingPrice: number;
  documentationFee: number;
  registrationFee: number;
  titleFee: number;
  titleRegistration: number;
  salesTaxRate: number;
  nonTaxableFees: number;
  tradeInCredit: number;
  dealer_addons: Array<{ name: string; amount: number }>;
  other_fees: Array<{ name: string; amount: number }>;
  dealer_discounts: Array<{ name: string; amount: number }>;
  rebates: Array<{ name: string; amount: number }>;
};

type ModalMode = "room" | "vehicle" | "dealer" | "quote" | null;
type RoomForm = {
  name: string; status: string; registrationZip: string; financingPreference: string;
  creditTier: string; tradeInVehicle: string; tradeInVin: string; tradeInMileage: string;
  tradeInPayoff: string; tradeInValue: string; notes: string;
};
const blankRoom: RoomForm = {
  name: "", status: "researching", registrationZip: "", financingPreference: "",
  creditTier: "", tradeInVehicle: "", tradeInVin: "", tradeInMileage: "",
  tradeInPayoff: "", tradeInValue: "", notes: "",
};
const cash = (value: number | null | undefined) =>
  value == null ? "—" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const numOrNull = (value: string) => value.trim() === "" ? null : Number(value);

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="room-field"><span className="room-label">{label}</span>{children}</label>;
}
function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`room-input ${props.className ?? ""}`} />;
}
function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`room-input min-h-24 resize-y ${props.className ?? ""}`} />;
}
function Modal({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  return <div className="room-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
    <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="room-modal-title">
      <header className="flex items-start justify-between border-b border-[#dce7e1] px-6 py-5">
        <div><span className="room-eyebrow">Deal room workspace</span><h2 id="room-modal-title" className="mt-1 text-xl font-bold">{title}</h2></div>
        <button className="rounded-lg p-2 text-[#64766f] hover:bg-[#edf3ee]" onClick={close} aria-label="Close"><X size={18} /></button>
      </header>
      <div className="p-6">{children}</div>
    </section>
  </div>;
}

export default function DealRooms() {
  const { rooms, loading, refresh, createRoom, updateRoom, deleteRoom, loadRoomData, addCandidate, addDealerThread, updateDealerThread, addQuote } = useDealRooms();
  const { profiles, loading: profilesLoading } = useVehicleProfiles();
  const { dealerships, loading: dealersLoading } = useDealerships();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roomEditingId, setRoomEditingId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);
  const [roomForm, setRoomForm] = useState<RoomForm>(blankRoom);
  const [data, setData] = useState<{ vehicles: DealRoomVehicle[]; threads: DealerThread[]; quotes: DealRoomQuote[] }>({ vehicles: [], threads: [], quotes: [] });
  const [dataLoading, setDataLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const loadDataRef = useRef(loadRoomData);
  loadDataRef.current = loadRoomData;
  const [vehicleForm, setVehicleForm] = useState({ profileId: "", modelYear: "", make: "", model: "", trim: "", vin: "", stockNumber: "", targetPrice: "", options: "", exteriorColor: "", interiorColor: "", isPreferred: false });
  const [dealerForm, setDealerForm] = useState({ vehicleId: "", dealershipName: "", dealershipEmail: "", dealershipCity: "", dealershipState: "", vehicleVin: "", stockNumber: "", subject: "", draftBody: "" });
  const [quoteForm, setQuoteForm] = useState({ threadId: "", dealershipName: "", msrp: "", dealerDiscount: "", unconditionalRebates: "", dealerAddOns: "", documentationFee: "", taxes: "", titleAndRegistration: "", otherFees: "", quotedOutTheDoor: "", quotedApr: "", termMonths: "" });
  const [conditionalIncentives, setConditionalIncentives] = useState([{ name: "", amount: "", eligibility: "", claimedByBuyer: false }]);
  const [worksheetBusy, setWorksheetBusy] = useState(false);
  const [worksheetThreadId, setWorksheetThreadId] = useState("");
  const [worksheetExtraction, setWorksheetExtraction] = useState<WorksheetExtraction | null>(null);
  const [worksheetConfidence, setWorksheetConfidence] = useState<number | null>(null);
  const [sourceDocumentId, setSourceDocumentId] = useState<string | null>(null);
  const [storedWorksheets, setStoredWorksheets] = useState<StoredWorksheet[]>([]);
  const [savedOtdScenarios, setSavedOtdScenarios] = useState<SavedOtdScenario[]>([]);
  const selected = rooms.find((room) => room.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId && rooms.length) setSelectedId(rooms[0].id);
    if (selectedId && !rooms.some((room) => room.id === selectedId)) setSelectedId(rooms[0]?.id ?? null);
  }, [rooms, selectedId]);
  useEffect(() => {
    let current = true;
    if (!selectedId) { setData({ vehicles: [], threads: [], quotes: [] }); return; }
    setDataLoading(true);
    void loadDataRef.current(selectedId).then(({ data: result, error }) => {
      if (!current) return;
      if (error) toast.error("Could not load room details", { description: String(error) });
      else if (result) setData(result);
      setDataLoading(false);
    });
    return () => { current = false; };
  }, [selectedId]);
  useEffect(() => {
    if (!selectedId) { setStoredWorksheets([]); return; }
    let current = true;
    void supabase.functions.invoke("deal-room-worksheets/list", { body: { dealRoomId: selectedId } })
      .then(({ data: result, error }) => {
        if (!current) return;
        if (error) toast.error("Saved worksheets could not be loaded", { description: error.message });
        else setStoredWorksheets((result?.documents ?? []) as StoredWorksheet[]);
      });
    return () => { current = false; };
  }, [selectedId]);
  useEffect(() => {
    let current = true;
    const profileIds = [...new Set(profiles.map((profile) => profile.id))];
    if (profilesLoading) return () => { current = false; };
    if (!profileIds.length) {
      setSavedOtdScenarios([]);
      return () => { current = false; };
    }
    void (async () => {
      const { data: scenarios, error } = await supabase
        .from("otd_scenarios")
        .select("*")
        .in("vehicle_profile_id", profileIds)
        .eq("status", "saved")
        .is("deleted_at", null)
        .order("updated_at", { ascending: false });
      if (error) {
        if (current) toast.error("Saved OTD calculations could not be loaded", { description: error.message });
        return;
      }
      const ids = (scenarios ?? []).map((scenario: any) => scenario.id);
      if (!ids.length) {
        if (current) setSavedOtdScenarios([]);
        return;
      }
      const [addons, fees, discounts, rebates] = await Promise.all([
        supabase.from("otd_dealer_addons").select("*").in("otd_scenario_id", ids),
        supabase.from("otd_other_fees").select("*").in("otd_scenario_id", ids),
        supabase.from("otd_dealer_discounts").select("*").in("otd_scenario_id", ids),
        supabase.from("otd_rebates").select("*").in("otd_scenario_id", ids),
      ]);
      const childError = addons.error ?? fees.error ?? discounts.error ?? rebates.error;
      if (childError) {
        if (current) toast.error("Saved OTD calculation details could not be loaded", { description: childError.message });
        return;
      }
      const rows = (result: typeof addons) => (result.data ?? []) as Array<{ otd_scenario_id: string; name: string; amount: number }>;
      const result = (scenarios ?? []).map((scenario: any) => ({
        id: scenario.id,
        vehicleProfileId: scenario.vehicle_profile_id,
        name: scenario.name,
        dealershipName: scenario.dealership_name,
        dealershipCity: scenario.dealership_city,
        dealershipState: scenario.dealership_state,
        msrp: Number(scenario.msrp) || 0,
        sellingPrice: Number(scenario.selling_price) || 0,
        documentationFee: Number(scenario.documentation_fee) || 0,
        registrationFee: Number(scenario.registration_fee) || 0,
        titleFee: Number(scenario.title_fee) || 0,
        titleRegistration: Number(scenario.title_registration) || 0,
        salesTaxRate: Number(scenario.sales_tax_rate) || 0,
        nonTaxableFees: Number(scenario.non_taxable_fees) || 0,
        tradeInCredit: Number(scenario.trade_in_credit) || 0,
        dealer_addons: rows(addons).filter((item) => item.otd_scenario_id === scenario.id),
        other_fees: rows(fees).filter((item) => item.otd_scenario_id === scenario.id),
        dealer_discounts: rows(discounts).filter((item) => item.otd_scenario_id === scenario.id),
        rebates: rows(rebates).filter((item) => item.otd_scenario_id === scenario.id),
      })) as SavedOtdScenario[];
      if (current) setSavedOtdScenarios(result);
    })();
    return () => { current = false; };
  }, [profiles, profilesLoading]);

  const roomStartEdit = (room?: DealRoom) => {
    setRoomEditingId(room?.id ?? null);
    setRoomForm(room ? {
      name: room.name ?? "", status: room.status ?? "researching", registrationZip: room.registrationZip ?? "",
      financingPreference: room.financingPreference ?? "", creditTier: room.creditTier ?? "",
      tradeInVehicle: room.tradeInVehicle ?? "", tradeInVin: room.tradeInVin ?? "",
      tradeInMileage: room.tradeInMileage?.toString() ?? "", tradeInPayoff: room.tradeInPayoff?.toString() ?? "",
      tradeInValue: room.tradeInValue?.toString() ?? "", notes: room.notes ?? "",
    } : blankRoom);
    setModal("room");
  };
  const saveRoom = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!roomForm.name.trim()) { toast.error("Give this room a name first."); return; }
    setSaving(true);
    const input = {
      name: roomForm.name.trim(), status: roomForm.status, registrationZip: roomForm.registrationZip || null,
      financingPreference: roomForm.financingPreference || null, creditTier: roomForm.creditTier || null,
      tradeInVehicle: roomForm.tradeInVehicle || null, tradeInVin: roomForm.tradeInVin || null,
      tradeInMileage: numOrNull(roomForm.tradeInMileage), tradeInPayoff: numOrNull(roomForm.tradeInPayoff),
      tradeInValue: numOrNull(roomForm.tradeInValue), notes: roomForm.notes || null,
    };
    const result = roomEditingId ? await updateRoom(roomEditingId, input) : await createRoom(input);
    setSaving(false);
    if (result.error) { toast.error("Room could not be saved", { description: String(result.error) }); return; }
    if ("data" in result && result.data) setSelectedId(result.data.id);
    setModal(null);
    toast.success("Deal room saved");
  };

  const submitCandidate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selected) return;
    const profile = profiles.find((p) => p.id === vehicleForm.profileId);
    const make = vehicleForm.make.trim() || profile?.make || "";
    const model = vehicleForm.model.trim() || profile?.model || "";
    if (!make || !model) { toast.error("Add a make and model or choose a saved vehicle."); return; }
    setSaving(true);
    const { error } = await addCandidate({
      dealRoomId: selected.id, vehicleProfileId: profile?.id ?? null,
      modelYear: numOrNull(vehicleForm.modelYear) ?? profile?.model_year ?? null,
      make, model, trim: vehicleForm.trim || profile?.trim || null,
      vin: vehicleForm.vin || profile?.vin || null,
      stockNumber: vehicleForm.stockNumber || profile?.stock_number || null,
      mustHaveOptions: vehicleForm.options.split(",").map((x) => x.trim()).filter(Boolean),
      exteriorColor: vehicleForm.exteriorColor || profile?.exterior_color || null,
      interiorColor: vehicleForm.interiorColor || profile?.interior_color || null,
      targetPrice: numOrNull(vehicleForm.targetPrice), isPreferred: vehicleForm.isPreferred,
    });
    setSaving(false);
    if (error) { toast.error("Candidate could not be added", { description: String(error) }); return; }
    await reloadRoom(); setModal(null);
    setVehicleForm({ profileId: "", modelYear: "", make: "", model: "", trim: "", vin: "", stockNumber: "", targetPrice: "", options: "", exteriorColor: "", interiorColor: "", isPreferred: false });
    toast.success("Candidate added to your comparison");
  };
  const chooseProfile = (id: string) => {
    const p = profiles.find((entry) => entry.id === id);
    setVehicleForm((prev) => ({ ...prev, profileId: id, modelYear: p?.model_year?.toString() ?? "", make: p?.make ?? "", model: p?.model ?? "", trim: p?.trim ?? "", vin: p?.vin ?? "", stockNumber: p?.stock_number ?? "", exteriorColor: p?.exterior_color ?? "", interiorColor: p?.interior_color ?? "" }));
  };
  const chooseDealership = (id: string) => {
    const d = dealerships.find((item) => item.id === id);
    if (d) setDealerForm((prev) => ({ ...prev, dealershipName: d.name, dealershipEmail: d.salesperson_email ?? "", dealershipCity: d.city ?? "", dealershipState: d.state ?? "" }));
  };
  const submitDealer = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selected || !dealerForm.dealershipName.trim()) { toast.error("Enter a dealership name."); return; }
    setSaving(true);
    const { error } = await addDealerThread({
      dealRoomId: selected.id, dealRoomVehicleId: dealerForm.vehicleId || null,
      dealershipName: dealerForm.dealershipName.trim(), dealershipEmail: dealerForm.dealershipEmail || null,
      dealershipCity: dealerForm.dealershipCity || null, dealershipState: dealerForm.dealershipState || null,
      vehicleVin: dealerForm.vehicleVin || null, stockNumber: dealerForm.stockNumber || null,
      status: "draft", subject: dealerForm.subject || null, draftBody: dealerForm.draftBody || null,
    });
    setSaving(false);
    if (error) { toast.error("Draft could not be saved", { description: String(error) }); return; }
    await reloadRoom(); setModal(null);
    setDealerForm({ vehicleId: "", dealershipName: "", dealershipEmail: "", dealershipCity: "", dealershipState: "", vehicleVin: "", stockNumber: "", subject: "", draftBody: "" });
    toast.success("Unsent dealer draft saved");
  };
  const submitQuote = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selected || !quoteForm.dealershipName.trim()) { toast.error("Enter the dealership name shown on the quote."); return; }
    const linked = data.threads.find((thread) => thread.id === quoteForm.threadId);
    const val = (key: keyof typeof quoteForm) => numOrNull(quoteForm[key]);
    setSaving(true);
    const { error } = await addQuote({
      dealRoomId: selected.id, dealerThreadId: linked?.id ?? null, currency: "USD",
      dealershipName: quoteForm.dealershipName.trim(), msrp: val("msrp"), dealerDiscount: val("dealerDiscount"),
      unconditionalRebates: val("unconditionalRebates"),
      conditionalIncentives: conditionalIncentives
        .filter((item) => item.name.trim() && item.amount.trim())
        .map((item) => ({ ...item, name: item.name.trim(), amount: Number(item.amount), eligibility: item.eligibility.trim() || "Eligibility not specified" })),
      dealerAddOns: val("dealerAddOns"), documentationFee: val("documentationFee"), taxes: val("taxes"),
      titleAndRegistration: val("titleAndRegistration"), otherFees: val("otherFees"),
      quotedOutTheDoor: val("quotedOutTheDoor"), quotedApr: val("quotedApr"), termMonths: val("termMonths"),
      extractionConfidence: worksheetConfidence, evidence: worksheetExtraction?.evidence ?? null,
      unresolvedFields: worksheetExtraction?.unresolvedFields ?? null, sourceDocumentId,
    });
    setSaving(false);
    if (error) { toast.error("Quote could not be saved", { description: String(error) }); return; }
    await reloadRoom(); setModal(null);
    setQuoteForm({ threadId: "", dealershipName: "", msrp: "", dealerDiscount: "", unconditionalRebates: "", dealerAddOns: "", documentationFee: "", taxes: "", titleAndRegistration: "", otherFees: "", quotedOutTheDoor: "", quotedApr: "", termMonths: "" });
    setConditionalIncentives([{ name: "", amount: "", eligibility: "", claimedByBuyer: false }]);
    setWorksheetExtraction(null); setWorksheetConfidence(null); setSourceDocumentId(null);
    toast.success("Manual quote added");
  };
  const applySavedOtdScenario = (scenarioId: string) => {
    const scenario = savedOtdScenarios.find((item) => item.id === scenarioId);
    if (!scenario) return;
    const calculated = calculateOtd({
      msrp: scenario.msrp,
      selling_price: scenario.sellingPrice,
      documentation_fee: scenario.documentationFee,
      registration_fee: scenario.registrationFee,
      title_fee: scenario.titleFee + scenario.titleRegistration,
      non_taxable_fees: scenario.nonTaxableFees,
      trade_in_credit: scenario.tradeInCredit,
      sales_tax_rate: scenario.salesTaxRate,
      dealer_addons: scenario.dealer_addons,
      other_fees: scenario.other_fees,
      dealer_discounts: scenario.dealer_discounts,
      rebates: scenario.rebates,
    });
    const profile = profiles.find((item) => item.id === scenario.vehicleProfileId);
    const dealerName = scenario.dealershipName ?? "";
    const matchingThread = data.threads.find((thread) =>
      dealerName && thread.dealershipName.toLowerCase() === dealerName.toLowerCase(),
    );
    const currency = (amount: number) => amount ? String(amount) : "";
    setQuoteForm((previous) => ({
      ...previous,
      threadId: matchingThread?.id ?? "",
      dealershipName: dealerName,
      msrp: currency(scenario.msrp || scenario.sellingPrice),
      dealerDiscount: currency(calculated.dealerDiscountsTotal),
      unconditionalRebates: currency(calculated.rebatesTotal),
      dealerAddOns: currency(calculated.dealerAddonsTotal),
      documentationFee: currency(scenario.documentationFee),
      taxes: currency(calculated.totalSalesTax),
      titleAndRegistration: currency(scenario.titleFee + scenario.titleRegistration + scenario.registrationFee),
      otherFees: currency(calculated.otherFeesTotal + scenario.nonTaxableFees),
      quotedOutTheDoor: currency(calculated.preTradeOutTheDoorPrice),
      quotedApr: "",
      termMonths: "",
    }));
    setConditionalIncentives([{ name: "", amount: "", eligibility: "", claimedByBuyer: false }]);
    setWorksheetExtraction(null);
    setWorksheetConfidence(null);
    setSourceDocumentId(null);
    toast.success(`Loaded ${scenario.name}${profile ? ` for ${[profile.model_year, profile.make, profile.model].filter(Boolean).join(" ")}` : ""}. Review and edit the figures before saving.`);
  };
  async function reloadRoom() {
    if (!selectedId) return;
    setDataLoading(true);
    const { data: result, error } = await loadDataRef.current(selectedId);
    if (error) toast.error("Room details could not be refreshed");
    else if (result) setData(result);
    setDataLoading(false);
  }
  const normalizedQuotes = useMemo(
    () => data.quotes.map((quote) => normalizeDealerQuote(quote)),
    [data.quotes],
  );
  const normalizedById = useMemo(
    () => new Map(normalizedQuotes.map((quote) => [quote.quoteId, quote])),
    [normalizedQuotes],
  );
  const bestQuoteId = useMemo(
    () => normalizedQuotes
      .filter((quote) => quote.normalizedOtd != null)
      .sort((a, b) => a.normalizedOtd! - b.normalizedOtd!)[0]?.quoteId,
    [normalizedQuotes],
  );
  const bestQuote = data.quotes.find((quote) => quote.id === bestQuoteId) ?? null;
  const bestNormalized = bestQuote ? normalizedById.get(bestQuote.id) ?? null : null;
  const openDealer = () => {
    const vehicle = data.vehicles[0];
    setDealerForm((prev) => ({ ...prev, vehicleId: vehicle?.id ?? "", vehicleVin: vehicle?.vin ?? "", stockNumber: vehicle?.stockNumber ?? "" }));
    setModal("dealer");
  };
  const generateDealerDraft = () => {
    if (!selected) return;
    const vehicle = data.vehicles.find((candidate) => candidate.id === dealerForm.vehicleId) ?? null;
    const draft = buildDealerOutreachDraft(selected, vehicle, dealerForm.dealershipName);
    setDealerForm((previous) => ({ ...previous, subject: draft.subject, draftBody: draft.body }));
  };
  const startCounterDraft = (thread: DealerThread) => {
    if (!selected || !bestQuote || bestNormalized?.normalizedOtd == null) return;
    const vehicle = data.vehicles.find((candidate) => candidate.id === thread.dealRoomVehicleId) ?? data.vehicles[0] ?? null;
    const vehicleName = vehicle
      ? [vehicle.modelYear, vehicle.make, vehicle.model, vehicle.trim].filter(Boolean).join(" ")
      : "vehicle we discussed";
    setDealerForm({
      vehicleId: vehicle?.id ?? "",
      dealershipName: thread.dealershipName,
      dealershipEmail: thread.dealershipEmail ?? "",
      dealershipCity: thread.dealershipCity ?? "",
      dealershipState: thread.dealershipState ?? "",
      vehicleVin: vehicle?.vin ?? thread.vehicleVin ?? "",
      stockNumber: vehicle?.stockNumber ?? thread.stockNumber ?? "",
      subject: `Updated itemized quote request — ${vehicleName}`,
      draftBody: `Hello ${thread.dealershipName},\n\nI'm still considering the ${vehicleName}. I have a written itemized out-the-door offer at ${cash(bestNormalized.normalizedOtd)}. If your store can match or improve that figure for this vehicle, please send an updated itemized quote in writing.\n\nPlease identify any incentives and eligibility requirements, dealer add-ons, taxes and fees, and the quote's expiration date. I have not accepted the other offer.\n\nThank you.`,
    });
    setModal("dealer");
  };
  const copyDealerDraft = async (thread: DealerThread) => {
    const content = [thread.subject, thread.draftBody].filter(Boolean).join("\n\n");
    if (!content) {
      toast.error("This draft has no message to copy yet.");
      return;
    }
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Draft copied. Review it in your email app before sending.");
    } catch {
      toast.error("Could not access the clipboard. Select the draft text and copy it manually.");
    }
  };
  const recordDealerReply = async (thread: DealerThread) => {
    setSaving(true);
    const { error } = await updateDealerThread(thread.id, {
      status: "reply_received",
      lastReplyAt: new Date().toISOString(),
    });
    setSaving(false);
    if (error) {
      toast.error("Reply could not be logged", { description: String(error) });
      return;
    }
    await reloadRoom();
    toast.success("Reply logged. Enter its figures in Offer comparison.");
  };
  const uploadWorksheet = async (file?: File) => {
    if (!selected || !file) return;
    setWorksheetBusy(true);
    try {
      const { data: upload, error: requestError } = await supabase.functions.invoke("deal-room-worksheets/request-upload", {
        body: { dealRoomId: selected.id, dealerThreadId: worksheetThreadId || null, fileName: file.name, fileType: file.type, fileSize: file.size },
      });
      if (requestError || !upload?.uploadURL || !upload?.objectPath || !upload?.documentId) throw requestError ?? new Error("Could not start upload.");
      const put = await fetch(upload.uploadURL, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Worksheet upload failed.");
      const { error: claimError } = await supabase.functions.invoke("deal-room-worksheets/claim-upload", { body: { documentId: upload.documentId } });
      if (claimError) throw claimError;
      const { data: result, error: extractError } = await supabase.functions.invoke("deal-room-worksheets/extract", { body: { documentId: upload.documentId } });
      if (extractError || !result?.document?.extraction) throw extractError ?? new Error("No quote fields were extracted.");
      const doc = result.document as { id: string; extraction: WorksheetExtraction; extractionConfidence: number | null };
      const x = doc.extraction;
      const thread = data.threads.find((item) => item.id === worksheetThreadId);
      const stringValue = (n: number | null) => n == null ? "" : String(n);
      setQuoteForm({
        threadId: worksheetThreadId, dealershipName: x.dealershipName || thread?.dealershipName || "",
        msrp: stringValue(x.msrp), dealerDiscount: stringValue(x.dealerDiscount), unconditionalRebates: stringValue(x.unconditionalRebates),
        dealerAddOns: stringValue(x.dealerAddOns), documentationFee: stringValue(x.documentationFee), taxes: stringValue(x.taxes),
        titleAndRegistration: stringValue(x.titleAndRegistration), otherFees: stringValue(x.otherFees),
        quotedOutTheDoor: stringValue(x.quotedOutTheDoor), quotedApr: stringValue(x.quotedApr), termMonths: stringValue(x.termMonths),
      });
      setConditionalIncentives(x.conditionalIncentives.length ? x.conditionalIncentives.map((item) => ({ ...item, amount: String(item.amount), claimedByBuyer: false })) : [{ name: "", amount: "", eligibility: "", claimedByBuyer: false }]);
      setWorksheetExtraction(x); setWorksheetConfidence(doc.extractionConfidence); setSourceDocumentId(doc.id);
      setStoredWorksheets((items) => [{ id: doc.id, fileName: file.name, status: "extracted", extractionConfidence: doc.extractionConfidence, createdAt: new Date().toISOString() }, ...items.filter((item) => item.id !== doc.id)]);
      setModal("quote");
      toast.success("Worksheet extracted. Review every field before saving.");
    } catch (error) {
      toast.error("Worksheet could not be processed", { description: error instanceof Error ? error.message : String(error) });
    } finally { setWorksheetBusy(false); }
  };
  const deleteStoredWorksheet = async (documentId: string) => {
    if (!window.confirm("Delete this private worksheet? Any quote values already saved will remain.")) return;
    const { error } = await supabase.functions.invoke("deal-room-worksheets/delete", { body: { documentId } });
    if (error) { toast.error("Worksheet could not be deleted", { description: error.message }); return; }
    setStoredWorksheets((items) => items.filter((item) => item.id !== documentId));
    if (sourceDocumentId === documentId) setSourceDocumentId(null);
    toast.success("Private worksheet deleted");
  };
  const reviewStoredWorksheet = async (documentId: string) => {
    const { data: result, error } = await supabase.functions.invoke("deal-room-worksheets/extract", { body: { documentId } });
    if (error || !result?.document?.extraction) { toast.error("Worksheet could not be reopened", { description: error?.message }); return; }
    const doc = result.document as { id: string; dealerThreadId: string | null; extraction: WorksheetExtraction; extractionConfidence: number | null };
    const x = doc.extraction;
    const stringValue = (n: number | null) => n == null ? "" : String(n);
    const thread = data.threads.find((item) => item.id === doc.dealerThreadId);
    setQuoteForm({
      threadId: doc.dealerThreadId ?? "", dealershipName: x.dealershipName || thread?.dealershipName || "",
      msrp: stringValue(x.msrp), dealerDiscount: stringValue(x.dealerDiscount), unconditionalRebates: stringValue(x.unconditionalRebates),
      dealerAddOns: stringValue(x.dealerAddOns), documentationFee: stringValue(x.documentationFee), taxes: stringValue(x.taxes),
      titleAndRegistration: stringValue(x.titleAndRegistration), otherFees: stringValue(x.otherFees),
      quotedOutTheDoor: stringValue(x.quotedOutTheDoor), quotedApr: stringValue(x.quotedApr), termMonths: stringValue(x.termMonths),
    });
    setConditionalIncentives(x.conditionalIncentives.length ? x.conditionalIncentives.map((item) => ({ ...item, amount: String(item.amount), claimedByBuyer: false })) : [{ name: "", amount: "", eligibility: "", claimedByBuyer: false }]);
    setWorksheetExtraction(x); setWorksheetConfidence(doc.extractionConfidence); setSourceDocumentId(doc.id); setModal("quote");
  };
  const removeWorksheetSource = async () => {
    if (!sourceDocumentId) return;
    const { error } = await supabase.functions.invoke("deal-room-worksheets/delete", { body: { documentId: sourceDocumentId } });
    if (error) { toast.error("Worksheet could not be deleted", { description: error.message }); return; }
    setSourceDocumentId(null);
    toast.success("Private worksheet deleted. Extracted fields remain available for review.");
  };

  return <DashboardLayout>
    <div className="deal-room-page">
      <div className="room-shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="room-eyebrow flex items-center gap-2"><span className="h-px w-7 bg-[#2f7467]" />A quieter way to negotiate</div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-[-.04em] sm:text-[40px]">Deal room</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#70817b]">Keep the vehicles, dealer conversations, and itemized numbers together. Every offer stays yours to review.</p>
          </div>
          <button className="room-action primary" onClick={() => roomStartEdit()}><Plus size={16} />New room</button>
        </div>

        <div className="room-layout">
          <aside className="room-sidebar">
            <div className="mb-4 flex items-center justify-between px-1">
              <div><div className="room-eyebrow">Your workspace</div><div className="mt-1 text-sm font-bold">Rooms <span className="ml-1 text-xs font-medium text-[#81918b]">{rooms.length}</span></div></div>
              <button onClick={() => void refresh()} className="rounded-lg p-2 text-[#71817b] hover:bg-[#edf3ee]" aria-label="Refresh rooms"><RefreshCw size={15} /></button>
            </div>
            {loading ? <div className="space-y-2">{[0, 1, 2].map((i) => <div className="room-skeleton" key={i} />)}</div> :
              rooms.length ? <div className="room-roomlist space-y-1">
                {rooms.map((room) => <button key={room.id} onClick={() => setSelectedId(room.id)} className={`room-list-item ${room.id === selectedId ? "active" : ""}`}>
                  <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold">{room.name}</span><ChevronRight size={14} className="shrink-0 text-[#82928b]" /></div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#73847d]"><span className="h-1.5 w-1.5 rounded-full bg-[#77a08c]" />{room.status || "researching"}{room.registrationZip ? <span>· {room.registrationZip}</span> : null}</div>
                </button>)}
              </div> :
              <div className="rounded-xl border border-dashed border-[#cbd9d0] px-4 py-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf2ec] text-[#4a7967]"><ClipboardList size={18} /></div>
                <p className="mt-3 text-sm font-bold">A clear place to compare</p><p className="mt-1 text-xs leading-5 text-[#7b8a84]">Start a room for the cars you’re considering.</p>
                <button onClick={() => roomStartEdit()} className="room-action secondary mt-4">Create room</button>
              </div>}
            <div className="mt-5 border-t border-[#e3ebe5] pt-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold leading-5 text-[#82918b]"><ShieldCheck size={14} className="shrink-0 text-[#56816f]" />Your offers are recorded as entered, not ranked by a salesperson.</p>
            </div>
          </aside>

          <main className="min-w-0">
            {!selected ? <section className="room-card flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9f2eb] text-[#4d7e6b]"><CarFront size={25} /></div>
              <h2 className="mt-5 text-xl font-bold">Build your comparison, one detail at a time.</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#71817b]">Add a room, then keep candidate vehicles, draft messages, and written dealer figures side by side.</p>
              <button onClick={() => roomStartEdit()} className="room-action primary mt-5"><Plus size={15} />Create your first room</button>
            </section> : <>
              <section className="room-card overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e2ebe4] bg-[#f9fbf8] px-5 py-5 sm:px-7">
                  <div className="min-w-0">
                    <div className="room-eyebrow">{selected.status || "researching"} <span className="mx-1 text-[#a2b0a9]">/</span> Comparison room</div>
                    <h2 className="mt-2 truncate text-2xl font-extrabold tracking-[-.03em]">{selected.name}</h2>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#71817b]">
                      {selected.registrationZip && <span className="inline-flex items-center gap-1"><MapPin size={12} />Registration {selected.registrationZip}</span>}
                      {selected.financingPreference && <span>{selected.financingPreference} financing</span>}
                      {selected.creditTier && <span>Credit tier: {selected.creditTier}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="room-action secondary" onClick={() => roomStartEdit(selected)}><Pencil size={14} />Edit room</button>
                    <button className="room-action secondary !px-3 text-[#93645d]" aria-label="Delete room" onClick={async () => {
                      if (!window.confirm(`Delete “${selected.name}”? This removes the room from your list.`)) return;
                      const { error } = await deleteRoom(selected.id);
                      if (error) toast.error("Room could not be deleted", { description: String(error) });
                      else { setSelectedId(null); setData({ vehicles: [], threads: [], quotes: [] }); toast.success("Room deleted"); }
                    }}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="grid gap-4 px-5 py-4 sm:grid-cols-3 sm:px-7">
                  <div className="flex items-center gap-3"><div className="rounded-lg bg-[#edf3ee] p-2 text-[#567b69]"><CarFront size={16} /></div><div><div className="text-lg font-bold">{data.vehicles.length}</div><div className="text-[11px] text-[#7c8b85]">candidate vehicles</div></div></div>
                  <div className="flex items-center gap-3"><div className="rounded-lg bg-[#edf3ee] p-2 text-[#567b69]"><Building2 size={16} /></div><div><div className="text-lg font-bold">{data.threads.length}</div><div className="text-[11px] text-[#7c8b85]">dealer drafts</div></div></div>
                  <div className="flex items-center gap-3"><div className="rounded-lg bg-[#edf3ee] p-2 text-[#567b69]"><CircleDollarSign size={16} /></div><div><div className="text-lg font-bold">{data.quotes.length}</div><div className="text-[11px] text-[#7c8b85]">entered offers</div></div></div>
                </div>
              </section>

              {selected.notes && <section className="mt-4 rounded-xl border border-[#e5e4cf] bg-[#fbfaef] px-5 py-4 text-sm leading-6 text-[#69736b]"><span className="mr-2 text-[10px] font-bold uppercase tracking-widest text-[#9a9165]">Room note</span>{selected.notes}</section>}
              <section className="room-card room-section mt-5">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div><div className="room-eyebrow">Shortlist</div><h3 className="mt-1 text-lg font-bold">Candidate vehicles</h3></div>
                  <button className="room-action secondary" onClick={() => setModal("vehicle")}><Plus size={15} />Add vehicle</button>
                </div>
                {dataLoading ? <div className="space-y-3">{[0, 1].map((i) => <div className="room-skeleton" key={i} />)}</div> :
                data.vehicles.length ? <div className="grid gap-3 sm:grid-cols-2">
                  {data.vehicles.map((v) => <article key={v.id} className="rounded-xl border border-[#e0e9e2] bg-white p-4">
                    <div className="flex items-start justify-between gap-2"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf2ec] text-[#4f7968]"><CarFront size={17} /></div>{v.isPreferred && <span className="room-pill"><BadgeCheck size={12} />Preferred</span>}</div>
                    <h4 className="mt-3 font-bold">{[v.modelYear, v.make, v.model, v.trim].filter(Boolean).join(" ") || "Vehicle candidate"}</h4>
                    <p className="mt-1 text-xs text-[#7d8b85]">{[v.exteriorColor, v.interiorColor && `${v.interiorColor} interior`].filter(Boolean).join(" · ") || "Color not specified"}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf1ed] pt-3 text-xs"><div><div className="text-[#87958f]">Target price</div><strong className="mt-1 block text-sm">{cash(v.targetPrice)}</strong></div><div><div className="text-[#87958f]">VIN / stock</div><strong className="mt-1 block truncate font-mono text-[11px]">{v.vin || v.stockNumber || "Not entered"}</strong></div></div>
                    {v.mustHaveOptions?.length ? <div className="mt-3 flex flex-wrap gap-1.5">{v.mustHaveOptions.map((opt: string) => <span key={opt} className="rounded-md bg-[#f1f5f1] px-2 py-1 text-[10px] text-[#62736b]">{opt}</span>)}</div> : null}
                  </article>)}
                </div> : <div className="rounded-xl border border-dashed border-[#d6e2d9] px-4 py-6 text-center"><p className="text-sm font-semibold">No candidates yet</p><p className="mt-1 text-xs text-[#84928c]">Add saved vehicle profiles or enter a vehicle manually.</p><button onClick={() => setModal("vehicle")} className="room-action secondary mt-3"><Plus size={14} />Add first vehicle</button></div>}
              </section>

              <section className="room-card room-section mt-4">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div><div className="room-eyebrow">Dealer correspondence</div><h3 className="mt-1 text-lg font-bold">Drafts to review</h3></div>
                  <button className="room-action secondary" onClick={openDealer}><Mail size={14} />Add dealer draft</button>
                </div>
                {!data.threads.length ? <div className="rounded-xl border border-dashed border-[#d6e2d9] px-4 py-5 text-center"><p className="text-sm font-semibold">No dealer drafts saved</p><p className="mt-1 text-xs text-[#84928c]">Drafts stay here for your review. Nothing is sent from this room.</p></div> :
                  <div className="space-y-3">{data.threads.map((thread) => <article key={thread.id} className="rounded-xl border border-[#e0e9e2] bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-bold">{thread.dealershipName}</h4><p className="mt-1 text-xs text-[#7c8a84]">{[thread.dealershipCity, thread.dealershipState].filter(Boolean).join(", ") || thread.dealershipEmail || "Contact details not entered"}</p></div><span className="room-pill"><span className={`h-1.5 w-1.5 rounded-full ${thread.status === "reply_received" ? "bg-[#4c8a67]" : "bg-[#ba9661]"}`} />{thread.status === "reply_received" ? "Reply logged" : "Unsent draft"}</span></div>
                    {thread.subject && <div className="mt-3 text-sm font-semibold">{thread.subject}</div>}
                    {thread.draftBody && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#687972]">{thread.draftBody}</p>}
                    {!thread.draftBody && <p className="mt-2 text-xs text-[#87958f]">No message text saved yet.</p>}
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#edf1ed] pt-3">
                      {thread.draftBody && <button type="button" className="room-action secondary" onClick={() => void copyDealerDraft(thread)}><ClipboardList size={14} />Copy draft</button>}
                      {thread.dealershipEmail && thread.draftBody && <a className="room-action secondary" href={`mailto:${encodeURIComponent(thread.dealershipEmail)}?subject=${encodeURIComponent(thread.subject ?? "")}&body=${encodeURIComponent(thread.draftBody)}`}><Mail size={14} />Open in email app</a>}
                      {thread.status !== "reply_received" && <button type="button" disabled={saving} className="room-action secondary" onClick={() => void recordDealerReply(thread)}>Log reply received</button>}
                      {thread.lastReplyAt && <span className="self-center text-[11px] text-[#71817b]">Reply logged {new Date(thread.lastReplyAt).toLocaleDateString()}</span>}
                      <span className="self-center text-[11px] text-[#87958f]">Review and send from your own email app.</span>
                    </div>
                  </article>)}</div>}
              </section>

              {bestQuote && bestNormalized?.normalizedOtd != null && <section aria-label="Offer recommendation" className="mt-4 rounded-xl border border-[#cfe1d1] bg-[#f4f8f2] p-5 sm:p-6">
                <div className="room-eyebrow">Recommendation from your entered figures</div>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                  <div><h3 className="text-lg font-bold">Lowest complete normalized offer</h3><p className="mt-1 text-sm text-[#65776e]">{bestQuote.dealershipName} · {cash(bestNormalized.normalizedOtd)} estimated out-the-door</p><p className="mt-1 text-xs text-[#839088]">Based only on figures you entered. Unclaimed conditional incentives are excluded; verify the written worksheet before deciding.</p></div>
                  {data.threads.filter((thread) => thread.id !== bestQuote.dealerThreadId).map((thread) => <button key={thread.id} className="room-action secondary" onClick={() => startCounterDraft(thread)}>Draft a counter</button>)}
                </div>
              </section>}
              <section className="room-card mt-4 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
                  <div><div className="room-eyebrow">Comparable figures</div><h3 className="mt-1 text-lg font-bold">Offer comparison</h3></div>
                  <div className="flex flex-wrap gap-2">
                    <label className={`room-action secondary ${worksheetBusy ? "cursor-wait opacity-60" : "cursor-pointer"}`}>
                      <FilePlus2 size={15} />{worksheetBusy ? "Reading worksheet…" : "Upload worksheet"}
                      <input className="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={worksheetBusy} onChange={(e) => { const file = e.target.files?.[0]; void uploadWorksheet(file); e.currentTarget.value = ""; }} />
                    </label>
                    <button className="room-action primary" onClick={() => setModal("quote")}><FilePlus2 size={15} />Enter manually</button>
                  </div>
                </div>
                {data.threads.length > 0 && <div className="px-5 pb-4 sm:px-6"><label className="text-xs text-[#71817b]">Attach worksheet to dealer <select className="room-input mt-1 max-w-sm" value={worksheetThreadId} onChange={(e) => setWorksheetThreadId(e.target.value)}><option value="">No linked dealer</option>{data.threads.map((thread) => <option key={thread.id} value={thread.id}>{thread.dealershipName}</option>)}</select></label></div>}
                <p className="px-5 pb-3 text-[11px] text-[#82918b] sm:px-6">AI extraction uses Replit’s OpenAI integration. No API key is needed; usage is billed to your credits. Review all figures before saving.</p>
                {storedWorksheets.length > 0 && <div className="mx-5 mb-4 rounded-lg border border-[#e4ebe5] bg-white px-4 py-3 sm:mx-6"><div className="mb-2 text-xs font-bold text-[#60736a]">Private worksheets</div>{storedWorksheets.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#edf1ed] py-2 text-xs"><span className="truncate">{item.fileName} · {item.status === "extracted" ? `${Math.round((item.extractionConfidence ?? 0) * 100)}% evidence confidence` : item.status}</span><span className="flex gap-3"><button className="text-[#39725f] underline" onClick={() => void reviewStoredWorksheet(item.id)}>Review fields</button><button className="text-[#98665a] underline" onClick={() => void deleteStoredWorksheet(item.id)}>Delete</button></span></div>)}</div>}
                <div className="border-y border-[#e5ece6] bg-[#f5f8f4] px-5 py-3 text-xs leading-5 text-[#70817a] sm:px-6">Only complete itemized quotes are ranked. Missing figures stay unknown; conditional incentives are excluded unless you confirm eligibility.</div>
                {data.quotes.length ? <div className="overflow-x-auto"><table className="room-table">
                  <thead><tr><th>Dealership</th><th>MSRP</th><th>Discount + rebate</th><th>Add-ons & fees</th><th>Entered OTD</th><th>Calculated OTD</th><th>APR / term</th></tr></thead>
                  <tbody>{data.quotes.map((q) => {
                    const normalized = normalizedById.get(q.id)!;
                    const difference = normalized.reportedTotalDelta;
                    return <tr key={q.id} className={q.id === bestQuoteId ? "bg-[#f2f7f2]" : ""}>
                      <td><div className="font-bold">{q.dealershipName}</div>{q.id === bestQuoteId && <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider text-[#39725f]">Lowest entered OTD</span>}</td>
                      <td>{cash(q.msrp)}</td>
                      <td><div className="text-[#39725f]">−{cash((q.dealerDiscount ?? 0) + (q.unconditionalRebates ?? 0) + (q.conditionalIncentives ?? []).reduce((sum, incentive) => sum + (incentive.claimedByBuyer ? incentive.amount : 0), 0))}</div>
                        {(q.conditionalIncentives ?? []).some((incentive) => incentive.claimedByBuyer) && <span className="block text-[10px] text-[#64806f]">Includes incentives marked eligible</span>}
                        {normalized.excludedIncentives.length > 0 && <span className="block text-[10px] text-[#a4774d]">Excluded: {normalized.excludedIncentives.join(", ")}</span>}
                        {!q.conditionalIncentives?.length && <span className="text-[10px] text-[#8a9992]">No conditional incentive</span>}</td>
                      <td>{cash((q.dealerAddOns ?? 0) + (q.documentationFee ?? 0) + (q.taxes ?? 0) + (q.titleAndRegistration ?? 0) + (q.otherFees ?? 0))}</td>
                      <td className="font-semibold">{cash(q.quotedOutTheDoor)}</td>
                      <td><div className="font-bold">{cash(normalized.normalizedOtd)}</div>{!normalized.complete && <span className="mt-1 block text-[10px] text-[#a65f51]">Needs: {normalized.missingFields.join(", ")}</span>}{difference !== null && Math.abs(difference) >= 1 && <span className={`mt-1 inline-flex items-center gap-1 text-[10px] ${difference > 0 ? "text-[#a65f51]" : "text-[#39725f]"}`}>{difference > 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{cash(Math.abs(difference))} difference</span>}</td>
                       <td>{q.quotedApr != null ? `${q.quotedApr}%` : "—"}<div className="text-[11px] text-[#86948e]">{q.termMonths ? `${q.termMonths} months` : "Term not entered"}{normalized.monthlyPayment != null && <span className="block">{cash(normalized.monthlyPayment)}/mo · {cash(normalized.financedTotal)} total</span>}</div></td>
                    </tr>;
                  })}</tbody>
                 </table></div> : <div className="px-6 py-10 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#edf3ee] text-[#547866]"><SlidersHorizontal size={19} /></div><p className="mt-3 text-sm font-semibold">No offers to compare yet</p><p className="mt-1 text-xs text-[#84928c]">Upload a PDF or clear worksheet photo for a reviewable draft, or enter figures manually.</p><button className="room-action secondary mt-4" onClick={() => setModal("quote")}><Plus size={14} />Add first quote</button></div>}
              </section>
              {selected.tradeInVehicle && <section className="mt-4 rounded-xl border border-[#dce7e1] bg-[#f9fbf8] px-5 py-4"><div className="room-eyebrow">Trade-in context</div><div className="mt-1 flex flex-wrap justify-between gap-3"><div className="font-semibold">{selected.tradeInVehicle}{selected.tradeInMileage ? <span className="ml-2 text-xs font-normal text-[#7f8d87]">{selected.tradeInMileage.toLocaleString()} mi</span> : null}</div><div className="text-sm text-[#64756e]">Estimated value {cash(selected.tradeInValue)} <span className="mx-1 text-[#a4b0aa]">·</span> Payoff {cash(selected.tradeInPayoff)}</div></div></section>}
            </>}
          </main>
        </div>
      </div>

      {modal === "room" && <Modal title={roomEditingId ? "Edit deal room" : "Create a deal room"} close={() => setModal(null)}>
        <form onSubmit={saveRoom} className="space-y-5">
          <div className="room-grid-2"><Field label="Room name"><TextInput required autoFocus value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} placeholder="e.g. Spring SUV search" /></Field><Field label="Status"><select className="room-input" value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}><option value="researching">Researching</option><option value="contacting_dealers">Contacting dealers</option><option value="comparing">Comparing offers</option><option value="closed">Closed</option></select></Field></div>
          <div className="room-grid-2"><Field label="Registration ZIP"><TextInput value={roomForm.registrationZip} onChange={(e) => setRoomForm({ ...roomForm, registrationZip: e.target.value })} placeholder="ZIP code" /></Field><Field label="Financing preference"><select className="room-input" value={roomForm.financingPreference} onChange={(e) => setRoomForm({ ...roomForm, financingPreference: e.target.value })}><option value="">Not decided</option><option value="cash">Cash</option><option value="finance">Finance</option><option value="lease">Lease</option></select></Field></div>
          <Field label="Credit tier (optional)"><select className="room-input" value={roomForm.creditTier} onChange={(e) => setRoomForm({ ...roomForm, creditTier: e.target.value })}><option value="">Prefer not to say</option><option value="excellent">Excellent</option><option value="good">Good</option><option value="fair">Fair</option><option value="building">Building credit</option></select></Field>
          <div className="border-t border-[#e4ebe5] pt-4"><div className="mb-3 text-sm font-bold">Trade-in, if applicable</div><div className="room-grid-2"><Field label="Vehicle"><TextInput value={roomForm.tradeInVehicle} onChange={(e) => setRoomForm({ ...roomForm, tradeInVehicle: e.target.value })} placeholder="Year, make and model" /></Field><Field label="VIN"><TextInput value={roomForm.tradeInVin} onChange={(e) => setRoomForm({ ...roomForm, tradeInVin: e.target.value })} /></Field><Field label="Mileage"><TextInput type="number" min="0" value={roomForm.tradeInMileage} onChange={(e) => setRoomForm({ ...roomForm, tradeInMileage: e.target.value })} /></Field><Field label="Estimated value"><TextInput type="number" min="0" step="0.01" value={roomForm.tradeInValue} onChange={(e) => setRoomForm({ ...roomForm, tradeInValue: e.target.value })} /></Field><Field label="Loan payoff"><TextInput type="number" min="0" step="0.01" value={roomForm.tradeInPayoff} onChange={(e) => setRoomForm({ ...roomForm, tradeInPayoff: e.target.value })} /></Field></div></div>
          <Field label="Notes"><TextArea value={roomForm.notes} onChange={(e) => setRoomForm({ ...roomForm, notes: e.target.value })} placeholder="What matters most in this comparison?" /></Field>
          <div className="flex justify-end gap-2 border-t border-[#e4ebe5] pt-4"><button type="button" className="room-action secondary" onClick={() => setModal(null)}>Cancel</button><button disabled={saving} className="room-action primary">{saving ? "Saving…" : "Save room"}</button></div>
        </form>
      </Modal>}

      {modal === "vehicle" && <Modal title="Add a candidate vehicle" close={() => setModal(null)}>
        <form onSubmit={submitCandidate} className="space-y-4">
          <Field label="Start from a saved vehicle profile"><select className="room-input" value={vehicleForm.profileId} onChange={(e) => chooseProfile(e.target.value)}><option value="">Enter vehicle details manually</option>{profiles.map((p) => <option key={p.id} value={p.id}>{[p.model_year, p.make, p.model, p.trim].filter(Boolean).join(" ") || p.name}</option>)}</select></Field>
          {profilesLoading && <p className="text-xs text-[#84928c]">Loading saved vehicles…</p>}
          <div className="room-grid-3"><Field label="Model year"><TextInput type="number" min="1900" max="2100" value={vehicleForm.modelYear} onChange={(e) => setVehicleForm({ ...vehicleForm, modelYear: e.target.value })} /></Field><Field label="Make"><TextInput required value={vehicleForm.make} onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })} /></Field><Field label="Model"><TextInput required value={vehicleForm.model} onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })} /></Field></div>
          <div className="room-grid-2"><Field label="Trim"><TextInput value={vehicleForm.trim} onChange={(e) => setVehicleForm({ ...vehicleForm, trim: e.target.value })} /></Field><Field label="Target price"><TextInput type="number" min="0" step="0.01" value={vehicleForm.targetPrice} onChange={(e) => setVehicleForm({ ...vehicleForm, targetPrice: e.target.value })} placeholder="$" /></Field><Field label="VIN"><TextInput value={vehicleForm.vin} onChange={(e) => setVehicleForm({ ...vehicleForm, vin: e.target.value })} /></Field><Field label="Stock number"><TextInput value={vehicleForm.stockNumber} onChange={(e) => setVehicleForm({ ...vehicleForm, stockNumber: e.target.value })} /></Field><Field label="Exterior color"><TextInput value={vehicleForm.exteriorColor} onChange={(e) => setVehicleForm({ ...vehicleForm, exteriorColor: e.target.value })} /></Field><Field label="Interior color"><TextInput value={vehicleForm.interiorColor} onChange={(e) => setVehicleForm({ ...vehicleForm, interiorColor: e.target.value })} /></Field></div>
          <Field label="Must-have options (comma separated)"><TextInput value={vehicleForm.options} onChange={(e) => setVehicleForm({ ...vehicleForm, options: e.target.value })} placeholder="Heated seats, AWD…" /></Field>
          <label className="flex items-center gap-2 text-sm text-[#62736b]"><input type="checkbox" checked={vehicleForm.isPreferred} onChange={(e) => setVehicleForm({ ...vehicleForm, isPreferred: e.target.checked })} className="accent-[#2f7467]" />Mark as preferred candidate</label>
          <div className="flex justify-end gap-2 border-t border-[#e4ebe5] pt-4"><button type="button" className="room-action secondary" onClick={() => setModal(null)}>Cancel</button><button disabled={saving} className="room-action primary">{saving ? "Adding…" : "Add candidate"}</button></div>
        </form>
      </Modal>}

      {modal === "dealer" && <Modal title="Save an unsent dealer draft" close={() => setModal(null)}>
        <div className="mb-4 rounded-lg border border-[#e7dfc6] bg-[#fbf8ed] px-4 py-3 text-xs leading-5 text-[#7f765b]"><Mail size={14} className="mr-2 inline" />Build and review the message here, then copy it or open it in your email app. This workspace never sends it.</div>
        <form onSubmit={submitDealer} className="space-y-4">
          {dealerships.length > 0 && <Field label="Use saved dealership contact"><select className="room-input" value="" onChange={(e) => chooseDealership(e.target.value)}><option value="">Choose saved dealership…</option>{dealerships.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>}
          {dealersLoading && <p className="text-xs text-[#84928c]">Loading saved dealer contacts…</p>}
          <div className="room-grid-2"><Field label="Dealership"><TextInput required value={dealerForm.dealershipName} onChange={(e) => setDealerForm({ ...dealerForm, dealershipName: e.target.value })} /></Field><Field label="Email (optional)"><TextInput type="email" value={dealerForm.dealershipEmail} onChange={(e) => setDealerForm({ ...dealerForm, dealershipEmail: e.target.value })} /></Field><Field label="City"><TextInput value={dealerForm.dealershipCity} onChange={(e) => setDealerForm({ ...dealerForm, dealershipCity: e.target.value })} /></Field><Field label="State"><TextInput value={dealerForm.dealershipState} onChange={(e) => setDealerForm({ ...dealerForm, dealershipState: e.target.value })} /></Field></div>
          <Field label="Vehicle in this conversation"><select className="room-input" value={dealerForm.vehicleId} onChange={(e) => { const v = data.vehicles.find((x) => x.id === e.target.value); setDealerForm({ ...dealerForm, vehicleId: e.target.value, vehicleVin: v?.vin ?? "", stockNumber: v?.stockNumber ?? "" }); }}><option value="">Not linked to a candidate</option>{data.vehicles.map((v) => <option key={v.id} value={v.id}>{[v.modelYear, v.make, v.model, v.trim].filter(Boolean).join(" ")}</option>)}</select></Field>
          <Field label="Subject"><TextInput value={dealerForm.subject} onChange={(e) => setDealerForm({ ...dealerForm, subject: e.target.value })} placeholder="Request for an itemized out-the-door quote" /></Field>
          <div className="flex justify-end"><button type="button" className="room-action secondary" onClick={generateDealerDraft}><Sparkles size={14} />Create quote request draft</button></div>
          <Field label="Draft message"><TextArea value={dealerForm.draftBody} onChange={(e) => setDealerForm({ ...dealerForm, draftBody: e.target.value })} placeholder="Create a quote request draft, then edit it before saving." /></Field>
          <div className="flex justify-end gap-2 border-t border-[#e4ebe5] pt-4"><button type="button" className="room-action secondary" onClick={() => setModal(null)}>Cancel</button><button disabled={saving} className="room-action primary">{saving ? "Saving…" : "Save unsent draft"}</button></div>
        </form>
      </Modal>}

      {modal === "quote" && <Modal title="Enter figures from a dealer quote" close={() => setModal(null)}>
        <div className="mb-4 rounded-lg border border-[#dbe6dd] bg-[#f1f6f1] px-4 py-3 text-xs leading-5 text-[#687a70]"><Sparkles size={14} className="mr-2 inline text-[#58806b]" />Enter values exactly as shown on the quote. Calculated totals are a cross-check, not an appraisal or recommendation.</div>
        <div className="mb-4 rounded-lg border border-[#e1e9e2] bg-white p-4">
          <Field label="Start from a saved OTD calculation">
            <select className="room-input" defaultValue="" onChange={(event) => applySavedOtdScenario(event.target.value)}>
              <option value="">Enter dealer figures manually</option>
              {savedOtdScenarios.map((scenario) => {
                const profile = profiles.find((item) => item.id === scenario.vehicleProfileId);
                const vehicleName = profile
                  ? [profile.model_year, profile.make, profile.model, profile.trim].filter(Boolean).join(" ")
                  : "Vehicle";
                return <option key={scenario.id} value={scenario.id}>{scenario.name} · {vehicleName}{scenario.dealershipName ? ` · ${scenario.dealershipName}` : ""}</option>;
              })}
            </select>
          </Field>
          <p className="mt-2 text-[11px] text-[#82918b]">Saved figures are copied into editable fields. Your original OTD calculation stays unchanged.</p>
          {!savedOtdScenarios.length && !profilesLoading && <p className="mt-2 text-[11px] text-[#82918b]">No saved OTD calculations found for your vehicle profiles.</p>}
        </div>
        {worksheetExtraction && <div className="mb-4 rounded-lg border border-[#e7dfc6] bg-[#fbf8ed] px-4 py-3 text-xs leading-5 text-[#746b50]">
          <strong>Worksheet draft · {Math.round((worksheetConfidence ?? 0) * 100)}% evidence confidence</strong>
          <p>Review the prefilled values against the original before saving. Uncertain and conditional amounts are not applied automatically.</p>
          {worksheetExtraction.unresolvedFields.length > 0 && <p className="mt-1"><strong>Needs review:</strong> {worksheetExtraction.unresolvedFields.join(", ")}</p>}
          {worksheetExtraction.evidence.length > 0 && <details className="mt-2"><summary className="cursor-pointer font-semibold">Show source snippets</summary><ul className="mt-2 space-y-1">{worksheetExtraction.evidence.map((item, index) => <li key={`${item.field}-${index}`}><strong>{item.field}</strong> ({Math.round(item.confidence * 100)}%): “{item.excerpt}”</li>)}</ul></details>}
          {sourceDocumentId && <button type="button" className="mt-2 underline" onClick={() => void removeWorksheetSource()}>Delete private worksheet file</button>}
        </div>}
        <form onSubmit={submitQuote} className="space-y-4">
          {data.threads.length > 0 && <Field label="Link to dealer contact"><select className="room-input" value={quoteForm.threadId} onChange={(e) => { const t = data.threads.find((item) => item.id === e.target.value); setQuoteForm({ ...quoteForm, threadId: e.target.value, dealershipName: t?.dealershipName ?? quoteForm.dealershipName }); }}><option value="">No linked dealer contact</option>{data.threads.map((t) => <option key={t.id} value={t.id}>{t.dealershipName}</option>)}</select></Field>}
          <Field label="Dealership name"><TextInput required value={quoteForm.dealershipName} onChange={(e) => setQuoteForm({ ...quoteForm, dealershipName: e.target.value })} /></Field>
           <div className="rounded-xl border border-[#e1e9e2] p-4"><div className="mb-3 text-xs font-bold uppercase tracking-wider text-[#60736a]">Price & reductions</div><div className="room-grid-3"><Field label="MSRP"><TextInput type="number" min="0" step="0.01" value={quoteForm.msrp} onChange={(e) => setQuoteForm({ ...quoteForm, msrp: e.target.value })} /></Field><Field label="Dealer discount"><TextInput type="number" min="0" step="0.01" value={quoteForm.dealerDiscount} onChange={(e) => setQuoteForm({ ...quoteForm, dealerDiscount: e.target.value })} /></Field><Field label="Unconditional rebates"><TextInput type="number" min="0" step="0.01" value={quoteForm.unconditionalRebates} onChange={(e) => setQuoteForm({ ...quoteForm, unconditionalRebates: e.target.value })} /></Field></div>
             <div className="mt-4 border-t border-[#e4ebe5] pt-4"><div className="mb-2 flex items-center justify-between"><div><div className="text-xs font-bold uppercase tracking-wider text-[#60736a]">Conditional incentives</div><p className="mt-1 text-[11px] text-[#82918b]">Only check eligibility when you qualify for the offer.</p></div><button type="button" className="room-action secondary" onClick={() => setConditionalIncentives((items) => [...items, { name: "", amount: "", eligibility: "", claimedByBuyer: false }])}><Plus size={13} />Add incentive</button></div>
               {conditionalIncentives.map((item, index) => <div key={index} className="mt-3 grid gap-3 rounded-lg bg-[#f8faf7] p-3 sm:grid-cols-2"><Field label="Incentive name"><TextInput value={item.name} onChange={(e) => setConditionalIncentives((items) => items.map((row, i) => i === index ? { ...row, name: e.target.value } : row))} placeholder="Military, college grad, loyalty…" /></Field><Field label="Amount"><TextInput type="number" min="0" step="0.01" value={item.amount} onChange={(e) => setConditionalIncentives((items) => items.map((row, i) => i === index ? { ...row, amount: e.target.value } : row))} /></Field><Field label="Eligibility condition"><TextInput value={item.eligibility} onChange={(e) => setConditionalIncentives((items) => items.map((row, i) => i === index ? { ...row, eligibility: e.target.value } : row))} placeholder="e.g. current military member" /></Field><label className="flex items-center gap-2 self-end pb-2 text-xs text-[#62736b]"><input type="checkbox" checked={item.claimedByBuyer} onChange={(e) => setConditionalIncentives((items) => items.map((row, i) => i === index ? { ...row, claimedByBuyer: e.target.checked } : row))} className="accent-[#2f7467]" />I qualify and can claim this</label></div>)}
             </div>
           </div>
          <div className="rounded-xl border border-[#e1e9e2] p-4"><div className="mb-3 text-xs font-bold uppercase tracking-wider text-[#60736a]">Fees & taxes</div><div className="room-grid-3"><Field label="Dealer add-ons"><TextInput type="number" min="0" step="0.01" value={quoteForm.dealerAddOns} onChange={(e) => setQuoteForm({ ...quoteForm, dealerAddOns: e.target.value })} /></Field><Field label="Documentation fee"><TextInput type="number" min="0" step="0.01" value={quoteForm.documentationFee} onChange={(e) => setQuoteForm({ ...quoteForm, documentationFee: e.target.value })} /></Field><Field label="Taxes"><TextInput type="number" min="0" step="0.01" value={quoteForm.taxes} onChange={(e) => setQuoteForm({ ...quoteForm, taxes: e.target.value })} /></Field><Field label="Title & registration"><TextInput type="number" min="0" step="0.01" value={quoteForm.titleAndRegistration} onChange={(e) => setQuoteForm({ ...quoteForm, titleAndRegistration: e.target.value })} /></Field><Field label="Other fees"><TextInput type="number" min="0" step="0.01" value={quoteForm.otherFees} onChange={(e) => setQuoteForm({ ...quoteForm, otherFees: e.target.value })} /></Field><Field label="Quoted out-the-door"><TextInput type="number" min="0" step="0.01" value={quoteForm.quotedOutTheDoor} onChange={(e) => setQuoteForm({ ...quoteForm, quotedOutTheDoor: e.target.value })} /></Field></div></div>
          <div className="room-grid-2"><Field label="Quoted APR (%)"><TextInput type="number" min="0" step="0.01" value={quoteForm.quotedApr} onChange={(e) => setQuoteForm({ ...quoteForm, quotedApr: e.target.value })} /></Field><Field label="Term in months"><TextInput type="number" min="1" value={quoteForm.termMonths} onChange={(e) => setQuoteForm({ ...quoteForm, termMonths: e.target.value })} /></Field></div>
          <div className="flex justify-end gap-2 border-t border-[#e4ebe5] pt-4"><button type="button" className="room-action secondary" onClick={() => setModal(null)}>Cancel</button><button disabled={saving} className="room-action primary">{saving ? "Saving…" : "Save quote"}</button></div>
        </form>
      </Modal>}
    </div>
  </DashboardLayout>;
}
