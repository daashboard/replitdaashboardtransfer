import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Search,
  ExternalLink,
  Loader2,
  Banknote,
  Percent,
  KeyRound,
  Clock,
  AlertCircle,
  MapPin,
  Gauge,
  Landmark,
  Users,
  Car,
  Layers,
  HelpCircle,
  Save,
  Check,
  X,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { AiAvailabilityNotice } from "./AiAvailabilityNotice";
import { isAiAvailabilityError } from "@/lib/aiAvailability";

interface EligibilityDetails {
  residency?: string;
  credit_tier?: string;
  lender?: string;
  buyer_groups?: string[];
  vehicle_restrictions?: string;
  stackable?: string;
  other_conditions?: string[];
  missing_details?: string[];
}

interface IncentiveOffer {
  title: string;
  details?: string;
  amount?: string;
  region?: string;
  eligibility?: string;
  eligibility_details?: EligibilityDetails;
  start_date?: string;
  end_date?: string;
  source_name?: string;
  source_url?: string;
}

interface IncentiveResults {
  summary?: string;
  finance: IncentiveOffer[];
  cash: IncentiveOffer[];
  lease: IncentiveOffer[];
  notes?: string;
  query_label?: string;
  citations?: string[];
}




interface Props {
  vehicleProfileId: string;
  year: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  state?: string | null;
}

const categoryMeta = {
  finance: { label: "Finance", icon: Percent, tone: "text-blue-700 bg-blue-50 border-blue-200" },
  cash: { label: "Cash", icon: Banknote, tone: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  lease: { label: "Lease", icon: KeyRound, tone: "text-violet-700 bg-violet-50 border-violet-200" },
} as const;

const formatDate = (iso?: string) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const formatTimestamp = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export function VehicleIncentivesSearch({
  vehicleProfileId,
  year,
  make,
  model,
  trim,
  state,
}: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const [zipCode, setZipCode] = useState("");
  const [zipStateMismatch, setZipStateMismatch] = useState<{ zipState: string; zipStateAbbr: string } | null>(null);
  const [results, setResults] = useState<IncentiveResults | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [queryLabel, setQueryLabel] = useState<string | null>(null);
  const [citations, setCitations] = useState<string[]>([]);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [snapshotCount, setSnapshotCount] = useState(0);

  const canSearch = !!(year && make && model);

  // Validate ZIP against the vehicle profile's state (from Dealership Info)
  useEffect(() => {
    setZipStateMismatch(null);
    if (!/^\d{5}$/.test(zipCode) || !state) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
        if (!res.ok) return;
        const data = await res.json();
        const zipStateAbbr: string | undefined = data?.places?.[0]?.["state abbreviation"];
        const zipState: string | undefined = data?.places?.[0]?.state;
        if (cancelled || !zipStateAbbr) return;
        const profileStateNorm = state.trim().toUpperCase();
        if (
          profileStateNorm !== zipStateAbbr.toUpperCase() &&
          profileStateNorm !== (zipState || "").toUpperCase()
        ) {
          setZipStateMismatch({ zipState: zipState || zipStateAbbr, zipStateAbbr });
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [zipCode, state]);


  // Load cached search + latest saved snapshot
  useEffect(() => {
    if (!user || !vehicleProfileId) return;
    let cancelled = false;
    (async () => {
      const [searchRes, snapRes] = await Promise.all([
        supabase
          .from("vehicle_incentive_searches" as any)
          .select("results, citations, fetched_at, query_label")
          .eq("vehicle_profile_id", vehicleProfileId)
          .maybeSingle(),
        supabase
          .from("vehicle_incentive_snapshots" as any)
          .select("saved_at", { count: "exact" })
          .eq("vehicle_profile_id", vehicleProfileId)
          .order("saved_at", { ascending: false })
          .limit(1),
      ]);
      if (cancelled) return;
      if (!searchRes.error && searchRes.data) {
        const row = searchRes.data as any;
        setResults(row.results as IncentiveResults);
        setFetchedAt(row.fetched_at as string);
        setQueryLabel(row.query_label as string);
        setCitations(Array.isArray(row.citations) ? (row.citations as string[]) : []);
      }
      if (!snapRes.error) {
        const rows = (snapRes.data ?? []) as any[];
        setSavedAt(rows[0]?.saved_at ?? null);
        setSnapshotCount((snapRes as any).count ?? rows.length);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, vehicleProfileId]);


  const runSearch = async () => {
    if (!canSearch || !user) return;
    setAvailabilityError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("vehicle-incentives", {
        body: { year, make, model, trim, state, zipCode: zipCode.trim() || undefined },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      const payload = data as IncentiveResults & {
        fetched_at: string;
        citations?: string[];
      };

      const resultsForStore: IncentiveResults = {
        summary: payload.summary,
        finance: payload.finance ?? [],
        cash: payload.cash ?? [],
        lease: payload.lease ?? [],
        notes: payload.notes,
      };

      setResults(resultsForStore);
      setFetchedAt(payload.fetched_at);
      setQueryLabel(payload.query_label ?? null);
      setCitations(payload.citations ?? []);

      await supabase
        .from("vehicle_incentive_searches" as any)
        .upsert(
          {
            user_id: user.id,
            vehicle_profile_id: vehicleProfileId,
            fetched_at: payload.fetched_at,
            query_label: payload.query_label ?? null,
            results: resultsForStore as any,
            citations: (payload.citations ?? []) as any,
          },
          { onConflict: "vehicle_profile_id" },
        );

      toast.success("Incentive search complete");
    } catch (e) {
      console.error(e);
      if (isAiAvailabilityError(e)) {
        setAvailabilityError(e);
        return;
      }
      toast.error(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const saveSnapshot = async () => {
    if (!user || !results) return;
    setSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const { error } = await supabase
        .from("vehicle_incentive_snapshots" as any)
        .insert({
          user_id: user.id,
          vehicle_profile_id: vehicleProfileId,
          saved_at: nowIso,
          query_label: queryLabel,
          results: { ...results, citations } as any,
          citations: citations as any,
        });
      if (error) throw error;
      setSavedAt(nowIso);
      setSnapshotCount((c) => c + 1);
      toast.success("Saved to vehicle profile");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const clearSearch = () => {
    setZipCode("");
    setResults(null);
    setFetchedAt(null);
    setQueryLabel(null);
    setCitations([]);
  };


  const totalCount =
    (results?.finance?.length ?? 0) +
    (results?.cash?.length ?? 0) +
    (results?.lease?.length ?? 0);

  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <div>
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5 text-primary/70" />
            Current Manufacturer Incentives
          </h2>
          <p className="text-xs text-foreground/80 mt-1">
            National & regional offers active as of your search date.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="text"
            inputMode="numeric"
            placeholder="ZIP (optional)"
            value={zipCode}
            onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
            disabled={loading}
            className="h-9 w-28 text-sm"
          />
          {results && (
            <Button
              onClick={saveSnapshot}
              disabled={saving || !results}
              size="sm"
              variant="outline"
              className="gap-2"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save to Profile
            </Button>
          )}
          <Button
            onClick={runSearch}
            disabled={!canSearch || loading}
            size="sm"
            className="gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {results ? "Refresh" : "Search Incentives"}
          </Button>
          {(results || zipCode) && (
            <Button
              onClick={clearSearch}
              disabled={loading}
              size="sm"
              variant="ghost"
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {!canSearch && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md p-3 border border-border">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          Add the vehicle's year, make, and model to run an incentive search.
        </div>
      )}

      {availabilityError !== null && (
        <AiAvailabilityNotice
          error={availabilityError}
          feature="Vehicle Incentives"
          onRetry={() => void runSearch()}
          retrying={loading}
          className="mb-3"
        />
      )}

      {zipStateMismatch && state && (
        <div className="flex items-start gap-2 text-xs bg-amber-50 text-amber-900 rounded-md p-3 border border-amber-200 mb-3">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-semibold">ZIP doesn't match your Dealership state ({state.toUpperCase()})</p>
            <p className="mt-0.5">
              ZIP <span className="font-mono">{zipCode}</span> is in {zipStateMismatch.zipState} ({zipStateMismatch.zipStateAbbr}). Enter a ZIP within {state.toUpperCase()} so regional incentives match your dealership area. National offers will still show.
            </p>
          </div>
        </div>
      )}


      {(fetchedAt || savedAt) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-4">
          {fetchedAt && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Last searched {formatTimestamp(fetchedAt)}
            </span>
          )}
          {savedAt && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Last saved {formatTimestamp(savedAt)}
              {snapshotCount > 1 && (
                <span className="text-muted-foreground">({snapshotCount} snapshots)</span>
              )}
            </span>
          )}
          {queryLabel && (
            <span className="truncate">• {queryLabel}</span>
          )}
        </div>
      )}



      {results && (
        <>
          {results.summary && (
            <p className="text-sm text-foreground/90 mb-4 leading-relaxed">{results.summary}</p>
          )}

          {totalCount === 0 ? (
            <div className="text-sm text-muted-foreground bg-muted/40 rounded-md p-4 border border-dashed border-border text-center">
              No currently active national or regional incentives were found for this vehicle.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
              {(["finance", "cash", "lease"] as const).map((cat) => {
                const meta = categoryMeta[cat];
                const Icon = meta.icon;
                const offers = results[cat] ?? [];
                return (
                  <div
                    key={cat}
                    className="border border-border bg-background rounded-lg p-3 sm:p-4 flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-semibold ${meta.tone}`}>
                        <Icon className="h-3.5 w-3.5" />
                        {meta.label}
                      </div>
                      <span className="text-xs text-muted-foreground">{offers.length}</span>
                    </div>

                    {offers.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        No active {meta.label.toLowerCase()} offers found.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {offers.map((o, i) => (
                          <li
                            key={`${cat}-${i}`}
                            className="border border-border rounded-md p-3 bg-card"
                          >
                            <div className="font-semibold text-sm leading-snug">{o.title}</div>
                            {o.amount && (
                              <div className="text-xs text-primary font-medium mt-0.5">
                                {o.amount}
                              </div>
                            )}
                            {o.details && (
                              <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                                {o.details}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {o.region && (
                                <Badge variant="outline" className="text-[10px] font-normal">
                                  {o.region}
                                </Badge>
                              )}
                              {o.end_date && (
                                <Badge variant="outline" className="text-[10px] font-normal">
                                  Ends {formatDate(o.end_date)}
                                </Badge>
                              )}
                            </div>
                            {(() => {
                              const ed = o.eligibility_details;
                              const chips: { icon: any; label: string; tone?: string }[] = [];
                              const isMeaningful = (v?: string) =>
                                !!v && !/^(not specified|unknown|n\/a|none)$/i.test(v.trim());
                              if (ed) {
                                if (isMeaningful(ed.residency))
                                  chips.push({ icon: MapPin, label: ed.residency! });
                                if (isMeaningful(ed.credit_tier))
                                  chips.push({ icon: Gauge, label: ed.credit_tier! });
                                if (isMeaningful(ed.lender))
                                  chips.push({ icon: Landmark, label: ed.lender! });
                                (ed.buyer_groups ?? [])
                                  .filter(isMeaningful)
                                  .forEach((g) => chips.push({ icon: Users, label: g }));
                                if (isMeaningful(ed.vehicle_restrictions))
                                  chips.push({ icon: Car, label: ed.vehicle_restrictions! });
                                if (isMeaningful(ed.stackable))
                                  chips.push({
                                    icon: Layers,
                                    label: `Stackable: ${ed.stackable}`,
                                  });
                                (ed.other_conditions ?? [])
                                  .filter(isMeaningful)
                                  .forEach((c) => chips.push({ icon: AlertCircle, label: c }));
                              }
                              const missing = (ed?.missing_details ?? []).filter(
                                (m) => typeof m === "string" && m.trim().length > 0,
                              );
                              if (!chips.length && !missing.length && !o.eligibility) return null;
                              return (
                                <div className="mt-2 space-y-2">
                                  {chips.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {chips.map((c, idx) => {
                                        const Icon = c.icon;
                                        return (
                                          <span
                                            key={idx}
                                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-border bg-muted/40 text-[10px] text-foreground/80"
                                          >
                                            <Icon className="h-3 w-3 text-muted-foreground" />
                                            {c.label}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  )}
                                  {o.eligibility && (
                                    <div className="text-[11px] text-muted-foreground italic">
                                      {o.eligibility}
                                    </div>
                                  )}
                                  {missing.length > 0 && (
                                    <div className="rounded-md border border-amber-200 bg-amber-50 p-2">
                                      <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800">
                                        <HelpCircle className="h-3 w-3" />
                                        Verify with dealer
                                      </div>
                                      <ul className="mt-1 ml-4 list-disc text-[11px] text-amber-900/90 space-y-0.5">
                                        {missing.map((m, idx) => (
                                          <li key={idx}>{m}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {o.source_url && (
                              <a
                                href={o.source_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline mt-2"
                              >
                                {o.source_name || "Source"}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {results.notes && (
            <p className="text-xs text-muted-foreground mt-4 italic">{results.notes}</p>
          )}

          {citations.length > 0 && (
            <details className="mt-4 text-xs">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                Citations ({citations.length})
              </summary>
              <ul className="mt-2 space-y-1">
                {citations.map((c, i) => (
                  <li key={i}>
                    <a
                      href={c}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline break-all"
                    >
                      {c}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}
