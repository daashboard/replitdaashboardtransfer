import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useSEO } from "@/hooks/useSEO";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Rocket,
  LayoutDashboard,
  Calculator,
  FileSearch,
  Car,
  BookOpen,
  Video,
  Library,
  MessageCircle,
  TrendingUp,
  DollarSign,
  Shield,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const gettingStartedSteps = [
  {
    step: 1,
    title: "Explore the Knowledge Base",
    description:
      "Start by reading through the Knowledge section to understand the car-buying process — from budgeting and credit scores to negotiation tactics and hidden fees.",
    link: "/knowledge",
    linkText: "Go to Knowledge",
  },
  {
    step: 2,
    title: "Use the Calculators",
    description:
      "Run the Affordability Calculator to determine a realistic vehicle budget based on your income. Then check the Interest Rate Calculator to understand what your monthly payments could look like.",
    link: "/tools",
    linkText: "Open Tools",
  },
  {
    step: 3,
    title: "Create a Vehicle Profile",
    description:
      "Add the vehicle you're researching. This becomes your central hub for tracking OTD pricing, dealer info, comparable listings, budget scenarios, and deals.",
    link: "/daashboard/vehicles/new",
    linkText: "Add Vehicle",
  },
  {
    step: 4,
    title: "Build an Out-the-Door Scenario",
    description:
      "Inside your Vehicle Profile, create an OTD scenario to break down every cost — selling price, taxes, fees, and add-ons — so you know exactly what you'll pay.",
  },
  {
    step: 5,
    title: "Compare Deals & Negotiate",
    description:
      "Use the Deal Builder to model financing or lease options side-by-side. Use the Disclaimer Analyst to catch hidden fine print. Talk to Daash for personalized guidance.",
  },
];

const featureWalkthroughs = [
  {
    icon: LayoutDashboard,
    title: "daashboard",
    badge: "Core",
    description:
      "Your command center. See all your Vehicle Profiles at a glance, track progress, and jump into any vehicle's details. The dashboard adapts to your buying journey — from early research to final negotiation.",
    link: "/daashboard",
  },
  {
    icon: Car,
    title: "Vehicle Profiles",
    badge: "Core",
    description:
      "Each profile is a dedicated workspace for one vehicle. Track the VIN, dealership info, salesperson contacts, listing URLs, comparable prices, test drive notes, and more. Everything about one deal in one place.",
    link: "/daashboard/vehicles/new",
  },
  {
    icon: DollarSign,
    title: "OTD Calculator",
    badge: "Pricing",
    description:
      "Break down the Out-the-Door price into its components: selling price, sales tax, documentation fees, registration, title, dealer add-ons, rebates, and discounts. Create multiple scenarios to compare offers from different dealers.",
  },
  {
    icon: TrendingUp,
    title: "Deal Builder",
    badge: "Financing",
    description:
      "Model financing and lease deals side-by-side. Input APR, term length, down payment, and trade-in value to calculate monthly payments and total cost. Compare deals across vehicles to find the best option.",
  },
  {
    icon: FileSearch,
    title: "Disclaimer Analyst",
    badge: "AI",
    description:
      "Paste any dealer website disclaimer or fine print and get an AI-powered analysis. It identifies red flags like conditional pricing, credit-dependent rates, hidden fees, and bait-and-switch language.",
    link: "/daashboard/disclaimer-analyst",
  },
  {
    icon: MessageCircle,
    title: "Daash — AI Car Buying Assistant",
    badge: "AI",
    description:
      "Daash is your personal car-buying advisor available via the chat bubble. Ask questions about negotiation strategies, OTD breakdowns, financing options, or anything car-buying related. Daash knows your vehicle profiles and budget.",
  },
  {
    icon: Shield,
    title: "Dealer Sentiment Dashboard",
    badge: "Research",
    description:
      "Get an AI-aggregated reputation report on any dealership. See ratings from Google, Cars.com, Edmunds, CarEdge, and AutoTrader — plus summarized positive and negative customer experiences.",
  },
  {
    icon: Calculator,
    title: "Affordability & Interest Rate Calculators",
    badge: "Tools",
    description:
      "The Affordability Calculator uses the 20/4/10 rule to determine a safe vehicle budget. The Interest Rate Calculator shows how APR and loan term affect your monthly payment and total interest paid.",
    link: "/tools",
  },
  {
    icon: BookOpen,
    title: "Knowledge Base",
    badge: "Education",
    description:
      "In-depth articles covering the entire car-buying process: budgeting, credit scores, vehicle research, dealership tactics, negotiation, financing, insurance, and post-purchase care.",
    link: "/knowledge",
  },
  {
    icon: Video,
    title: "Foundations",
    badge: "Education",
    description:
      "Short video lessons organized by category — from understanding pricing to dealer walk-throughs. Learn the car-buying process visually, step by step.",
    link: "/foundations",
  },
  {
    icon: Library,
    title: "Glossary",
    badge: "Reference",
    description:
      "Searchable dictionary of auto-industry terms. From APR to VIN, look up any term you encounter during the car-buying process.",
    link: "/glossary",
  },
];

const faqs = [
  {
    question: "What is daashboard?",
    answer:
      "daashboard is a car-buying intelligence platform that gives you the tools, data, and AI assistance to negotiate confidently. It organizes everything — vehicle research, pricing, dealer info, financing — into one workspace so you never walk into a dealership unprepared.",
  },
  {
    question: "How do Vehicle Profiles work?",
    answer:
      "Each Vehicle Profile is a dedicated workspace for a specific car you're considering. You can add details like the VIN, dealership, listing URL, and salesperson info. Inside each profile, you can create OTD pricing scenarios, model deals, track price changes, upload documents, and run dealer sentiment analysis.",
  },
  {
    question: "What is an Out-the-Door (OTD) price?",
    answer:
      "The OTD price is the total amount you pay to drive the vehicle off the lot — including the selling price, sales tax, registration, title fees, documentation fees, and any dealer add-ons. Our OTD Calculator breaks this down so you can compare what different dealers are actually charging.",
  },
  {
    question: "How does the Disclaimer Analyst work?",
    answer:
      "Copy and paste the fine print or disclaimer text from a dealer's website listing. Our AI analyzes it for red flags like conditional pricing (requires specific financing or trade-in), hidden fees, bait-and-switch language, and credit score requirements that inflate the advertised price.",
  },
  {
    question: "Who is Daash?",
    answer:
      "Daash is your AI car-buying assistant, available via the chat bubble in the bottom-right corner. Daash understands your vehicle profiles, budget scenarios, and deal data. You can ask Daash questions about negotiation strategy, OTD breakdowns, financing options, or general car-buying advice.",
  },
  {
    question: "What is the Dealer Sentiment Dashboard?",
    answer:
      "It's an AI-powered reputation report for dealerships. It aggregates ratings from Google, Cars.com, Edmunds, CarEdge, and AutoTrader, and summarizes real customer reviews into positive and negative themes so you know what to expect before visiting.",
  },
  {
    question: "How do I compare deals from different dealers?",
    answer:
      "Create multiple OTD scenarios within a Vehicle Profile (or across profiles) with each dealer's pricing. The Deal Comparison Table shows them side-by-side. You can also use the Deal Builder to model financing terms and see total cost differences.",
  },
  {
    question: "What is the 20/4/10 rule?",
    answer:
      "It's a guideline for affordable car buying: put at least 20% down, finance for no more than 4 years, and keep total vehicle costs (payment + insurance) under 10% of your gross monthly income. Our Affordability Calculator applies this rule to your finances.",
  },
  {
    question: "Can I track price changes on a vehicle?",
    answer:
      "Yes. If you add a VIN to your Vehicle Profile and enable VIN tracking, the platform will capture pricing data over time so you can see if the dealer raises or lowers the price.",
  },
  {
    question: "Is my data private?",
    answer:
      "Yes. All your vehicle profiles, deals, budget scenarios, and documents are private to your account. We don't share your data with dealerships or third parties.",
  },
];

const Help = () => {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  useSEO({
    title: "Help Center | daashboard",
    description:
      "Learn how to use daashboard — feature guides, getting started walkthrough, and answers to common questions about car buying tools.",
    canonical: "https://savvy-car-shopper.lovable.app/help",
    jsonLd: faqJsonLd,
  });

  return (
    <AdaptiveLayout>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12 max-w-4xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mb-4">
              <HelpCircle className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Help Center</h1>
            <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
              Everything you need to know about using daashboard to buy your next car with confidence.
            </p>
          </div>

          {/* Getting Started */}
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Rocket className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Getting Started</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              Follow these steps to go from zero to fully prepared for your next dealership visit.
            </p>
            <div className="space-y-3">
              {gettingStartedSteps.map((s) => (
                <Card key={s.step} className="border-border/60">
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0 mt-0.5">
                      {s.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground text-sm">{s.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.description}</p>
                      {s.link && (
                        <Link
                          to={s.link}
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
                        >
                          {s.linkText} <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Feature Walkthroughs */}
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Features</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              Understand what each tool does and when to use it.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {featureWalkthroughs.map((f) => (
                <Card key={f.title} className="border-border/60 hover:border-primary/30 transition-colors">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <f.icon className="h-4 w-4 text-primary" />
                        <CardTitle className="text-sm">{f.title}</CardTitle>
                      </div>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {f.badge}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 pt-0">
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.description}</p>
                    {f.link && (
                      <Link
                        to={f.link}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
                      >
                        Open <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
            </div>
            <Accordion type="multiple" className="space-y-2">
              {faqs.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="border border-border/60 rounded-lg px-4"
                >
                  <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-xs text-muted-foreground leading-relaxed pb-3">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {/* Still need help */}
          <section className="text-center py-8 border-t border-border/60">
            <p className="text-sm text-muted-foreground mb-1">Still have questions?</p>
            <p className="text-xs text-muted-foreground">
              Click the <strong>Daash</strong> chat bubble in the bottom-right corner to ask anything about the car-buying process.
            </p>
          </section>
        </div>
      </main>
    </AdaptiveLayout>
  );
};

export default Help;
