import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useSEO } from "@/hooks/useSEO";
import { TldrBlock, TopicFAQs } from "@/components/knowledge/KnowledgeTopicSEO";
import { ArrowLeft, Scale, Wallet, CreditCard, KeyRound, CheckCircle2 } from "lucide-react";

const faqs = [
  {
    q: "What actually defines a 'good' car deal?",
    a: "A good deal is one where the total ownership cost — payment, insurance, fuel, and maintenance — fits comfortably within your budget, and where every available incentive, rebate, and competitive rate has been applied. It's not about beating the salesperson; it's about a contract that serves your long-term financial goals."
  },
  {
    q: "Why do two people get different prices on the same car?",
    a: "Final price depends on creditworthiness, down payment, the time of month or year, the dealer's progress toward monthly sales objectives, and whether the store optimizes for gross profit per car or high sales volume. Identical cars routinely sell for very different out-the-door totals."
  },
  {
    q: "Should I put money down on a lease?",
    a: "No — keep it minimal or $0. If the vehicle is totaled or stolen, insurance pays the lease company and any cash you put down is gone forever. Lease cap cost reductions should come from loyalty, conquest, and manufacturer rebates, not your wallet."
  },
  {
    q: "How do I avoid paying above MSRP?",
    a: "Walk away. The free market only works when consumers refuse to pay markups. If a brand or dealership is gouging, the rules of supply and demand will eventually force discounts or discontinuation. Your best leverage is the willingness to buy a different vehicle from a different store."
  }
];

const pillars = [
  { icon: Wallet, title: "Cash Purchase", desc: "100% equity Day 1, no interest. Win condition: every retail rebate captured, zero forced add-ons, full transparency on doc fees." },
  { icon: CreditCard, title: "Financing (Loan)", desc: "Win condition: best APR for your credit tier (pre-approved from a credit union), healthy down payment, term ≤60 months, no payment packing." },
  { icon: KeyRound, title: "Leasing", desc: "Win condition: Buy Rate money factor, all cap cost reductions applied transparently, minimal-to-$0 drive-off, payment within budget." },
];

const matrix = [
  { pillar: "Incentives & Rebates", cash: "All eligible retail consumer cash and regional rebates captured.", finance: "Evaluated low-APR vs. cash rebate — whichever saves more over the term.", lease: "Cap Cost Reductions (loyalty, conquest, lease cash) fully applied to lower gross cap cost." },
  { pillar: "Cost of Capital", cash: "N/A — zero interest paid.", finance: "Secured the best competitive APR for your credit tier from an outside lender first.", lease: "Secured the 'Buy Rate' money factor from the captive lender with no dealer markup." },
  { pillar: "Dealership Add-Ons", cash: "$0 spent on forced add-ons (nitrogen, etching, fabric protection).", finance: "Same as cash. Zero add-ons unless they carry explicit subjective value to you.", lease: "Refused all back-end products that inflate the cap cost or monthly payment." },
  { pillar: "Equity & Down Payment", cash: "100% equity from Day 1. No risk of being underwater.", finance: "Supplied a comfortable down payment to counteract initial depreciation.", lease: "Minimal to $0 down. Protects your cash if the vehicle is totaled or stolen." },
  { pillar: "Monthly Payment", cash: "$0/month. Preserves monthly cash flow entirely.", finance: "Payment fits comfortably within budget without resorting to 72- or 84-month terms.", lease: "Lower monthly payment than financing for the same vehicle and term length." },
  { pillar: "Ownership Ecosystem", cash: "Insurance, fuel, maintenance, and repairs are your responsibility.", finance: "Same as cash, plus the cost of interest over the loan term.", lease: "Vehicle remains under factory warranty for the full lease term — fewer surprise repairs." },
];

const takeaways = [
  { t: "Budget Over Hype", d: "A deal is only 'good' if the monthly payment and total ownership ecosystem (insurance, fuel, maintenance) fit comfortably within your debt-to-income comfort zone." },
  { t: "Market Discipline", d: "Use the power of the free market. Walk away from any dealer charging above MSRP. When consumers refuse to pay markups, dealerships are forced to lower prices." },
  { t: "Framework Over Data", d: "Don't get bogged down chasing perfect pricing data. Use a structural companion like daashboard to map your pathway and protect your capital." },
];

const articleCopyClass = "max-w-none space-y-8 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2:not(:first-child)]:pt-8 [&>h3]:text-xl [&>h3]:font-semibold [&>h3:not(:first-child)]:pt-6 [&>p]:leading-8 [&>ul]:space-y-4 [&>ol]:space-y-4";

const WhatsAGoodDeal = () => {
  const canonical = "https://averageautoshopper.com/whats-a-good-deal";

  useSEO({
    title: "What's a Good Car Deal? The Subjective Value Matrix for Cash, Finance & Lease",
    description: "There's no universal 'good deal.' Use the Subjective Value Matrix to evaluate any car purchase across cash, financing, and leasing — and stop comparing yourself to strangers.",
    canonical,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "What Actually Defines a 'Good Car Deal'? The Subjective Value Matrix",
        description: "A framework for evaluating cash, finance, and lease deals across six critical pillars.",
        author: { "@type": "Organization", name: "Average Auto Shopper" },
        publisher: {
          "@type": "Organization",
          name: "Average Auto Shopper",
          logo: { "@type": "ImageObject", url: "https://averageautoshopper.com/favicon.png" }
        },
        mainEntityOfPage: canonical,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(f => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://averageautoshopper.com" },
          { "@type": "ListItem", position: 2, name: "What's a Good Deal?", item: canonical },
        ]
      }
    ]
  });

  return (
    <AdaptiveLayout>
      <article className="container mx-auto px-4 py-8 md:py-12 max-w-3xl">
        <Link to="/knowledge" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Knowledge Base
        </Link>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wide mb-4">
          <Scale className="h-3.5 w-3.5" /> Buyer Framework
        </div>

        <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
          What Actually Defines a "Good Car Deal"? The Subjective Value Matrix
        </h1>

        <TldrBlock text="Two people buying the same vehicle almost never get the same deal — credit, timing, dealer goals, and your own discipline all dictate the final number. A 'good deal' isn't a price someone else got; it's a contract that fits your budget and maximizes the levers available on your specific purchase pathway: cash, finance, or lease." />

        <div className={articleCopyClass}>
          <h2>Why "Good Deal" Is Subjective</h2>
          <p>
            Let's be honest: walking into a dealership can feel like walking into a trap. Two people walk in, buy the same model, and walk out with completely different financial realities. One leaves smiling. The other leaves with a headache and a much bigger loan.
          </p>
          <p>
            That's not an accident. Final price is a function of your creditworthiness, your down payment, the time of month, the time of year, the dealer's progress toward monthly sales objectives, and even the store's business model (gross-profit-per-car vs. high-volume). Stop comparing your contract to a stranger's.
          </p>

          <h2>The Hot Take: Budget and the Free Market</h2>
          <p>
            Car shoppers would be significantly better off if they focused less on outsmarting the salesperson and more on purchasing or leasing strictly within their budget. It sounds simple, but it's the single most effective way to protect your peace of mind.
          </p>
          <p>
            And it's a free market. Consumers should wield collective power and refuse to buy from brands and dealerships that price-gouge above MSRP. Supply and demand is still undefeated: if they build it and consumers don't buy it, they'll be forced to discount it or discontinue it.
          </p>

          <h3>The Three Purchase Pathways</h3>
        </div>

        <div className="not-prose grid gap-6 my-14 md:grid-cols-3">
          {pillars.map(p => (
            <div key={p.title} className="border border-border rounded-lg p-5 bg-card">
              <p.icon className="h-5 w-5 text-primary mb-3" />
              <h4 className="font-semibold mb-2">{p.title}</h4>
              <p className="text-sm text-muted-foreground m-0">{p.desc}</p>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mt-14 mb-6">The Subjective Value Matrix</h2>
        <p className="text-muted-foreground mb-6">Evaluate any deal across six pillars and three pathways:</p>
        <div className="not-prose border border-border rounded-lg overflow-x-auto mb-14">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-secondary">
              <tr>
                <th className="text-left p-4 font-semibold">Definition Pillar</th>
                <th className="text-left p-4 font-semibold">Cash</th>
                <th className="text-left p-4 font-semibold">Finance</th>
                <th className="text-left p-4 font-semibold">Lease</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="p-4 font-medium align-top">{r.pillar}</td>
                  <td className="p-4 text-muted-foreground align-top">{r.cash}</td>
                  <td className="p-4 text-muted-foreground align-top">{r.finance}</td>
                  <td className="p-4 text-muted-foreground align-top">{r.lease}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={articleCopyClass}>
          <h2>How to Optimize Your Pathway</h2>
          <h3>1. If You Are Paying Cash</h3>
          <p>
            Cash gives you ultimate equity on Day 1 — zero risk of being underwater. A good cash deal means you've fully maximized every retail consumer cash offer and regional rebate available. Don't let a dealer convince you cash buyers don't get discounts. Stand firm against forced add-ons like window tints or nitrogen tires; your out-of-pocket on add-ons should be exactly $0 unless a package carries explicit, subjective value to you.
          </p>
          <h3>2. If You Are Financing via a Loan</h3>
          <p>
            A good finance deal isn't about the monthly payment — it's about the cost of capital. Secure the best competitive APR for your credit tier, and verify it by getting pre-approved at an outside credit union or bank <em>before</em> setting foot in the showroom. Keep your loan-to-value ratio healthy with a comfortable down payment, and keep the payment in budget without resorting to risky 72- or 84-month terms.
          </p>
          <h3>3. If You Are Leasing</h3>
          <p>
            Leasing is a different animal. A stellar lease means all Cap Cost Reductions (loyalty, conquest, lease cash) are transparent and applied to lower the gross capitalized cost. Secure the 'Buy Rate' money factor directly from the captive lender with no dealer markup. And the golden rule: put minimal to <strong>$0 down</strong>. If the vehicle is totaled three months from now, insurance pays the lease company and your down payment is gone forever.
          </p>

          <h2>Key Takeaways</h2>
        </div>

        <div className="not-prose grid gap-6 my-14">
          {takeaways.map(item => (
            <div key={item.t} className="border border-border rounded-lg p-5 bg-card flex gap-4">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold mb-1.5">{item.t}</h4>
                <p className="text-sm text-muted-foreground m-0">{item.d}</p>
              </div>
            </div>
          ))}
        </div>

        <TopicFAQs faqs={faqs} />

        <div className="mt-12 p-6 border border-border rounded-xl bg-secondary/50 text-center">
          <h3 className="text-xl font-semibold mb-2">Map your pathway before you shop</h3>
          <p className="text-sm text-muted-foreground mb-4">Use daashboard to build a budget, model cash/finance/lease scenarios, and protect your capital.</p>
          <Link to="/upgrade" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition">
            Get daashboard Access
          </Link>
        </div>
      </article>
    </AdaptiveLayout>
  );
};

export default WhatsAGoodDeal;
