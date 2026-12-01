import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, ShieldCheck } from "lucide-react";

export const BETA_NDA_TEXT = `By checking this box, I agree to keep confidential all non-public information about daashboard — including features, UI, roadmap, pricing strategy, methodology, and any bugs or beta content — during and after the beta program. I will not screenshot, record, share, resell, or reverse engineer daashboard, and I will not use anything I learn to build or advise a competing product. I understand access is a revocable, personal license granted at daashboard's discretion.`;

interface BetaApplicationFormProps {
  trigger: React.ReactNode;
}

export function BetaApplicationForm({ trigger }: BetaApplicationFormProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [purchaseTimeline, setPurchaseTimeline] = useState("");
  const [worksForDealership, setWorksForDealership] = useState(false);
  const [worksForCompetitor, setWorksForCompetitor] = useState(false);
  const [competitorDetails, setCompetitorDetails] = useState("");
  const [ndaAgreed, setNdaAgreed] = useState(false);

  const reset = () => {
    setName(""); setEmail(""); setPurchaseTimeline("");
    setWorksForDealership(false); setWorksForCompetitor(false);
    setCompetitorDetails(""); setNdaAgreed(false);
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaAgreed) {
      toast({ title: "NDA required", description: "Please agree to the beta NDA to apply.", variant: "destructive" });
      return;
    }
    if (!name.trim() || !email.trim() || !purchaseTimeline) {
      toast({ title: "Missing info", description: "Name, email, and purchase timeline are required.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("beta_applications").insert({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      use_case: "",
      purchase_timeline: purchaseTimeline,
      works_for_dealership: worksForDealership,
      works_for_competitor: worksForCompetitor,
      competitor_details: competitorDetails.trim() || null,
      nda_agreed: true,
      nda_agreed_at: new Date().toISOString(),
    });
    setSubmitting(false);
    if (error) {
      toast({ title: "Could not submit", description: error.message, variant: "destructive" });
      return;
    }
    setSubmitted(true);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
            <DialogTitle>Application received</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Thanks, {name.split(" ")[0]}. We review every application by hand to keep the beta tight. If you're a fit, you'll get a beta access token by email.
            </p>
            <Button onClick={() => setOpen(false)} className="mt-4">Close</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Apply for the daashboard private beta</DialogTitle>
              <DialogDescription>
                Beta seats are limited and manually reviewed. Tell us who you are and what you're shopping for.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ba-name">Full name *</Label>
                  <Input id="ba-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ba-email">Email *</Label>
                  <Input id="ba-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ba-timeline">How soon do you plan to purchase or lease a vehicle? *</Label>
                <select
                  id="ba-timeline"
                  value={purchaseTimeline}
                  onChange={(e) => setPurchaseTimeline(e.target.value)}
                  required
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">Select a timeframe…</option>
                  <option value="within_2_weeks">Within 2 weeks</option>
                  <option value="within_1_month">Within 1 month</option>
                  <option value="1_to_3_months">1–3 months</option>
                  <option value="3_to_6_months">3–6 months</option>
                  <option value="6_to_12_months">6–12 months</option>
                  <option value="just_researching">Just researching</option>
                </select>
              </div>



              {/* Vetting */}
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-3">
                <p className="text-xs font-semibold text-amber-900 uppercase tracking-wide">Quick screening</p>
                <label className="flex items-start gap-2 text-sm text-slate-800">
                  <Checkbox
                    checked={worksForDealership}
                    onCheckedChange={(v) => setWorksForDealership(!!v)}
                    className="mt-0.5"
                  />
                  <span>I work for, own, or consult with an auto dealership, dealer group, or F&amp;I office.</span>
                </label>
                <label className="flex items-start gap-2 text-sm text-slate-800">
                  <Checkbox
                    checked={worksForCompetitor}
                    onCheckedChange={(v) => setWorksForCompetitor(!!v)}
                    className="mt-0.5"
                  />
                  <span>I work on a product that competes with daashboard (car-buying tools, dealer pricing tools, auto marketplaces, etc.).</span>
                </label>
                {(worksForDealership || worksForCompetitor) && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ba-comp" className="text-xs">Please tell us more (required if you checked either box above)</Label>
                    <Textarea
                      id="ba-comp"
                      value={competitorDetails}
                      onChange={(e) => setCompetitorDetails(e.target.value)}
                      rows={2}
                      maxLength={500}
                      placeholder="Company name and your role."
                    />
                  </div>
                )}
              </div>

              {/* NDA */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                <div className="flex items-center gap-2 text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold">Beta NDA</p>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed max-h-32 overflow-y-auto">
                  {BETA_NDA_TEXT}
                </p>
                <label className="flex items-start gap-2 text-sm text-slate-900 pt-1">
                  <Checkbox
                    checked={ndaAgreed}
                    onCheckedChange={(v) => setNdaAgreed(!!v)}
                    className="mt-0.5"
                    required
                  />
                  <span>I have read and agree to the beta NDA above.</span>
                </label>
              </div>

              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting || !ndaAgreed}>
                  {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Submit application
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
