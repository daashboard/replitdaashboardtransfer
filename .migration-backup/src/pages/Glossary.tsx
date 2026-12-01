import { useState } from "react";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { Input } from "@/components/ui/input";
import { BookOpen, Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";

const glossaryTerms = [
  // Finance Terms
  { term: "APR", definition: "Annual Percentage Rate - the yearly interest rate charged on a loan, including fees and other costs.", category: "Finance" },
  { term: "Pre-Approval", definition: "Getting loan approval before visiting the dealer. Gives you negotiating leverage and a baseline rate.", category: "Finance" },
  { term: "Payoff Amount", definition: "The total amount needed to pay off an existing loan, including principal and any remaining interest.", category: "Finance" },
  { term: "Principal", definition: "The actual loan amount you're borrowing, excluding interest charges.", category: "Finance" },
  { term: "Total Cost of Ownership (TCO)", definition: "The complete cost of owning a car including loan payments, insurance, gas, maintenance, and repairs.", category: "Finance" },
  { term: "20/4/10 Rule", definition: "A budgeting guideline: 20% down payment, 4-year max loan term, and all car costs under 10% of gross monthly income.", category: "Finance" },
  { term: "Car Poor", definition: "When your car payment and related costs consume so much income that you struggle with other expenses.", category: "Finance" },
  { term: "Underwater/Upside Down", definition: "When you owe more on your car loan than the vehicle is currently worth.", category: "Finance" },
  // Pricing Terms
  { term: "MSRP", definition: "Manufacturer's Suggested Retail Price - the price recommended by the manufacturer. Also known as the 'sticker price.'", category: "Pricing" },
  { term: "Invoice Price", definition: "The price the dealer paid the manufacturer for the vehicle. This is typically lower than MSRP.", category: "Pricing" },
  { term: "Dealer Holdback", definition: "A percentage of MSRP or invoice that manufacturers pay back to dealers, allowing them to sell below invoice and still profit.", category: "Pricing" },
  { term: "OTD Price", definition: "Out-The-Door Price - the total price including all taxes, fees, and charges. The real number to negotiate.", category: "Pricing" },
  { term: "Market Adjustment/ADM", definition: "Additional Dealer Markup - extra profit dealers add to high-demand vehicles above MSRP.", category: "Pricing" },
  { term: "Destination Charge", definition: "The cost to ship the vehicle from the factory to the dealer. Usually non-negotiable.", category: "Fees" },
  // Leasing Terms
  { term: "Residual Value", definition: "The estimated value of a leased vehicle at the end of the lease term. Higher residual = lower monthly payments.", category: "Leasing" },
  { term: "Money Factor", definition: "The interest rate used in lease calculations. Multiply by 2,400 to convert to an approximate APR.", category: "Leasing" },
  { term: "Cap Cost", definition: "Capitalized Cost - the negotiated price of the vehicle in a lease, similar to purchase price.", category: "Leasing" },
  { term: "Cap Cost Reduction", definition: "Any upfront payment that reduces the capitalized cost, similar to a down payment.", category: "Leasing" },
  { term: "Mileage Penalty", definition: "A per-mile charge (typically $0.15-$0.30) for exceeding the annual mileage limit on a lease.", category: "Leasing" },
  { term: "Wear and Tear Fees", definition: "Charges for damage beyond 'normal wear' when returning a leased vehicle.", category: "Leasing" },
  // Trade-In Terms
  { term: "Trade-In Value", definition: "The amount a dealer offers for your current vehicle when you trade it in toward a new purchase.", category: "Trade-In" },
  { term: "Negative Equity", definition: "When you owe more on your current vehicle than it's worth. Also called being 'upside down' or 'underwater.'", category: "Trade-In" },
  { term: "Trade Allowance", definition: "The credit applied to your purchase from your trade-in, which may include adjustments beyond just the vehicle's value.", category: "Trade-In" },
  // Dealership Terms
  { term: "F&I Office", definition: "Finance and Insurance Office - where you finalize paperwork and are offered additional products like warranties.", category: "Dealership" },
  { term: "Four-Square", definition: "A negotiation worksheet dividing the deal into four parts: price, trade-in, down payment, and monthly payment. Used to obscure true costs.", category: "Dealership" },
  { term: "Backend Profit", definition: "Dealer profit from F&I products like warranties, GAP insurance, and financing markups—often more profitable than the car sale itself.", category: "Dealership" },
  { term: "Salesperson/Sales Consultant", definition: "The dealership employee who helps you select a vehicle and negotiates the initial price.", category: "Dealership" },
  { term: "Finance Manager", definition: "The dealership employee in the F&I office who handles paperwork and sells additional products.", category: "Dealership" },
  // Fees
  { term: "Doc Fee", definition: "Documentation Fee - a dealer charge for processing paperwork. Negotiable in most states.", category: "Fees" },
  { term: "Dealer Prep Fee", definition: "A charge for 'preparing' the vehicle for sale. Often unnecessary and negotiable.", category: "Fees" },
  { term: "VIN Etching Fee", definition: "A charge for etching the VIN on windows, supposedly for theft prevention. Usually overpriced and negotiable.", category: "Fees" },
  { term: "Title Fee", definition: "Government fee to transfer vehicle ownership and issue a new title document.", category: "Fees" },
  { term: "Registration Fee", definition: "Government fee to register the vehicle and issue license plates.", category: "Fees" },
  // Insurance Terms
  { term: "GAP Insurance", definition: "Guaranteed Asset Protection - covers the difference between what you owe on a loan and the car's actual value if it's totaled.", category: "Insurance" },
  { term: "Extended Warranty/VSC", definition: "Vehicle Service Contract - additional coverage beyond the manufacturer's warranty. Often heavily marked up at dealerships.", category: "Insurance" },
  { term: "Full Coverage", definition: "Comprehensive and collision insurance combined, typically required by lenders for financed vehicles.", category: "Insurance" },
  { term: "Credit Insurance", definition: "Optional insurance that pays your car loan if you die or become disabled. Usually expensive for the coverage provided.", category: "Insurance" },
  // Vehicle Terms
  { term: "VIN", definition: "Vehicle Identification Number - a unique 17-character code identifying a specific vehicle.", category: "Vehicle" },
  { term: "Certified Pre-Owned (CPO)", definition: "Used vehicles that meet manufacturer standards and include extended warranty coverage.", category: "Vehicle" },
  { term: "Trim Level", definition: "Pre-configured version of a vehicle model with specific features and equipment (e.g., LX, EX, Touring).", category: "Vehicle" },
  { term: "ADAS", definition: "Advanced Driver Assistance Systems - safety technologies like automatic braking, lane keeping, and adaptive cruise control.", category: "Vehicle" },
  { term: "Depreciation", definition: "The decrease in a vehicle's value over time. New cars typically lose 20% in the first year alone.", category: "Vehicle" },
  { term: "Break-In Period", definition: "The first 1,000 miles of a new car where you should drive conservatively to let engine parts properly seat.", category: "Vehicle" },
  // Safety Features
  { term: "AEB", definition: "Automatic Emergency Braking - a safety system that automatically applies brakes to prevent or reduce collision severity.", category: "Safety" },
  { term: "BSM", definition: "Blind Spot Monitoring - sensors that detect vehicles in your blind spots and provide visual/audible warnings.", category: "Safety" },
  { term: "LKA", definition: "Lane Keep Assist - a system that provides steering input to keep your vehicle centered in its lane.", category: "Safety" },
  { term: "ACC", definition: "Adaptive Cruise Control - cruise control that automatically adjusts speed to maintain a set following distance.", category: "Safety" },
  { term: "RCTA", definition: "Rear Cross-Traffic Alert - sensors that warn of approaching vehicles when backing out of parking spaces.", category: "Safety" },
  { term: "ESC/ESP", definition: "Electronic Stability Control - a system that prevents loss of control by automatically applying brakes to individual wheels.", category: "Safety" },
  { term: "ABS", definition: "Anti-lock Braking System - prevents wheel lockup during hard braking, allowing you to maintain steering control.", category: "Safety" },
  // Negotiation Terms
  { term: "Sticker Price", definition: "The price displayed on the vehicle's window, same as MSRP. Your starting point for negotiation, not the final price.", category: "Negotiation" },
  { term: "Walk Away", definition: "Leaving the dealership without buying. Your most powerful negotiating tool.", category: "Negotiation" },
  { term: "Rebate", definition: "A discount offered by the manufacturer, often requiring you to choose between the rebate or special financing.", category: "Negotiation" },
  { term: "Incentive", definition: "Special offers from manufacturers including rebates, low APR financing, or lease deals.", category: "Negotiation" },
  // Research Terms
  { term: "TSB", definition: "Technical Service Bulletin - an internal document from manufacturers to dealers about known issues and their fixes.", category: "Research" },
  { term: "IIHS", definition: "Insurance Institute for Highway Safety - an organization that crash-tests vehicles and issues safety ratings.", category: "Research" },
  { term: "NHTSA", definition: "National Highway Traffic Safety Administration - the government agency that regulates vehicle safety and issues recalls.", category: "Research" },
  { term: "Lemon Law", definition: "State laws that protect buyers of new vehicles with repeated unfixable defects, potentially requiring buyback or replacement.", category: "Legal" },
  { term: "Recall", definition: "A manufacturer's notice that a safety defect exists and must be repaired for free.", category: "Legal" },
];

const faqs = [
  {
    q: "What does OTD mean when buying a car?",
    a: "OTD stands for Out-The-Door price — the total amount you pay to drive a car off the lot, including all taxes, fees, and charges. It's the only number that matters when comparing car deals."
  },
  {
    q: "What is a doc fee at a car dealership?",
    a: "A documentation (doc) fee is a charge dealers add for processing paperwork. It varies by state — some states cap it (e.g., California at $85), while others allow dealers to charge $500+. In most states, the doc fee is negotiable."
  },
  {
    q: "What does it mean to be upside down on a car loan?",
    a: "Being upside down (or underwater) means you owe more on your auto loan than the car is currently worth. This commonly happens when you make a small down payment on a vehicle that depreciates quickly, or when you roll negative equity from a previous loan into a new one."
  },
  {
    q: "What is a money factor in a car lease?",
    a: "A money factor is the interest rate used in lease calculations, expressed as a small decimal. To convert a money factor to a comparable APR, multiply it by 2,400. For example, a money factor of 0.00125 equals approximately 3% APR."
  },
  {
    q: "What is the Four-Square method at a dealership?",
    a: "The Four-Square is a negotiation worksheet that divides a car deal into four quadrants: vehicle price, trade-in value, down payment, and monthly payment. Dealers use it to shift numbers between boxes, making it hard to see the true cost. Always negotiate the OTD price separately from your trade-in and financing."
  }
];

const Glossary = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useSEO({
    title: "Car Shopping Glossary — 55+ Auto Terms Explained | Average Auto Shopper",
    description: "Free car buying glossary with 55+ terms explained in plain English. Learn what APR, OTD, MSRP, doc fee, money factor, and other dealership terms really mean before you shop.",
    canonical: "https://averageautoshopper.com/glossary",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "DefinedTermSet",
        "name": "Car Shopping Glossary",
        "url": "https://averageautoshopper.com/glossary",
        "description": "Comprehensive glossary of car buying, financing, leasing, and dealership terms.",
        "publisher": { "@type": "Organization", "name": "Average Auto Shopper", "url": "https://averageautoshopper.com" },
        "hasDefinedTerm": glossaryTerms.slice(0, 20).map(t => ({
          "@type": "DefinedTerm",
          "name": t.term,
          "description": t.definition
        }))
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

  const categories = [...new Set(glossaryTerms.map((t) => t.category))].sort();

  const filteredTerms = glossaryTerms
    .filter((t) => {
      const matchesSearch = t.term.toLowerCase().includes(searchTerm.toLowerCase()) || t.definition.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || t.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => a.term.localeCompare(b.term));

  return (
    <AdaptiveLayout>

      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8 halftone-dots rounded-2xl p-8 -mx-4 md:mx-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-sm mb-4">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Reference</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Car Shopping Glossary</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Understand the terminology dealers use. Knowledge of these <strong>55+ auto buying terms</strong> helps you negotiate with confidence and avoid costly surprises.
            </p>
          </div>

          {/* Intro Content */}
          <div className="mb-8 border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">Why Learn Car Buying Terminology?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Dealers use industry jargon to keep buyers confused and compliant. When a finance manager mentions "cap cost reduction" or "money factor," they're counting on you not knowing what those terms mean. This glossary translates dealership-speak into plain English so you can spot bad deals and negotiate from a position of strength.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Pair this glossary with our <Link to="/knowledge" className="text-primary hover:underline">4-Step Car Shopping Framework</Link> for a complete education, or jump straight to the <Link to="/tools/affordability" className="text-primary hover:underline">Affordability Calculator</Link> and <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">OTD Price Calculator</Link> to put your knowledge into action.
            </p>
          </div>

          {/* Search & Filter */}
          <div className="space-y-4 mb-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search terms..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 rounded-lg w-full" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setSelectedCategory(null)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-300 ${!selectedCategory ? "bg-primary text-primary-foreground shadow-md" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
                All
              </button>
              {categories.map((cat) => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-300 ${selectedCategory === cat ? "bg-primary text-primary-foreground shadow-md" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Terms List */}
          <div className="space-y-4">
            {filteredTerms.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No terms found matching your search.</div>
            ) : (
              filteredTerms.map((item, index) => (
                <div key={index} className="border border-border bg-card rounded-xl p-4 hover:shadow-md hover:border-primary/20 transition-all duration-300">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-lg mb-1">{item.term}</h3>
                      <p className="text-muted-foreground">{item.definition}</p>
                    </div>
                    <span className="text-xs px-3 py-1 bg-secondary rounded-full flex-shrink-0">{item.category}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Count */}
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Showing {filteredTerms.length} of {glossaryTerms.length} terms
          </div>

          {/* FAQ Section */}
          <div className="mt-8 border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Frequently Asked Questions</h2>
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

          {/* Related Pages */}
          <div className="mt-8 border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">Related Resources</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/knowledge" className="text-primary hover:underline">The 4-Step Car Shopping Framework</Link> — 21 in-depth guides covering every stage of car buying
              </li>
              <li>
                <Link to="/tools/affordability" className="text-primary hover:underline">Car Affordability Calculator</Link> — See how much car you can afford
              </li>
              <li>
                <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">Out-the-Door Price Calculator</Link> — Calculate total cost by state
              </li>
              <li>
                <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison</Link> — Compare auto loan scenarios
              </li>
            </ul>
          </div>
        </div>
      </main>

    </AdaptiveLayout>
  );
};

export default Glossary;
