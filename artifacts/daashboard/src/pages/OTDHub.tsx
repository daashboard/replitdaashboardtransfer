import { useRef } from "react";
import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { stateOTDPages } from "@/data/stateOTDContent";
import { Calculator, ArrowRight, MessageSquare, Eye, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";
import { ReadAloudButton } from "@/components/ReadAloudButton";

const faqs = [
  {
    q: "What is an out-the-door price?",
    a: "The out-the-door (OTD) price is the total amount you pay to drive a car off the dealership lot. It includes the vehicle's selling price plus all taxes, title fees, registration fees, documentation fees, and any dealer add-ons. The OTD price is the only number that matters when comparing deals — the sticker price alone doesn't tell the full story."
  },
  {
    q: "How do I calculate the out-the-door price of a car?",
    a: "To calculate the out-the-door price: start with the negotiated selling price, add your state's sales tax (applied to the selling price minus any trade-in credit in most states), then add documentation fees, title fees, registration fees, and any other dealer charges. Our state-specific calculators pre-load your state's tax rate and typical fee ranges to make this easy."
  },
  {
    q: "Why does the out-the-door price vary by state?",
    a: "Each state has different sales tax rates (ranging from 0% in states like Montana and Oregon to over 10% in some localities), different documentation fee limits, and different title and registration fee structures. Some states also tax trade-in credits differently. That's why we built a calculator for each of the 50 states."
  },
  {
    q: "What fees are included in the out-the-door price?",
    a: "Typical out-the-door fees include: state and local sales tax, documentation (doc) fee, title fee, registration fee, and sometimes an electronic filing fee. Dealer add-ons like VIN etching, fabric protection, or nitrogen-filled tires are also sometimes included but are usually negotiable."
  },
  {
    q: "Can I negotiate the out-the-door price?",
    a: "Yes! In fact, you should always negotiate based on the out-the-door (OTD) price rather than the monthly payment. Taxes and government fees are fixed, but the selling price, dealer add-ons, and the documentation fee (in most states) are all negotiable. Learn more in our guide on negotiation tactics."
  }
];

const OTDHub = () => {
  const readableRef = useRef<HTMLElement | null>(null) as React.RefObject<HTMLElement>;
  useSEO({
    title: "Out-the-Door Price Calculator by State | Average Auto Shopper",
    description: "Free out-the-door car price calculator for all 50 U.S. states. Calculate total cost including sales tax, doc fees, title, registration, trade-in credits, and dealer add-ons.",
    canonical: "https://averageautoshopper.com/calculators/out-the-door-price",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Out-the-Door Price Calculator",
        "url": "https://averageautoshopper.com/calculators/out-the-door-price",
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "Any",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "description": "Calculate the true out-the-door price of buying a car in any U.S. state, including sales tax, documentation fees, title, registration, and trade-in credits.",
        "publisher": { "@type": "Organization", "name": "Average Auto Shopper", "url": "https://averageautoshopper.com" }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(f => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a }
        }))
      }
    ]
  });

  const midpoint = Math.ceil(stateOTDPages.length / 2);
  const col1 = stateOTDPages.slice(0, midpoint);
  const col2 = stateOTDPages.slice(midpoint);

  return (
    <AdaptiveLayout>
      <main ref={readableRef} className="flex-1">
        {/* Hero */}
        <section className="border-b border-border/50 bg-card/30">
          <div className="container mx-auto px-4 py-12 sm:py-16 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-6">
              <Calculator className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Free Calculator</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              Out-the-Door Price Calculator
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-2">
              Calculate the <strong>true total cost</strong> of buying a car in your state — including sales tax, documentation fees, title, registration, and trade-in credits.
            </p>
            <p className="text-sm text-muted-foreground">
              Select your state below to get a calculator pre-loaded with your state's tax rate and fee structure.
            </p>
            <div className="mt-6 flex flex-col items-center gap-1" data-no-read>
              <ReadAloudButton
                containerRef={readableRef}
                label="Read this page aloud"
              />
              <p className="text-xs text-muted-foreground">Reads the entire page. Charts, tables, forms, calculators, and interactive controls are skipped.</p>
            </div>
          </div>
        </section>


        {/* What Is OTD Section */}
        <section className="container mx-auto px-4 py-10">
          <div className="max-w-3xl mx-auto border border-border bg-card rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-3">What Is an Out-the-Door (OTD) Price?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              The out-the-door (OTD) price is the <strong>total amount you'll pay</strong> to drive a vehicle off the lot — not just the sticker price. It includes the negotiated selling price, state and local sales tax, documentation fees, title and registration fees, and any dealer add-ons. The OTD price is the only number you should focus on when <Link to="/knowledge/negotiation-tactics" className="text-primary hover:underline">negotiating a car deal</Link>.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Pair this calculator with our <Link to="/tools/affordability" className="text-primary hover:underline">Affordability Calculator</Link> to make sure the total cost fits your budget, and our <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison</Link> to find the best financing option.
            </p>
          </div>
        </section>

        {/* State Directory */}
        <section className="container mx-auto px-4 py-10 sm:py-14">
          <h2 className="text-xl font-semibold mb-6">Choose Your State</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0">
            {[col1, col2].map((col, ci) => (
              <div key={ci}>
                {col.map((state) => (
                  <Link
                    key={state.abbreviation}
                    to={`/calculators/otd-price/${state.slug}`}
                    className="flex items-center justify-between py-3 px-3 -mx-3 rounded-lg hover:bg-accent/50 transition-colors group border-b border-border/30 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-muted-foreground w-6">{state.abbreviation}</span>
                      <span className="font-medium group-hover:text-primary transition-colors">{state.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{state.salesTaxRate}% tax</span>
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                    </div>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="container mx-auto px-4 py-10">
          <div className="max-w-3xl mx-auto border border-border bg-card rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <details key={i} className="group border-b border-border last:border-0 pb-4 last:pb-0">
                  <summary className="font-medium cursor-pointer list-none flex items-start justify-between gap-2 text-sm sm:text-base">
                    <span>{faq.q}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Related Tools */}
        <section className="container mx-auto px-4 pb-10">
          <div className="max-w-3xl mx-auto border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">Related Tools & Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/tools/affordability" className="text-primary hover:underline">Car Affordability Calculator</Link> — Make sure you can afford the out-the-door price
              </li>
              <li>
                <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison</Link> — Find the best financing option
              </li>
              <li>
                <Link to="/glossary" className="text-primary hover:underline">Auto Shopping Glossary</Link> — Out-the-door, MSRP, doc fee, and more
              </li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-primary/20">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-primary/5 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent" />
          <div className="container mx-auto px-4 py-14 text-center relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Stop Guessing. Start Driving.</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Ditch the messy spreadsheets and fragmented folders. daashboard gives you the upper hand at the dealership:
            </p>
            <ul className="text-left max-w-md mx-auto space-y-3 mb-8">
              <li className="flex items-start gap-3">
                <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm"><strong className="text-foreground">Consult daash:</strong> <span className="text-muted-foreground">Get instant, AI-driven answers to tough car-buying questions.</span></span>
              </li>
              <li className="flex items-start gap-3">
                <Eye className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm"><strong className="text-foreground">Expose Hidden Fees:</strong> <span className="text-muted-foreground">Automatically scan disclaimers for "gotchas" before you visit.</span></span>
              </li>
              <li className="flex items-start gap-3">
                <Calculator className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm"><strong className="text-foreground">Audit the OTD:</strong> <span className="text-muted-foreground">Save, compare, and verify the dealer's math on any offer.</span></span>
              </li>
              <li className="flex items-start gap-3">
                <Target className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm"><strong className="text-foreground">Centralize Everything:</strong> <span className="text-muted-foreground">daashboard, the sleek solution.</span></span>
              </li>
            </ul>
            <Button asChild size="lg" className="glow-cyan text-base px-10 py-3 h-auto">
              <Link to="/sign-up?redirect=%2Fupgrade">Sign Up Today</Link>
            </Button>
          </div>
        </section>
      </main>
    </AdaptiveLayout>
  );
};

export default OTDHub;
