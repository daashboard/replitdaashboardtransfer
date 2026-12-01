import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { BookOpen, DollarSign, Search, Handshake, ShoppingCart, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { knowledgeTopics, stages, calculateReadTime } from "@/data/knowledgeTopics";
import { useSEO } from "@/hooks/useSEO";
import { useAuth } from "@/hooks/useAuth";
import {
  getReadTopics,
  hydrateIgnitionProgressFromProfile,
} from "@/lib/ignitionIndexTracking";

const faqs = [
  {
    q: "What is the best way to buy a car without getting ripped off?",
    a: "Follow a structured approach: first, set a realistic budget using affordability rules like the 20/4/10 rule. Second, research vehicles thoroughly — check reliability ratings, compare trim levels, and read reviews. Third, get pre-approved for financing before visiting the dealer so you have leverage. Fourth, negotiate the out-the-door price (not the monthly payment), and be willing to walk away. Our 4-Step Framework covers all 21 topics you need to master."
  },
  {
    q: "How do I prepare for buying a car?",
    a: "Start with your budget: know your credit score, calculate what you can afford, and get pre-approved for a loan. Then research vehicles that fit your needs and budget. Before visiting the dealer, study negotiation tactics, understand common fees, and know your state's tax rates. Our framework walks you through all four stages — from budgeting to closing the deal."
  },
  {
    q: "What should I know before going to a car dealership?",
    a: "Know your credit score, have a pre-approval letter in hand, understand the true out-the-door price you can afford, research the specific vehicle you want (including fair market value), and be familiar with common dealer tactics like the Four-Square method. Most importantly, set a walk-away price before you arrive."
  },
  {
    q: "How long does the car buying process take?",
    a: "A well-prepared car purchase can take 2–4 weeks from start to finish: 1 week for budgeting and credit review, 1 week for vehicle research and pre-approval, and 1–2 weeks for test drives, negotiation, and closing. Rushing the process is how buyers overpay — take your time."
  },
  {
    q: "Is daashboard free to use?",
    a: "Yes — the core tools are free. On the free plan you can add 1 vehicle profile with details, reviews, and notes, use Build Your Deal, and calculate the out-the-door price. Premium unlocks unlimited vehicle profiles, saved OTD scenarios, the VIN Price Tracker & Incentives, and the Dealer Sentiment & Disclaimer Analyst — all for a one-time $10 lifetime purchase. No monthly subscriptions."
  }
];

const Knowledge = () => {
  const stageIcons = [DollarSign, Search, Handshake, ShoppingCart];
  const { user } = useAuth();
  const [readTopics, setReadTopics] = useState(() => getReadTopics());

  useEffect(() => {
    const refresh = () => setReadTopics(getReadTopics());
    window.addEventListener("ignition-index-updated", refresh);
    return () => window.removeEventListener("ignition-index-updated", refresh);
  }, []);

  useEffect(() => {
    if (!user) return;
    void hydrateIgnitionProgressFromProfile(user.id).then(() => {
      setReadTopics(getReadTopics());
    });
  }, [user]);

  useSEO({
    title: "4-Step Car Shopping Framework — 21 Free Guides | Average Auto Shopper",
    description: "Master every stage of buying a car with our free 4-step framework. 21 in-depth guides covering budgeting, research, negotiation, and closing the deal. Written by an industry insider.",
    canonical: "https://averageautoshopper.com/knowledge",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Course",
        "name": "The 4-Step Car Shopping Framework",
        "url": "https://averageautoshopper.com/knowledge",
        "description": "A comprehensive, free 21-topic course covering every stage of the car buying process — from budgeting to closing the deal.",
        "provider": { "@type": "Organization", "name": "Average Auto Shopper", "url": "https://averageautoshopper.com" },
        "isAccessibleForFree": true,
        "numberOfCredits": 0,
        "hasCourseInstance": {
          "@type": "CourseInstance",
          "courseMode": "online",
          "courseWorkload": "PT2H"
        }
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

  return (
    <AdaptiveLayout>

      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-12 halftone-dots rounded-2xl p-8 -mx-4 md:mx-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-sm mb-4">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Knowledge Base</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">The 4-Step Car Shopping Framework</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Master every stage of the car buying process. From budgeting to closing the deal, 
              we've got you covered with <strong>21 essential topics</strong> written by an industry insider.
            </p>
          </div>

          {/* Intro Content for SEO */}
          <div className="mb-8 border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">Why You Need a Car Buying Framework</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Most car buyers walk into the dealership with no plan — and that's exactly what dealers count on. The <strong>4-Step Framework</strong> gives you a structured approach to the entire car buying process: <strong>set your budget</strong>, <strong>research vehicles</strong>, <strong>negotiate the deal</strong>, and <strong>close with confidence</strong>. Each step includes actionable guides you can read in minutes.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Combine these guides with our free <Link to="/tools/affordability" className="text-primary hover:underline">Affordability Calculator</Link>, <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">OTD Price Calculator</Link>, and <Link to="/glossary" className="text-primary hover:underline">Auto Shopping Glossary</Link> for a complete car buying education — all free.
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-6">
            {stages.map((stage, index) => {
              const Icon = stageIcons[index];
              const stageTopics = knowledgeTopics.filter(t => t.stage === stage.number);

              return (
                <div key={index} className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                  <div className="flex items-center gap-4 p-6 bg-secondary/50 border-b border-border">
                    <span className="text-4xl font-bold text-primary/20">
                      {String(stage.number).padStart(2, '0')}
                    </span>
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">{stage.title}</h2>
                      <p className="text-sm text-muted-foreground">{stage.description}</p>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-4">
                      Topics Covered
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {stageTopics.map((topic, topicIndex) => {
                        const readTime = topic.readTime || calculateReadTime(topic.content);
                        const completed = readTopics.has(topic.slug);
                        return (
                          <li key={topicIndex}>
                            <Link
                              to={`/knowledge/${topic.slug}`}
                              className={`flex items-center gap-3 p-3 rounded-xl border transition-all group ${
                                completed
                                  ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20"
                                  : "border-border hover:bg-secondary/50 hover:border-primary/30"
                              }`}
                            >
                              <span className="text-sm font-medium flex-1">{topic.shortTitle}</span>
                              {completed && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Completed
                                </span>
                              )}
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {readTime} min
                              </span>
                              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FAQ Section */}
          <div className="mt-10 border border-border bg-card rounded-2xl p-6">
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

          {/* Related Resources */}
          <div className="mt-8 border border-border bg-card rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">Free Tools to Use Alongside These Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/tools/affordability" className="text-primary hover:underline">Car Affordability Calculator</Link> — Test your income against 4 affordability rules
              </li>
              <li>
                <Link to="/tools/interest-rate" className="text-primary hover:underline">Interest Rate Comparison</Link> — Compare up to 5 loan scenarios side-by-side
              </li>
              <li>
                <Link to="/calculators/out-the-door-price" className="text-primary hover:underline">Out-the-Door Price Calculator</Link> — Calculate true total cost in any state
              </li>
              <li>
                <Link to="/glossary" className="text-primary hover:underline">Auto Shopping Glossary</Link> — 55+ car buying terms explained in plain English
              </li>
            </ul>
          </div>
        </div>
      </main>

    </AdaptiveLayout>
  );
};

export default Knowledge;
