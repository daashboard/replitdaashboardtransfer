import { useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Car, Target, Calculator, MessageSquare, Loader2, Ticket, ArrowRight, Shield, Infinity as InfinityIcon, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useLifetimePrice } from "@/hooks/useLifetimePrice";

const Upgrade = () => {
  const { user } = useAuth();
  const { priceLabel } = useLifetimePrice();
  const [loading, setLoading] = useState(false);
  const [betaToken, setBetaToken] = useState("");
  const [claimingBeta, setClaimingBeta] = useState(false);
  const [showBetaInput, setShowBetaInput] = useState(false);

  const features = [
    { icon: Car, text: "Unlimited vehicle profiles" },
    { icon: Target, text: "Build & compare deals side-by-side" },
    { icon: Calculator, text: "Out-the-Door (OTD) price scenario builder" },
    { icon: MessageSquare, text: "daash AI chat assistant" },
  ];

  const handlePurchase = async () => {
    if (!user) {
      window.location.href = "/auth?mode=signup";
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-payment");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (err: any) {
      console.error("Payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimBeta = async () => {
    if (!user) {
      window.location.href = "/auth?mode=signup&redirect=/upgrade";
      return;
    }

    if (!betaToken.trim()) {
      toast.error("Please enter your beta access token.");
      return;
    }

    setClaimingBeta(true);
    try {
      const { data, error } = await supabase.rpc("claim_beta_token", {
        _token: betaToken.trim().toUpperCase(),
        _user_id: user.id,
        _email: user.email || "",
      });

      if (error) throw error;

      if (data) {
        toast.success("Beta access activated! Redirecting...");
        setTimeout(() => {
          window.location.href = "/daashboard";
        }, 1500);
      } else {
        toast.error("Invalid or already claimed token. Please check and try again.");
      }
    } catch (err: any) {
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
          {/* Conversion card — matches homepage daashboard section */}
          <div className="relative bg-slate-900 rounded-2xl p-8 sm:p-10 text-white overflow-hidden shadow-2xl">
            {/* Soft blue glow accent */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/30 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-primary/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 text-center">
              <span className="inline-block px-3 py-1 bg-white/10 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
                Lifetime Access · Launch Offer
              </span>
              <h3 className="text-3xl sm:text-4xl font-bold font-display tracking-tight mb-2">
                Unlock daashboard
              </h3>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                Your AI-powered command center for every car deal — for life.
              </p>

              <div className="flex items-baseline justify-center gap-3 mb-2">
                <span className="text-6xl font-bold font-display tracking-tighter">{priceLabel}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary mb-8">
                <InfinityIcon className="h-3.5 w-3.5" />
                One payment. Yours forever.
              </div>

              <ul className="space-y-3.5 text-left mb-8">
                {[
                  "Take the driver’s seat.",
                  "Expose hidden dealer fees.",
                  "Drive home with zero regrets.",
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-white" strokeWidth={3} />
                    </div>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={handlePurchase}
                disabled={loading}
                size="lg"
                className="w-full rounded-lg text-sm sm:text-base py-6 sm:py-7 font-bold shadow-lg shadow-primary/30 hover:scale-[1.02] transition-all duration-200"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Redirecting to checkout...
                  </>
                ) : user ? (
                  <>
                    Claim Lifetime Access — {priceLabel}
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 ml-2 flex-shrink-0" />
                  </>
                ) : (
                  <Link to="/auth?mode=signup&redirect=/upgrade" className="flex items-center justify-center">
                    Claim Lifetime Access — {priceLabel}
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 ml-2 flex-shrink-0" />
                  </Link>
                )}
              </Button>

              <div className="mt-6 flex items-center justify-center gap-4 text-[10px] text-slate-500 uppercase tracking-widest">
                <span className="flex items-center gap-1.5">
                  <Shield className="h-3 w-3" />
                  Stripe Secured
                </span>
                <span className="h-3 w-px bg-slate-700" />
                <span>No Subscription</span>
                <span className="h-3 w-px bg-slate-700" />
                <span>Instant Access</span>
              </div>

              {/* Beta Token Section */}
              <div className="mt-6 border-t border-white/10 pt-4">
                {!showBetaInput ? (
                  <button
                    onClick={() => setShowBetaInput(true)}
                    className="text-xs text-slate-400 hover:text-primary transition-colors flex items-center gap-1.5 mx-auto"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    Have a beta access token?
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-slate-200">Redeem Beta Access Token</p>
                    <div className="flex gap-2">
                      <Input
                        value={betaToken}
                        onChange={(e) => setBetaToken(e.target.value)}
                        placeholder="BETA-XXXX-XXXX-XXXX"
                        className="text-center font-mono text-sm uppercase bg-white/10 border-white/20 text-white placeholder:text-slate-500"
                      />
                      <Button
                        onClick={handleClaimBeta}
                        disabled={claimingBeta}
                        size="default"
                        variant="outline"
                        className="border-white/20 text-white hover:bg-white/10 hover:text-white"
                      >
                        {claimingBeta ? <Loader2 className="h-4 w-4 animate-spin" /> : "Redeem"}
                      </Button>
                    </div>
                  </div>
                )}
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
