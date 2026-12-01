import { useEffect, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Shield, Brain, Eye, Sparkles, BookOpen, Calculator, Car, Target, MessageSquare, BarChart3, CheckCircle, AlertTriangle, DollarSign, Zap, Check, Ban, Infinity as InfinityIcon } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { SignupShowcase } from "@/components/marketing/SignupShowcase";
import { Footer } from "@/components/layout/Footer";
import { BetaApplicationForm } from "@/components/BetaApplicationForm";
import { useSiteSetting } from "@/hooks/useSiteSettings";
import { useAuth } from "@/hooks/useAuth";
import { calculateRoi, formatMoney, formatPercent } from "@/lib/pricing";
import { useLifetimePrice } from "@/hooks/useLifetimePrice";


const Index = () => {
  const { value: showSignupCard } = useSiteSetting<boolean>("show_signup_card", true);
  const { value: showBetaSignupCard } = useSiteSetting<boolean>("show_beta_signup_card", false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/daashboard", { replace: true });
    }
  }, [user, navigate]);

  const [expectedSavings, setExpectedSavings] = useState(1000);
  const { price: lifetimePrice, priceLabel } = useLifetimePrice();

  const { roiPercent, multiple } = calculateRoi(expectedSavings, lifetimePrice);
  const sampleRoi = calculateRoi(1000, lifetimePrice);

  const whyYouNeedIt = [
    {
      icon: AlertTriangle,
      title: "Dealers Count on You Being Unprepared",
      description: "The average car buyer overpays by thousands because they can't verify the numbers in real time. daashboard lets you run every scenario before you sit down."
    },
    {
      icon: Eye,
      title: "See Through the Four-Square",
      description: "Dealerships use the four-square worksheet to shuffle numbers and hide profit. When you can break down the out-the-door price yourself, their tactics lose all power."
    },
    {
      icon: DollarSign,
      title: "Know Your Budget Cold",
      description: "Don't let a finance manager tell you what you can afford. Set your own budget, compare monthly payments across deals, and never get pushed into a payment you'll regret."
    },
  ];

  const freeResources = [
    {
      icon: BookOpen,
      title: "Knowledge Base",
      description: "In-depth guides on credit scores, negotiation tactics, financing traps, and more — everything the dealer hopes you never learn.",
      link: "/knowledge"
    },
    {
      icon: Calculator,
      title: "Smart Calculators",
      description: "Affordability tools, interest rate comparisons, and out-the-door price calculators for all 50 states.",
      link: "/tools"
    },
  ];

  const segmentData = [
    { segment: "Compact Cars", avgPrice: 27440, percentage: 0.182 },
    { segment: "Subcompact SUVs", avgPrice: 30610, percentage: 0.163 },
    { segment: "Compact SUVs", avgPrice: 37050, percentage: 0.135 },
    { segment: "Midsize SUVs", avgPrice: 50180, percentage: 0.100 },
    { segment: "Full-Size Pickup Trucks", avgPrice: 65960, percentage: 0.076 },
  ];

  const comparisonRows = [
    { feature: "Add Vehicle Profiles", free: "1", premium: "Unlimited", tooltip: "Save as many vehicles as you want — every make, trim, and deal you consider in one workspace." },
    { feature: "Add Vehicle Details, Reviews & Notes", free: "check", premium: "check", tooltip: "Auto-fill specs from a listing URL, attach video reviews, and add private notes about the vehicle." },
    { feature: "Build Your Deal", free: "check", premium: "check", tooltip: "Build the full payment structure including price, trade-in, fees, taxes, and incentives." },
    { feature: "OTD Price Calculator", free: "Calculate Only", premium: "Save Your Scenarios", tooltip: "Preview the out-the-door price. Premium users can save multiple scenarios and compare side-by-side." },
    { feature: "VIN Price Tracker & Incentives", free: "—", premium: "check", tooltip: "Track real-time pricing history and search current manufacturer rebates and incentives by ZIP." },
    { feature: "Dealer Sentiment & Disclaimer Analyst", free: "—", premium: "check", tooltip: "Scan dealer ad disclaimers and reviews for hidden fees and red flags before you visit." },
  ];

  const renderComparisonCell = (value: string) =>
    value === "check" ? (
      <Check className="h-4 w-4 text-emerald-400 mx-auto" />
    ) : value === "—" ? (
      <Ban className="h-4 w-4 text-amber-400 mx-auto" />
    ) : (
      <span>{value}</span>
    );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">

      {/* Hero Section */}
      <section className="relative px-4 py-8 sm:py-12 md:py-16 overflow-hidden">
        <div className="absolute inset-0 gradient-mesh" />
        
        <div className="container mx-auto max-w-5xl relative z-10">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Your Auto Shopping Companion</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
              The Dealership Has a Playbook.
              <br />
              <span className="gradient-text">Now You Do Too.</span>
            </h1>

            <div className="mt-12 sm:mt-16">
              <SignupShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* Private Beta application card */}
      {showBetaSignupCard && (
        <section className="px-4 py-12 sm:py-16">
          <div className="container mx-auto max-w-3xl">
            <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-slate-900 via-slate-900 to-primary/20 p-6 sm:p-10 text-white shadow-xl">
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-4">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Private Beta — by invitation
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">
                  Help shape daashboard
                </h2>
                <p className="text-slate-200 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                  We're letting a small group of real car shoppers stress-test daashboard before public launch. Free access, direct line to the founder, and your feedback ships into the product.
                </p>
                <ul className="space-y-2 mb-8 text-sm sm:text-base text-slate-100">
                  <li className="flex items-start gap-2"><Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /> Full daashboard access, no card required</li>
                  <li className="flex items-start gap-2"><Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /> Shape the roadmap — features, tools</li>
                  <li className="flex items-start gap-2"><Check className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /> Every seat is manually reviewed to keep the room tight</li>
                </ul>

                {/* How Beta Access Works */}
                <div className="mb-8 rounded-2xl border border-white/10 bg-white/10 backdrop-blur-sm p-5 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    How Beta Access Works
                  </h3>
                  <ol className="space-y-3 text-sm sm:text-base text-slate-100">
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">1</span>
                      <span><strong className="text-white">Apply</strong> — Hit “Apply for the Private Beta” and fill out a quick form: your name, email, and how soon you’re looking to purchase or lease a vehicle.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">2</span>
                      <span><strong className="text-white">Sign the NDA</strong> — Give it a quick read and check the box. We’re still building, so we ask testers to keep early features under wraps.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">3</span>
                      <span><strong className="text-white">We review it</strong> — Every application gets a real human look (no bots). This isn’t instant and we’re keeping the group small on purpose.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">4</span>
                      <span><strong className="text-white">Get your token</strong> — If you’re in, we’ll email you a unique access code.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">5</span>
                      <span><strong className="text-white">Redeem it</strong> — Enter your code when you sign up (or on the Upgrade page if you’re already signed up). That unlocks full access — free, no payment needed.</span>
                    </li>
                  </ol>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <BetaApplicationForm
                    trigger={
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                        Apply for the Private Beta <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    }
                  />
                  <p className="text-sm font-semibold text-white drop-shadow-sm">Takes 2 minutes. Requires a short NDA.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* daashboard — Primary Conversion Section */}
      {showSignupCard && (
      <section className="relative px-4 py-16 sm:py-20 overflow-hidden">
        {/* Glowing background accent */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-primary/[0.04] blur-3xl" />
        </div>

        <div className="container mx-auto max-w-5xl relative z-10">
          {/* Section header — centered */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/30 rounded-full mb-6">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">daashboard</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4">
              Stop Guessing. <span className="gradient-text">Start Driving.</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
              Ditch the messy spreadsheets and fragmented folders. daashboard gives you the upper hand at the dealership.
            </p>
          </div>

          {/* Conversion card — Precision Mono dark navy */}
          <div className="max-w-lg mx-auto mb-12">
            <div className="relative bg-slate-900 rounded-2xl p-5 sm:p-8 md:p-10 text-white overflow-hidden shadow-2xl">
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
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  Your AI-powered command center for every car deal — for life.
                </p>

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

                <div className="flex items-baseline justify-center gap-3 mb-2">
                  <span className="text-6xl font-bold font-display tracking-tighter">{priceLabel}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary mb-8">
                  <InfinityIcon className="h-3.5 w-3.5" />
                  One payment. Yours forever.
                </div>

                <div className="mb-6">
                  {/* Desktop table */}
                  <div className="hidden sm:block overflow-hidden rounded-xl border border-white/10 bg-white/5">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/10 text-xs uppercase tracking-wider text-slate-300">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Feature</th>
                          <th className="px-3 py-2.5 font-semibold text-center">Free</th>
                          <th className="px-3 py-2.5 font-semibold text-center text-primary">Premium</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {comparisonRows.map((row) => (
                          <tr key={row.feature}>
                            <td className="px-3 py-2.5 text-slate-300">
                              {row.feature}
                            </td>
                            <td className="px-3 py-2.5 text-center text-slate-400">{renderComparisonCell(row.free)}</td>
                            <td className="px-3 py-2.5 text-center text-primary font-medium">{renderComparisonCell(row.premium)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile stacked cards */}
                  <div className="sm:hidden space-y-2">
                    {comparisonRows.map((row) => (
                      <div key={row.feature} className="rounded-lg border border-white/10 bg-white/5 p-3">
                        <div className="text-xs text-slate-300 mb-2">
                          {row.feature}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="rounded-md bg-white/5 p-2">
                            <div className="text-[9px] uppercase text-slate-500 mb-1">Free</div>
                            <div className="text-xs text-slate-400">{renderComparisonCell(row.free)}</div>
                          </div>
                          <div className="rounded-md bg-white/5 p-2">
                            <div className="text-[9px] uppercase text-primary mb-1">Premium</div>
                            <div className="text-xs text-primary font-medium">{renderComparisonCell(row.premium)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  asChild
                  size="lg"
                  className="w-full rounded-lg text-sm sm:text-base py-6 sm:py-7 font-bold shadow-lg shadow-primary/30 hover:scale-[1.02] transition-all duration-200"
                >
                  <Link to="/auth?mode=signup&redirect=/upgrade">
                    Claim Lifetime Access — {priceLabel}
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 ml-2 flex-shrink-0" />
                  </Link>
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
              </div>
            </div>
          </div>

          {/* Nominal cost — Midsize SUV spotlight */}
          <div className="max-w-2xl mx-auto mb-12 px-4">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-slate-900 text-white shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 blur-3xl pointer-events-none" />

              <div className="relative z-10 p-6 sm:p-8">
                <div className="text-center mb-8">
                  <span className="inline-block px-3 py-1 bg-white/10 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
                    Real-World Example
                  </span>
                  <h4 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
                    A Midsize SUV runs about <span className="gradient-text">$50,180</span>
                  </h4>
                  <p className="text-slate-400 text-sm mt-2">
                    daashboard is a rounding error at {priceLabel} one time.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Cost comparison */}
                  <div className="rounded-xl bg-white/5 border border-white/10 p-5 text-center">
                    <div className="text-xs uppercase tracking-widest text-slate-400 mb-3">
                      daashboard cost on a $50,180 SUV
                    </div>
                    <div className="text-5xl sm:text-6xl font-bold font-display tracking-tighter text-primary mb-2">
                      0.020%
                    </div>
                    <div className="text-sm text-slate-400">
                      of the average purchase price
                    </div>
                  </div>

                  {/* ROI math */}
                  <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                    <div className="text-xs uppercase tracking-widest text-slate-400 mb-4 text-center">
                      The math that matters
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">Investment</span>
                        <span className="font-semibold">{priceLabel}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">Typical Savings</span>
                        <span className="font-semibold text-emerald-400">$1,000</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">Net Profit</span>
                        <span className="font-semibold text-emerald-400">{formatMoney(sampleRoi.netGain)}</span>
                      </div>
                      <div className="h-px bg-white/10" />
                      <div className="flex justify-between items-center">
                        <span className="text-xs uppercase tracking-widest text-slate-400">ROI</span>
                        <span className="text-2xl font-bold font-display text-primary">{formatPercent(sampleRoi.roiPercent)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs uppercase tracking-widest text-slate-400">Multiple</span>
                        <span className="text-xl font-bold font-display text-emerald-400">{sampleRoi.multiple}x</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    You will likely save more, but for simplicity sake, let's say you save just <span className="text-primary font-semibold">$1,000</span> above standard rebates by organizing your car shopping with daashboard, you lock in a <span className="text-primary font-semibold">{formatPercent(sampleRoi.roiPercent)} ROI</span> on the one-time {priceLabel}.
                  </p>
                  <p className="text-xs text-slate-500 mt-3">
                    The $1,000 savings and {formatPercent(sampleRoi.roiPercent)} ROI figures are estimates for illustration and depend on your specific vehicle, deal, and shopping situation.
                  </p>
                </div>


                {/* Interactive ROI slider */}
                <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <label htmlFor="savings-slider" className="text-sm font-medium text-slate-300">
                      How much do you think you'll save?
                    </label>
                    <span className="text-base sm:text-lg font-bold font-display text-primary whitespace-nowrap">
                      ${expectedSavings.toLocaleString()}
                    </span>
                  </div>

                  <div className="relative mb-6">
                    <Slider
                      id="savings-slider"
                      min={500}
                      max={5000}
                      step={100}
                      value={[expectedSavings]}
                      onValueChange={(value) => setExpectedSavings(value[0])}
                      className="w-full"
                    />
                    {/* Step ticks and labels */}
                    <div className="relative mt-3 h-5">
                      {[
                        { value: 500, label: "Min $500", align: "start" },
                        { value: 2500, label: "$2.5k", align: "center" },
                        { value: 5000, label: "Max $5k", align: "end" },
                      ].map((step) => {
                        const percent = ((step.value - 500) / (5000 - 500)) * 100;
                        const alignClass =
                          step.align === "start"
                            ? "items-start -translate-x-0"
                            : step.align === "end"
                            ? "items-end -translate-x-full"
                            : "items-center -translate-x-1/2";
                        return (
                          <div
                            key={step.value}
                            className={`absolute top-0 flex flex-col ${alignClass}`}
                            style={{ left: `${percent}%` }}
                          >
                            <div className="w-px h-1.5 bg-white/20 mb-1" />
                            <span className="text-[10px] text-slate-400 whitespace-nowrap">{step.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="rounded-lg bg-white/5 border border-white/10 p-3 sm:p-4 text-center min-w-0 overflow-hidden">
                      <div className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-400 mb-1">ROI</div>
                      <div className="text-sm sm:text-base md:text-xl font-bold font-display text-primary whitespace-nowrap overflow-hidden text-ellipsis">
                        {roiPercent.toLocaleString()}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/5 border border-white/10 p-3 sm:p-4 text-center min-w-0 overflow-hidden">
                      <div className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-400 mb-1">Return Multiple</div>
                      <div className="text-sm sm:text-base md:text-xl font-bold font-display text-emerald-400 whitespace-nowrap overflow-hidden text-ellipsis">
                        {multiple.toLocaleString()}x
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conversion copywriting */}
          <div className="max-w-2xl mx-auto text-center mb-12 px-4">
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-4">
              The second largest purchase of your life shouldn’t live on a messy spreadsheet or unstructured AI chat thread.
            </p>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              You’re about to invest $30,000, $50,000, or even $65,000 into a new vehicle. A single overlooked dealer fee or impulse add-on can cost you thousands.
            </p>
            <p className="text-base sm:text-lg text-foreground leading-relaxed mt-4 font-medium">
              daashboard isn't a pricing engine or a market analyzer—it's a tactical shield. For {priceLabel}, literally less than a single tank of gas, daashboard ensures the second largest purchase of your life happens entirely on your terms, not the dealer's.
            </p>
            <p className="text-base sm:text-lg text-foreground leading-relaxed mt-4 font-medium">
              💰 Math Check
              <br /><br />
              “Is it worth the {priceLabel}?”
              <br /><br />
              Think of it this way: Dealerships make their biggest margins on doc fees, dealer add-on accessories, backend finance office products and marked-up finance rates. Slicing just one $1,000 out of your deal pays for daashboard {sampleRoi.multiple} times over.
            </p>
          </div>

          {/* Feature cards row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: MessageSquare, label: "Consult daash", desc: "AI-driven answers to tough car-buying questions." },
              { icon: Eye, label: "Expose Hidden Fees", desc: "Scan disclaimers for \"gotchas\" before you visit." },
              { icon: Calculator, label: "Audit the OTD Price", desc: "Enter offers and verify the dealer's math." },
              { icon: Target, label: "Centralize Everything", desc: "Your car shopping command center." },
            ].map((item, i) => (
              <div key={i} className="group p-5 rounded-xl bg-card/80 border border-border hover:border-primary/40 transition-all duration-300">
                <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{item.label}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}


      {/* Why You Need This */}
      <section className="px-4 py-12 sm:py-16 border-t border-border/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
              Why Shoppers <span className="gradient-text">Lose at the Dealership</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              The dealer's playbook relies on one thing: you not having your own. Here's what you're up against — and how daashboard flips the script.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyYouNeedIt.map((item, index) => (
              <div key={index} className="group p-8 bg-card border border-border rounded-lg card-hover-glow">
                <div className="h-14 w-14 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center mb-6 group-hover:glow-cyan transition-all">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Resources */}
      <section className="px-4 py-12 sm:py-16 border-t border-border/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
              Free Resources to <span className="gradient-text">Level the Playing Field</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Start learning the game before you spend a dime. Our Knowledge Base and Calculators are free — because every shopper deserves a fair shot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {freeResources.map((feature, index) => (
              <Link key={index} to={feature.link} className="group p-8 bg-card/50 border border-border rounded-lg card-hover-glow block">
                <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/10 group-hover:border-primary/30 border border-transparent transition-all">
                  <feature.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
