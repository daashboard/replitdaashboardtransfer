import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useSEO } from "@/hooks/useSEO";
import { TldrBlock, TopicFAQs } from "@/components/knowledge/KnowledgeTopicSEO";
import { ArrowLeft, ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";

const faqs = [
  {
    q: "What triggers an FTC warning letter to a car dealer?",
    a: "An FTC warning letter is triggered when a dealership is found to be practicing deceptive pricing. This includes advertising vehicle prices that omit mandatory hidden dealer fees, misrepresenting vehicle availability, or publishing monthly payments that assume unrealistic down payments or uncombinable rebates."
  },
  {
    q: "Does an FTC warning letter mean a dealership broke the law?",
    a: "Not definitively. The warning letters function as an administrative compliance mechanism. They put specific dealer groups on official notice that their current advertising strategies carry high regulatory risk. If a dealer continues the deceptive practice after receiving the letter, the FTC can pursue formal legal action and levy massive financial penalties."
  },
  {
    q: "How can I find out the real out-the-door car price?",
    a: "The best way to protect yourself is to request a comprehensive, itemized Out-the-Door (OTD) Quote in writing via email before visiting the dealership. A true OTD quote details the base price of the car, document fees, mandatory options, and government taxes. If a dealer refuses to provide a written breakout, it is a definitive warning sign to take your business elsewhere."
  },
  {
    q: "Why do consumers lose their leverage during car negotiations?",
    a: "Consumers typically lose leverage by making emotional decisions or caving to high-pressure environments. When a shopper prioritizes falling in love with a specific vehicle over maintaining their strict budget, they become highly susceptible to predatory dealer markups and costly back-end add-ons."
  }
];

const deceptivePractices = [
  { title: "Hidden Dealer Fees", desc: "Excluding mandatory pre-installed items, preparation fees, or documentation costs from the advertised price." },
  { title: "Stacked Rebates", desc: "Advertising an ultra-low price by combining conditional discounts (military + college grad + brand loyalty) that no single person could qualify for simultaneously." },
  { title: "Conditional Financing", desc: "Forcing buyers to use specific dealer financing to get the advertised internet price." },
  { title: "Ghost Inventory", desc: "Advertising unavailable or completely non-existent vehicles to draw high-intent traffic to the lot." },
];

const redFlags = [
  { practice: "The \"Add-On\" Surprise", looks: "VIN etching or ceramic coatings added to the invoice as \"mandatory.\"", neutralize: "Demand to see where this fee was disclosed in the online advertisement. If it wasn't, cite FTC guidelines and ask for its removal." },
  { practice: "The Payment Packing Trap", looks: "Low-interest rates wrapped inside a mandatory extended warranty or service contract.", neutralize: "Negotiate the vehicle purchase price and the financing interest rate as completely separate line items." },
  { practice: "The Stacking Mirage", looks: "An online discount that vanishes because you aren't actively in the military or a recent graduate.", neutralize: "Ask for a written quote of the \"unconditional price\" before making a trip to the dealership." },
];

const FTCWarningLetters = () => {
  const canonical = "https://averageautoshopper.com/ftc-dealer-warning-letters";

  useSEO({
    title: "FTC Warning Letters to 97 Auto Dealer Groups: What It Means for Car Shoppers",
    description: "The FTC put 97 major auto dealership groups on notice for deceptive pricing and hidden fees. Here's what the crackdown means — and how to use your leverage as a buyer.",
    canonical,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "The FTC Just Put 97 Auto Groups on Notice: Why Car Shoppers Still Hold the Ultimate Power",
        description: "Federal Trade Commission warning letters to 97 auto dealer groups for deceptive pricing — what it means for consumers and how to keep leverage.",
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
          { "@type": "ListItem", position: 2, name: "FTC Dealer Warning Letters", item: canonical },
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
          <ShieldAlert className="h-3.5 w-3.5" /> Consumer Alert
        </div>

        <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
          The FTC Just Put 97 Auto Groups on Notice: Why Car Shoppers Still Hold the Ultimate Power
        </h1>

        <TldrBlock text="The FTC issued warning letters to 97 major auto dealership groups for deceptive pricing and hidden fees. Any advertised vehicle price must be the total price (excluding only official taxes and registration). Regulations help — but your real protection is a strict budget, a written out-the-door quote, and the willingness to walk away." />

        <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-5 prose-p:my-8">
          <h2>What Are the FTC Dealer Warning Letters?{"\n\n"}</h2>
          <p>
            The Federal Trade Commission has launched a synchronized initiative targeting deceptive marketing across the automotive retail sector. In these <strong>FTC dealer warning letters</strong>, the agency explicitly warned 97 of the nation's largest dealership groups that their online listings, social media advertisements, and third-party inventory feeds are under intense scrutiny.{"\n\n"}
          </p>
          <p>
            Under <strong>Section 5 of the FTC Act</strong>, which strictly prohibits unfair or deceptive trade practices, the headline price you see online cannot be an unattainable "bait" price. If a dealership publishes an attractive price online but refuses to honor it without adding mandatory markups in the finance and insurance (F&amp;I) office, they face severe civil penalties — up to <strong>$53,088 per violation</strong>.{"\n\n\n\n"}
          </p>

          <h3>The Specific Deceptive Practices Being Targeted</h3>
        </div>

        <div className="not-prose grid gap-6 my-14">
          {deceptivePractices.map(p => (
            <div key={p.title} className="border border-border rounded-lg p-5 bg-card flex gap-4">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold mb-1.5">{p.title}</h4>
                <p className="text-sm text-muted-foreground m-0">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-5 prose-p:my-8">
          <h2>Why This Crackdown is Good for Consumers</h2>
          <p>
            For decades, the car-buying process has suffered from an information asymmetry — dealerships possessed all the data, while the average auto shopper had to fight for transparency. This federal push levels the playing field in two major ways:{"\n\n"}
          </p>
          <h3>1. True Comparison Shopping Is Now Possible</h3>
          <p>
            When dealerships are forced to display an honest price, you can accurately cross-shop models and locations without getting blindsided by a completely different <strong>out-the-door car price</strong> when you sit down to sign.{"\n\n"}
          </p>
          <h3>2. Elimination of Fake "Market Adjustments"</h3>
          <p>
            It signals a severe operational risk for dealers who attempt to hide arbitrary markups inside confusing line items. True competition forces stores to compete transparently on value, product, and customer service.{"\n\n"}
          </p>

          <h2>The Market Holds the Power — But Only If You Use It</h2>
          <p>
            While federal warnings and consumer protection rules provide an excellent legal safety net, <strong>laws do not negotiate your car deal for you.</strong> Regulations cannot save a buyer who lets their emotions dictate a major financial choice.{"\n\n"}
          </p>
          <p>
            The reality of the automotive retail market is simple: <strong>the consumer holds 100% of the leverage, but many buyers voluntarily surrender it the moment they walk onto a car lot.</strong>
          </p>
        </div>

        <div className="not-prose grid gap-6 my-14">
          {[
            { t: "Self-Education is Your Armor", d: "Never show up to a dealership asking what your monthly payment will be. Know the market value of the vehicle, your trade-in's worth, and pre-qualify for a loan at a local bank or credit union first." },
            { t: "Shop Within a Realistic Budget", d: "Determine your absolute maximum out-the-door price based on your actual net income and financial goals — not a shiny vehicle tier you hope to qualify for." },
            { t: "Erase Emotion and Cave to Zero Pressure", d: "Sales consultants are trained to create artificial urgency. The moment your heart rate rises or you feel attachment to a specific vehicle, step outside." },
            { t: "Refuse the Markups", d: "Mandatory fabric protection, nitrogen tires, or unadvertised security fees only exist because buyers pay them. Your greatest power is the ability to stand up and walk out." },
          ].map(item => (
            <div key={item.t} className="border border-border rounded-lg p-5 bg-card flex gap-4">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold mb-1.5">{item.t}</h4>
                <p className="text-sm text-muted-foreground m-0">{item.d}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mt-14 mb-5">Red Flags to Watch for on a Car Invoice</h2>
        <div className="not-prose border border-border rounded-lg overflow-hidden mb-14">
          <table className="w-full text-sm">
            <thead className="bg-secondary">
              <tr>
                <th className="text-left p-4 font-semibold">Deceptive Practice</th>
                <th className="text-left p-4 font-semibold">What It Looks Like</th>
                <th className="text-left p-4 font-semibold">How to Neutralize It</th>
              </tr>
            </thead>
            <tbody>
              {redFlags.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="p-4 font-medium align-top">{r.practice}</td>
                  <td className="p-4 text-muted-foreground align-top">{r.looks}</td>
                  <td className="p-4 text-muted-foreground align-top">{r.neutralize}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TopicFAQs faqs={faqs} />

        <div className="mt-12 p-6 border border-border rounded-xl bg-secondary/50 text-center">
          <h3 className="text-xl font-semibold mb-2">Build your own out-the-door quote first</h3>
          <p className="text-sm text-muted-foreground mb-4">Know the total price before you ever set foot on the lot.</p>
          <Link to="/calculators/out-the-door-price" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition">
            Out-the-Door Price Calculator
          </Link>
        </div>
      </article>
    </AdaptiveLayout>
  );
};

export default FTCWarningLetters;
