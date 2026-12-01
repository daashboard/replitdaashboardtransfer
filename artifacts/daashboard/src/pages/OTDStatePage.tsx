import { useParams, Link, Navigate } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { getStateBySlug, stateOTDPages } from "@/data/stateOTDContent";
import { PublicOTDCalculator, type PublicOTDCalculatorHandle } from "@/components/calculators/PublicOTDCalculator";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calculator, Info, MessageSquare, Eye, Target, LockKeyhole } from "lucide-react";
import { useEffect, useRef } from "react";
import { ReadAloudButton } from "@/components/ReadAloudButton";

const OTDStatePage = () => {
  const { stateSlug } = useParams<{ stateSlug: string }>();
  const state = stateSlug ? getStateBySlug(stateSlug) : undefined;
  const readableRef = useRef<HTMLElement | null>(null) as React.RefObject<HTMLElement>;
  const calculatorRef = useRef<PublicOTDCalculatorHandle>(null);

  useEffect(() => {
    if (state) {
      document.title = state.metaTitle;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", state.metaDescription);
    }
  }, [state]);

  if (!state) return <Navigate to="/calculators/out-the-door-price" replace />;

  return (
    <AdaptiveLayout>
      <main ref={readableRef} className="flex-1">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 pt-6">
          <Link to="/calculators/out-the-door-price" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="h-4 w-4" />
            All States
          </Link>
        </div>

        {/* Hero */}
        <section className="container mx-auto px-4 py-8 sm:py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-4">
            <Calculator className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">{state.abbreviation}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3">{state.h1}</h1>
          <p className="text-muted-foreground max-w-2xl">
            Estimate the total out-the-door (OTD) cost of buying a car in {state.name}. The calculator below is pre-loaded with {state.name}'s {state.salesTaxRate.toFixed(2)}% state sales tax rate.
          </p>
          <div className="mt-4 flex flex-col gap-1" data-no-read>
            <ReadAloudButton
              containerRef={readableRef}
              label="Read this page aloud"
            />
            <p className="text-xs text-muted-foreground">Reads the entire page. The calculator, tables, and interactive controls are skipped.</p>
          </div>

        </section>

        {/* Calculator + Content */}
        <section className="container mx-auto px-4 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Calculator */}
            <div className="lg:col-span-2">
              <PublicOTDCalculator
                ref={calculatorRef}
                stateName={state.name}
                defaultTaxRate={state.salesTaxRate}
                docFeeCap={state.docFeeCap}
                docFeeNote={state.docFeeNote}
                stateContent={state.content}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* State Info */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  {state.name} Car Buying Facts
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">State Sales Tax</span>
                    <span className="font-semibold">{state.salesTaxRate.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Doc Fee Cap</span>
                    <span className="font-semibold">
                      {state.docFeeCap !== null
                        ? `$${state.docFeeCap.toLocaleString()}`
                        : "No cap"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">{state.docFeeNote}</p>
                  <p className="text-xs text-muted-foreground/60 pt-2 border-t border-border/30 mt-2">Data last verified: March 2026</p>
                </div>
              </div>

              {/* SEO Content */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-lg font-semibold mb-3">
                  Buying a Car in {state.name}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {state.content}
                </p>
              </div>

              {/* CTA */}
              <div className="relative overflow-hidden rounded-xl border border-primary/20 p-6 text-center">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-primary/5 to-background" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent" />
                <div className="relative z-10">
                  <h3 className="font-semibold mb-2">Stop Guessing. Start Driving.</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Ditch the messy spreadsheets. daashboard gives you the upper hand:
                  </p>
                  <ul className="text-left space-y-2 mb-5">
                    <li className="flex items-start gap-2">
                      <MessageSquare className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs"><strong className="text-foreground">Consult daash:</strong> <span className="text-muted-foreground">AI-driven car-buying answers.</span></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Eye className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs"><strong className="text-foreground">Expose Hidden Fees:</strong> <span className="text-muted-foreground">Scan disclaimers for "gotchas."</span></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Calculator className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs"><strong className="text-foreground">Audit the OTD:</strong> <span className="text-muted-foreground">Verify the dealer's math.</span></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs"><strong className="text-foreground">Centralize Everything:</strong> <span className="text-muted-foreground">daashboard, the sleek solution.</span></span>
                    </li>
                  </ul>
                  <Button
                    onClick={() => calculatorRef.current?.savePendingAndRedirect()}
                    className="w-full glow-cyan text-base py-3 h-auto"
                  >
                    <LockKeyhole className="h-4 w-4" />
                    Upgrade to Premium to Save OTD Estimate
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </AdaptiveLayout>
  );
};

export default OTDStatePage;
