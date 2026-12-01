import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, Copy, Trash2, Building2, ShieldAlert, Mail } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from "@/components/ui/tabs";

interface BetaApplication {
  id: string;
  name: string;
  email: string;
  company: string | null;
  applicant_role: string | null;
  use_case: string;
  referral_source: string | null;
  works_for_dealership: boolean;
  works_for_competitor: boolean;
  competitor_details: string | null;
  nda_agreed: boolean;
  nda_agreed_at: string | null;
  status: string;
  review_notes: string | null;
  reviewed_at: string | null;
  issued_token_id: string | null;
  created_at: string;
  // resolved on the client:
  _issuedToken?: string | null;
}

export function BetaApplicationsManager() {
  const { toast } = useToast();
  const [apps, setApps] = useState<BetaApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const fetchApps = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("beta_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    const rows = (data || []) as BetaApplication[];
    // resolve issued tokens for approved apps
    const tokenIds = rows.map((r) => r.issued_token_id).filter((x): x is string => !!x);
    let tokenMap: Record<string, string> = {};
    if (tokenIds.length) {
      const { data: toks } = await supabase
        .from("beta_access_tokens")
        .select("id, token")
        .in("id", tokenIds);
      tokenMap = Object.fromEntries((toks || []).map((t: any) => [t.id, t.token]));
    }
    setApps(rows.map((r) => ({ ...r, _issuedToken: r.issued_token_id ? tokenMap[r.issued_token_id] : null })));
    setLoading(false);
  };

  useEffect(() => { fetchApps(); }, []);

  const approve = async (id: string) => {
    setBusyId(id);
    const { data, error } = await supabase.rpc("approve_beta_application", {
      _application_id: id,
      _notes: notesById[id] || null,
    });
    setBusyId(null);
    if (error) {
      toast({ title: "Approval failed", description: error.message, variant: "destructive" });
      return;
    }
    const token = (data as any)?.[0]?.token;
    if (token) {
      navigator.clipboard.writeText(token).catch(() => {});
      toast({ title: "Approved & token issued", description: `${token} copied to clipboard. Email it to the applicant.` });
    } else {
      toast({ title: "Approved" });
    }
    fetchApps();
  };

  const setStatus = async (id: string, status: "rejected" | "waitlisted" | "pending") => {
    setBusyId(id);
    const { error } = await supabase
      .from("beta_applications")
      .update({
        status,
        review_notes: notesById[id] || null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);
    setBusyId(null);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: `Marked ${status}` });
    fetchApps();
  };

  const deleteApp = async (id: string) => {
    const { error } = await supabase.from("beta_applications").delete().eq("id", id);
    if (error) { toast({ title: "Delete failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Deleted" });
    fetchApps();
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const buckets = {
    pending: apps.filter((a) => a.status === "pending"),
    approved: apps.filter((a) => a.status === "approved"),
    waitlisted: apps.filter((a) => a.status === "waitlisted"),
    rejected: apps.filter((a) => a.status === "rejected"),
  };

  const renderRow = (a: BetaApplication) => {
    const risk = a.works_for_dealership || a.works_for_competitor;
    return (
      <Card key={a.id} className={risk ? "border-amber-300" : ""}>
        <CardContent className="py-4 space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-slate-900">{a.name}</p>
                <a href={`mailto:${a.email}`} className="text-sm text-primary inline-flex items-center gap-1 hover:underline">
                  <Mail className="h-3 w-3" />{a.email}
                </a>
                {risk && (
                  <Badge variant="outline" className="border-amber-400 text-amber-700 bg-amber-50">
                    <ShieldAlert className="h-3 w-3 mr-1" /> Vet carefully
                  </Badge>
                )}
                {a.nda_agreed && (
                  <Badge variant="secondary" className="text-xs">NDA signed</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {[a.applicant_role, a.company].filter(Boolean).join(" @ ") || "No role/company"}
                {" · "}Applied {new Date(a.created_at).toLocaleDateString()}
                {a.referral_source ? ` · via ${a.referral_source}` : ""}
              </p>
            </div>
          </div>

          <div className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded p-3 whitespace-pre-wrap">
            {a.use_case}
          </div>

          {(a.works_for_dealership || a.works_for_competitor) && (
            <div className="text-xs bg-amber-50 border border-amber-200 rounded p-2 text-amber-900 space-y-1">
              {a.works_for_dealership && <p className="flex items-center gap-1"><Building2 className="h-3 w-3" />Discloses dealership affiliation</p>}
              {a.works_for_competitor && <p className="flex items-center gap-1"><ShieldAlert className="h-3 w-3" />Discloses competing product</p>}
              {a.competitor_details && <p className="pl-4">"{a.competitor_details}"</p>}
            </div>
          )}

          {a._issuedToken && (
            <div className="flex items-center gap-2 text-sm bg-emerald-50 border border-emerald-200 rounded p-2">
              <span className="text-emerald-900 font-medium">Issued token:</span>
              <code className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">{a._issuedToken}</code>
              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copy(a._issuedToken!, "Token")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          )}

          {a.status === "pending" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">Internal review notes (optional)</Label>
                <Textarea
                  rows={2}
                  value={notesById[a.id] || ""}
                  onChange={(e) => setNotesById((m) => ({ ...m, [a.id]: e.target.value }))}
                  placeholder="Reasoning for approval/rejection."
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button size="sm" onClick={() => approve(a.id)} disabled={busyId === a.id}>
                  {busyId === a.id ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
                  Approve &amp; issue token
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setStatus(a.id, "waitlisted")} disabled={busyId === a.id}>
                  Waitlist
                </Button>
                <Button size="sm" variant="outline" onClick={() => setStatus(a.id, "rejected")} disabled={busyId === a.id}>
                  <X className="h-3 w-3 mr-1" /> Reject
                </Button>
                <div className="ml-auto">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost" className="h-8 w-8"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete application?</AlertDialogTitle>
                        <AlertDialogDescription>This removes {a.name}'s application permanently.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteApp(a.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </>
          )}

          {a.status !== "pending" && (
            <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
              {a.review_notes && <span>Notes: "{a.review_notes}"</span>}
              {a.reviewed_at && <span>· Reviewed {new Date(a.reviewed_at).toLocaleDateString()}</span>}
              <div className="ml-auto flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => setStatus(a.id, "pending")}>Re-open</Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="icon" variant="ghost" className="h-7 w-7"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete application?</AlertDialogTitle>
                      <AlertDialogDescription>This removes {a.name}'s application permanently.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteApp(a.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3">
        {(["pending","approved","waitlisted","rejected"] as const).map((k) => (
          <Card key={k}>
            <CardContent className="pt-4 text-center">
              <p className="text-2xl font-bold">{buckets[k].length}</p>
              <p className="text-xs text-muted-foreground capitalize">{k}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({buckets.pending.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({buckets.approved.length})</TabsTrigger>
          <TabsTrigger value="waitlisted">Waitlisted ({buckets.waitlisted.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({buckets.rejected.length})</TabsTrigger>
        </TabsList>
        {(["pending","approved","waitlisted","rejected"] as const).map((k) => (
          <TabsContent key={k} value={k} className="space-y-3 mt-4">
            {buckets[k].length === 0 ? (
              <Card><CardContent className="py-8 text-center text-muted-foreground text-sm">No {k} applications.</CardContent></Card>
            ) : buckets[k].map(renderRow)}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
