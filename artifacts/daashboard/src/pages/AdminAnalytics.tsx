import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { supabase } from "@/integrations/supabase/client";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Car, TrendingUp, ShieldAlert, DollarSign, Handshake, Building2, Star, Search, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { knowledgeTopics } from "@/data/knowledgeTopics";

const KNOWN_TOPIC_TERMS: string[] = Array.from(
  new Set(
    knowledgeTopics.flatMap((t) => {
      const slugParts = t.slug.split("-");
      const titleParts = t.title
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 3);
      return [...slugParts, ...titleParts];
    }),
  ),
).filter((w) => w.length > 3);

const fmtUSD = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (n: number | null | undefined, d = 1) =>
  n == null ? "—" : Number(n).toFixed(d);
const fmtStars = (n: number | null | undefined) =>
  n == null || Number(n) === 0 ? "—" : Number(n).toFixed(2);

type Phrase = { phrase: string; occurrences: number; distinct_users: number };
type Vehicle = { model_year: number | null; make: string; model: string; trim_name: string; profile_count: number; distinct_users: number };
type CreditRow = { make: string; model: string; user_count: number; avg_credit_score: number; min_credit_score: number; max_credit_score: number };
type OTDRow = { make: string; model: string; scenario_count: number; distinct_users: number; avg_selling_price: number; avg_otd_price: number; avg_trade_in: number; avg_doc_fee: number; avg_tax_rate: number };
type DealRow = { acquisition_type: string; deal_count: number; distinct_users: number; avg_monthly_payment: number; avg_total_cost: number; avg_finance_apr: number; avg_finance_term_months: number; avg_finance_down_payment: number; avg_lease_term_months: number; avg_lease_due_at_signing: number };
type DealerRow = { dealership_name: string; location: string; lookup_count: number; distinct_users: number; avg_overall: number; avg_google: number; avg_cars_com: number; avg_autotrader: number; avg_edmunds: number; avg_caredge: number; last_seen: string };
type GapRow = { phrase: string; occurrences: number; distinct_users: number };
type IncentiveTrendRow = { make: string; model: string; snapshot_count: number; distinct_users: number; avg_finance_offers: number; avg_cash_offers: number; avg_lease_offers: number; avg_total_offers: number; last_snapshot: string };

const scoreTier = (s: number) => {
  if (s >= 780) return { label: "Super Prime", color: "bg-emerald-100 text-emerald-800" };
  if (s >= 720) return { label: "Prime", color: "bg-green-100 text-green-800" };
  if (s >= 660) return { label: "Near Prime", color: "bg-blue-100 text-blue-800" };
  if (s >= 600) return { label: "Subprime", color: "bg-amber-100 text-amber-800" };
  return { label: "Deep Subprime", color: "bg-red-100 text-red-800" };
};

const AdminAnalytics = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const { toast } = useToast();

  const [phraseDays, setPhraseDays] = useState("30");
  const [vehicleDays, setVehicleDays] = useState("90");
  const [condition, setCondition] = useState<string>("all");
  const [acquisition, setAcquisition] = useState<string>("all");
  const [creditDays, setCreditDays] = useState("180");
  const [otdDays, setOtdDays] = useState("180");
  const [dealDays, setDealDays] = useState("180");
  const [dealerDays, setDealerDays] = useState("180");
  const [gapDays, setGapDays] = useState("60");
  const [incentiveDays, setIncentiveDays] = useState("180");

  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [credit, setCredit] = useState<CreditRow[]>([]);
  const [otd, setOtd] = useState<OTDRow[]>([]);
  const [deals, setDeals] = useState<DealRow[]>([]);
  const [dealers, setDealers] = useState<DealerRow[]>([]);
  const [gaps, setGaps] = useState<GapRow[]>([]);
  const [incentives, setIncentives] = useState<IncentiveTrendRow[]>([]);
  const [loadingPhrases, setLoadingPhrases] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [loadingCredit, setLoadingCredit] = useState(false);
  const [loadingOtd, setLoadingOtd] = useState(false);
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [loadingDealers, setLoadingDealers] = useState(false);
  const [loadingGaps, setLoadingGaps] = useState(false);
  const [loadingIncentives, setLoadingIncentives] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate("/sign-in", { replace: true });
    if (!adminLoading && user && !isAdmin) navigate("/daashboard");
  }, [user, isAdmin, authLoading, adminLoading, navigate]);

  const loadPhrases = async () => {
    setLoadingPhrases(true);
    const { data, error } = await supabase.rpc("admin_analytics_top_phrases", {
      _days: parseInt(phraseDays),
      _min_words: 2,
      _max_words: 3,
      _limit: 50,
    });
    if (error) toast({ title: "Failed to load phrases", description: error.message, variant: "destructive" });
    else setPhrases((data as Phrase[]) || []);
    setLoadingPhrases(false);
  };

  const loadVehicles = async () => {
    setLoadingVehicles(true);
    const { data, error } = await supabase.rpc("admin_analytics_top_vehicles", {
      _days: parseInt(vehicleDays),
      _condition: condition === "all" ? null : condition,
      _acquisition: acquisition === "all" ? null : acquisition,
      _limit: 50,
    });
    if (error) toast({ title: "Failed to load vehicles", description: error.message, variant: "destructive" });
    else setVehicles((data as Vehicle[]) || []);
    setLoadingVehicles(false);
  };

  const loadCredit = async () => {
    setLoadingCredit(true);
    const { data, error } = await supabase.rpc("admin_analytics_credit_by_vehicle", {
      _days: parseInt(creditDays),
      _min_sample: 5,
      _limit: 50,
    });
    if (error) toast({ title: "Failed to load credit correlation", description: error.message, variant: "destructive" });
    else setCredit((data as CreditRow[]) || []);
    setLoadingCredit(false);
  };

  const loadOtd = async () => {
    setLoadingOtd(true);
    const { data, error } = await supabase.rpc("admin_analytics_otd_by_vehicle", {
      _days: parseInt(otdDays), _min_sample: 3, _limit: 50,
    });
    if (error) toast({ title: "Failed to load OTD metrics", description: error.message, variant: "destructive" });
    else setOtd((data as OTDRow[]) || []);
    setLoadingOtd(false);
  };

  const loadDeals = async () => {
    setLoadingDeals(true);
    const { data, error } = await supabase.rpc("admin_analytics_deal_metrics", {
      _days: parseInt(dealDays), _min_sample: 3, _limit: 50,
    });
    if (error) toast({ title: "Failed to load deal metrics", description: error.message, variant: "destructive" });
    else setDeals((data as DealRow[]) || []);
    setLoadingDeals(false);
  };

  const loadDealers = async () => {
    setLoadingDealers(true);
    const { data, error } = await supabase.rpc("admin_analytics_dealership_reputation", {
      _days: parseInt(dealerDays), _min_sample: 2, _limit: 50,
    });
    if (error) toast({ title: "Failed to load dealership reputation", description: error.message, variant: "destructive" });
    else setDealers((data as DealerRow[]) || []);
    setLoadingDealers(false);
  };

  const loadGaps = async () => {
    setLoadingGaps(true);
    const { data, error } = await supabase.rpc("admin_analytics_content_gaps", {
      _days: parseInt(gapDays),
      _known_terms: KNOWN_TOPIC_TERMS,
      _min_words: 2,
      _max_words: 3,
      _min_occurrences: 3,
      _limit: 60,
    });
    if (error) toast({ title: "Failed to load content gaps", description: error.message, variant: "destructive" });
    else setGaps((data as GapRow[]) || []);
    setLoadingGaps(false);
  };

  const loadIncentives = async () => {
    setLoadingIncentives(true);
    const { data, error } = await supabase.rpc("admin_analytics_incentive_trends", {
      _days: parseInt(incentiveDays), _min_sample: 2, _limit: 50,
    });
    if (error) toast({ title: "Failed to load incentive trends", description: error.message, variant: "destructive" });
    else setIncentives((data as IncentiveTrendRow[]) || []);
    setLoadingIncentives(false);
  };

  useEffect(() => {
    if (isAdmin) {
      loadPhrases();
      loadVehicles();
      loadCredit();
      loadOtd();
      loadDeals();
      loadDealers();
      loadGaps();
      loadIncentives();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  return (
    <AdaptiveLayout>
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Analytics</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Aggregate-only insights. Individual users are never shown.
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5" /> Admin only · min sample 5
          </Badge>
        </div>

        {/* Phrases */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  daash Conversation Phrases
                </CardTitle>
                <CardDescription>
                  Top 2–3 word phrases users type to daash. Stopword-filtered. Min 2 occurrences.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={phraseDays} onValueChange={setPhraseDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadPhrases} disabled={loadingPhrases}>
                  {loadingPhrases ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {phrases.length === 0 && !loadingPhrases ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No phrases in this window yet.</p>
            ) : (
              <div className="rounded-md border max-h-96 overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Phrase</TableHead>
                      <TableHead className="text-right w-28">Occurrences</TableHead>
                      <TableHead className="text-right w-28">Users</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {phrases.map((p) => (
                      <TableRow key={p.phrase}>
                        <TableCell className="font-medium">{p.phrase}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.occurrences}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{p.distinct_users}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vehicles */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5 text-primary" />
                  Top Researched Vehicles
                </CardTitle>
                <CardDescription>
                  Year / Make / Model / Trim across all user vehicle profiles.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Condition" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All conditions</SelectItem>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Pre-Owned">Pre-Owned</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={acquisition} onValueChange={setAcquisition}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Acquisition" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="lease">Lease</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={vehicleDays} onValueChange={setVehicleDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadVehicles} disabled={loadingVehicles}>
                  {loadingVehicles ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {vehicles.length === 0 && !loadingVehicles ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No vehicles in this window.</p>
            ) : (
              <div className="rounded-md border max-h-96 overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead className="w-16">Year</TableHead>
                      <TableHead>Make</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Trim</TableHead>
                      <TableHead className="text-right w-24">Profiles</TableHead>
                      <TableHead className="text-right w-24">Users</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehicles.map((v, i) => (
                      <TableRow key={`${v.model_year}-${v.make}-${v.model}-${v.trim_name}-${i}`}>
                        <TableCell className="tabular-nums">{v.model_year ?? "—"}</TableCell>
                        <TableCell className="font-medium">{v.make}</TableCell>
                        <TableCell>{v.model}</TableCell>
                        <TableCell className="text-muted-foreground">{v.trim_name}</TableCell>
                        <TableCell className="text-right tabular-nums">{v.profile_count}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{v.distinct_users}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Credit × Vehicle */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Credit Score × Vehicle
                </CardTitle>
                <CardDescription>
                  Average latest credit score per Make/Model. Groups with fewer than 5 users are hidden.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={creditDays} onValueChange={setCreditDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                    <SelectItem value="1095">Last 3 years</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadCredit} disabled={loadingCredit}>
                  {loadingCredit ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {credit.length === 0 && !loadingCredit ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Not enough data yet. Each Make/Model needs at least 5 users with a credit score entry.
              </p>
            ) : (
              <div className="rounded-md border max-h-96 overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Make</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead className="text-right w-20">Users</TableHead>
                      <TableHead className="text-right w-24">Avg</TableHead>
                      <TableHead>Tier</TableHead>
                      <TableHead className="text-right w-28">Range</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {credit.map((r, i) => {
                      const tier = scoreTier(Number(r.avg_credit_score));
                      return (
                        <TableRow key={`${r.make}-${r.model}-${i}`}>
                          <TableCell className="font-medium">{r.make}</TableCell>
                          <TableCell>{r.model}</TableCell>
                          <TableCell className="text-right tabular-nums">{r.user_count}</TableCell>
                          <TableCell className="text-right tabular-nums font-semibold">{r.avg_credit_score}</TableCell>
                          <TableCell>
                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${tier.color}`}>
                              {tier.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-right tabular-nums text-muted-foreground text-xs">
                            {r.min_credit_score}–{r.max_credit_score}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* OTD by Vehicle */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  OTD Pricing by Vehicle
                </CardTitle>
                <CardDescription>
                  Aggregated selling price, estimated out-the-door total, trade-in, doc fee, and tax rate from saved OTD scenarios.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={otdDays} onValueChange={setOtdDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadOtd} disabled={loadingOtd}>
                  {loadingOtd ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {otd.length === 0 && !loadingOtd ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Not enough OTD scenarios yet. Each Make/Model needs at least 3 scenarios.
              </p>
            ) : (
              <div className="rounded-md border max-h-96 overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Make</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead className="text-right w-20">Scenarios</TableHead>
                      <TableHead className="text-right w-20">Users</TableHead>
                      <TableHead className="text-right">Avg Sell</TableHead>
                      <TableHead className="text-right">Avg OTD</TableHead>
                      <TableHead className="text-right">Avg Trade</TableHead>
                      <TableHead className="text-right">Avg Doc</TableHead>
                      <TableHead className="text-right w-20">Avg Tax</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {otd.map((r, i) => (
                      <TableRow key={`${r.make}-${r.model}-${i}`}>
                        <TableCell className="font-medium">{r.make}</TableCell>
                        <TableCell>{r.model}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.scenario_count}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{r.distinct_users}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtUSD(r.avg_selling_price)}</TableCell>
                        <TableCell className="text-right tabular-nums font-semibold">{fmtUSD(r.avg_otd_price)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{fmtUSD(r.avg_trade_in)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{fmtUSD(r.avg_doc_fee)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNum(r.avg_tax_rate, 2)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Deal Metrics */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Handshake className="h-5 w-5 text-primary" />
                  Deal Metrics by Acquisition Type
                </CardTitle>
                <CardDescription>
                  Average monthly payment, total cost, and finance/lease terms from saved deals.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={dealDays} onValueChange={setDealDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadDeals} disabled={loadingDeals}>
                  {loadingDeals ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {deals.length === 0 && !loadingDeals ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Not enough deals in this window.</p>
            ) : (
              <div className="rounded-md border overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right w-20">Deals</TableHead>
                      <TableHead className="text-right w-20">Users</TableHead>
                      <TableHead className="text-right">Avg Monthly</TableHead>
                      <TableHead className="text-right">Avg Total</TableHead>
                      <TableHead className="text-right">Avg APR</TableHead>
                      <TableHead className="text-right">Fin Term</TableHead>
                      <TableHead className="text-right">Fin Down</TableHead>
                      <TableHead className="text-right">Lease Term</TableHead>
                      <TableHead className="text-right">Lease DAS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deals.map((r) => (
                      <TableRow key={r.acquisition_type}>
                        <TableCell><Badge variant="outline" className="capitalize">{r.acquisition_type}</Badge></TableCell>
                        <TableCell className="text-right tabular-nums">{r.deal_count}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{r.distinct_users}</TableCell>
                        <TableCell className="text-right tabular-nums font-semibold">{fmtUSD(r.avg_monthly_payment)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtUSD(r.avg_total_cost)}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.avg_finance_apr ? `${fmtNum(r.avg_finance_apr, 2)}%` : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.avg_finance_term_months ? `${fmtNum(r.avg_finance_term_months, 0)} mo` : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtUSD(r.avg_finance_down_payment)}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.avg_lease_term_months ? `${fmtNum(r.avg_lease_term_months, 0)} mo` : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtUSD(r.avg_lease_due_at_signing)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dealership Reputation */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Dealership Reputation
                </CardTitle>
                <CardDescription>
                  Most looked-up dealerships across users with average ratings by platform. Groups with fewer than 2 lookups are hidden.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={dealerDays} onValueChange={setDealerDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadDealers} disabled={loadingDealers}>
                  {loadingDealers ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {dealers.length === 0 && !loadingDealers ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No dealership reputation data yet. Users need to run the Dealer Sentiment lookup.
              </p>
            ) : (
              <div className="rounded-md border max-h-[32rem] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Dealership</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right w-20">Lookups</TableHead>
                      <TableHead className="text-right w-20">Users</TableHead>
                      <TableHead className="text-right w-20">Overall</TableHead>
                      <TableHead className="text-right w-20">Google</TableHead>
                      <TableHead className="text-right w-20">Cars</TableHead>
                      <TableHead className="text-right w-20">AT</TableHead>
                      <TableHead className="text-right w-20">Edmunds</TableHead>
                      <TableHead className="text-right w-20">CarEdge</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dealers.map((r, i) => (
                      <TableRow key={`${r.dealership_name}-${i}`}>
                        <TableCell className="font-medium">{r.dealership_name}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{r.location}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.lookup_count}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{r.distinct_users}</TableCell>
                        <TableCell className="text-right tabular-nums font-semibold">
                          <span className="inline-flex items-center gap-1 justify-end">
                            {r.avg_overall ? <Star className="h-3 w-3 text-amber-500 fill-amber-500" /> : null}
                            {fmtStars(r.avg_overall)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{fmtStars(r.avg_google)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtStars(r.avg_cars_com)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtStars(r.avg_autotrader)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtStars(r.avg_edmunds)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtStars(r.avg_caredge)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Content Gaps */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-primary" />
                  Content Gap Analysis
                </CardTitle>
                <CardDescription>
                  Top daash phrases with no overlap with existing Knowledge Base topic titles or slugs. Candidate topics to write.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={gapDays} onValueChange={setGapDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="60">Last 60 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadGaps} disabled={loadingGaps}>
                  {loadingGaps ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {gaps.length === 0 && !loadingGaps ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No uncovered phrases in this window. Either the Knowledge Base covers what users are asking, or there isn't enough daash traffic yet.
              </p>
            ) : (
              <div className="rounded-md border max-h-[32rem] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Uncovered Phrase</TableHead>
                      <TableHead className="text-right w-28">Occurrences</TableHead>
                      <TableHead className="text-right w-28">Users</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gaps.map((g) => (
                      <TableRow key={g.phrase}>
                        <TableCell className="font-medium">{g.phrase}</TableCell>
                        <TableCell className="text-right tabular-nums">{g.occurrences}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{g.distinct_users}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Incentive Snapshot Trends */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-primary" />
                  Incentive Snapshot Trends
                </CardTitle>
                <CardDescription>
                  Aggregated saved incentive snapshots per Make/Model — how many offers users are seeing on average.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={incentiveDays} onValueChange={setIncentiveDays}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="180">Last 180 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={loadIncentives} disabled={loadingIncentives}>
                  {loadingIncentives ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {incentives.length === 0 && !loadingIncentives ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No incentive snapshots saved yet in this window (min 2 per Make/Model).
              </p>
            ) : (
              <div className="rounded-md border max-h-[32rem] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Make</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead className="text-right w-20">Snaps</TableHead>
                      <TableHead className="text-right w-20">Users</TableHead>
                      <TableHead className="text-right w-24">Finance</TableHead>
                      <TableHead className="text-right w-24">Cash</TableHead>
                      <TableHead className="text-right w-24">Lease</TableHead>
                      <TableHead className="text-right w-24">Total</TableHead>
                      <TableHead className="text-right w-32">Last Snapshot</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {incentives.map((r, i) => (
                      <TableRow key={`${r.make}-${r.model}-${i}`}>
                        <TableCell className="font-medium">{r.make}</TableCell>
                        <TableCell>{r.model}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.snapshot_count}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">{r.distinct_users}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNum(r.avg_finance_offers, 2)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNum(r.avg_cash_offers, 2)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNum(r.avg_lease_offers, 2)}</TableCell>
                        <TableCell className="text-right tabular-nums font-semibold">{fmtNum(r.avg_total_offers, 2)}</TableCell>
                        <TableCell className="text-right tabular-nums text-xs text-muted-foreground">
                          {r.last_snapshot ? new Date(r.last_snapshot).toLocaleDateString() : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdaptiveLayout>
  );
};

export default AdminAnalytics;
