import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Check, CheckCircle2, Infinity as InfinityIcon, Loader2, Sparkles, Ticket } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { buildAuthPath, savePendingBetaIntent } from "@/lib/authNavigation";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { useLifetimePrice } from "@/hooks/useLifetimePrice";
import { toast } from "sonner";

const Upgrade = () => {
  const { user } = useAuth();
  const { getToken } = useClerkAuth();
  const { hasPurchased, loading: entitlementLoading } = useHasPurchased();
  const { priceLabel, loading: priceLoading, error: priceError } = useLifetimePrice();
  const navigate = useNavigate();
  const [betaToken, setBetaToken] = useState("");
  const [claimingBeta, setClaimingBeta] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  const handlePurchase = async () => {
    if (!user) {
      window.location.href = buildAuthPath("/sign-up", "/upgrade");
      return;
    }

    setPurchasing(true);
    try {
      const token = await getToken();
      const response = await fetch("/api/fn/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = (await response.json()) as {
        url?: string;
        alreadyEntitled?: boolean;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Unable to start checkout.");
      if (data.alreadyEntitled) {
        toast.success("You already have lifetime access.");
        navigate("/daashboard");
        return;
      }
      if (!data.url) throw new Error("Checkout did not return a payment link.");
      window.location.assign(data.url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to start checkout. Please try again.");
    } finally {
      setPurchasing(false);
    }
  };

  const handleClaimBeta = async () => {
    const token = betaToken.trim().toUpperCase();
    if (!token) {
      toast.error("Please enter your beta access token.");
      return;
    }

    if (!user) {
      if (!savePendingBetaIntent(token, "/upgrade")) {
        toast.error(
          "Your browser blocked the secure beta-token handoff. Enable session storage and try again.",
        );
        return;
      }
      window.location.href = buildAuthPath("/sign-up", "/upgrade");
      return;
    }

    setClaimingBeta(true);
    try {
      const { data, error } = await supabase.rpc("claim_beta_token", { _token: token });
      if (error) throw error;
      if (!data) {
        toast.error("Invalid or already claimed token. Please check and try again.");
        return;
      }
      toast.success("Beta access activated! Redirecting...");
      window.setTimeout(() => {
        window.location.href = "/daashboard";
      }, 1500);
    } catch (err) {
      console.error("Beta claim error:", err);
      toast.error("Failed to claim token. Please try again.");
    } finally {
      setClaimingBeta(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-8 text-white shadow-2xl sm:p-10">
            <div className="absolute top-0 right-0 h-40 w-40 bg-primary/30 blur-3xl pointer-events-none" />
            <div className="relative z-10 text-center">
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest mb-6">
                Lifetime access · launch offer
              </span>
              <h1 className="text-3xl font-bold font-display tracking-tight sm:text-4xl">
                Unlock daashboard
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Your car-buying command center for every deal — yours for life.
              </p>
              <div className="my-7">
                <div className="text-5xl font-bold font-display tracking-tighter">
                  {priceLoading ? <Loader2 className="mx-auto h-9 w-9 animate-spin text-primary" /> : priceLabel}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <InfinityIcon className="h-3.5 w-3.5" />
                  One payment. Yours forever.
                </div>
                {priceError && (
                  <p className="mt-2 text-xs text-amber-300">
                    Showing the standard price.
                  </p>
                )}
              </div>

              <ul className="my-8 space-y-3.5 text-left">
                {[
                  "Organize and compare every vehicle deal.",
                  "Save Out-the-Door scenarios and deal plans.",
                  "Track pricing, incentives, and dealer red flags.",
                ].map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3 text-sm text-slate-200">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>

              {hasPurchased && !entitlementLoading ? (
                <div className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/20 py-5 flex items-center justify-center gap-3 text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  Your account already has lifetime access
                </div>
              ) : (
                <>
                  <Button
                    onClick={() => void handlePurchase()}
                    disabled={purchasing || entitlementLoading || priceLoading}
                    size="lg"
                    className="w-full py-6 text-sm font-bold shadow-lg shadow-primary/30 sm:text-base"
                  >
                    {purchasing ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Redirecting to checkout…</>
                    ) : user ? (
                      <>Get lifetime access — {priceLabel}<ArrowRight className="ml-2 h-4 w-4" /></>
                    ) : (
                      <>Sign up to get lifetime access<ArrowRight className="ml-2 h-4 w-4" /></>
                    )}
                  </Button>
                  <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
                  <p className="text-sm font-medium text-slate-200">Have a beta access token?</p>
                  <div className="flex gap-2">
                    <Input
                      value={betaToken}
                      onChange={(event) => setBetaToken(event.target.value)}
                      placeholder="BETA-XXXX-XXXX-XXXX"
                      aria-label="Beta access token"
                      className="bg-white/10 border-white/20 text-center font-mono text-sm uppercase text-white placeholder:text-slate-500"
                    />
                    <Button
                      onClick={() => void handleClaimBeta()}
                      disabled={claimingBeta || entitlementLoading}
                      className="shrink-0 bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                    >
                      {claimingBeta ? <Loader2 className="h-4 w-4 animate-spin" /> : "Redeem"}
                    </Button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Have an invitation instead? Beta access remains available at no cost.
                  </p>
                  </div>
                </>
              )}

              <div className="mt-6 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest text-slate-500">
                <Sparkles className="h-3 w-3" />
                Secure Stripe checkout
                <span className="h-3 w-px bg-slate-700" />
                <Ticket className="h-3 w-3" />
                Beta tokens accepted
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Upgrade;