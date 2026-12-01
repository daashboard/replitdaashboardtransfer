import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useSEO } from "@/hooks/useSEO";
import { TldrBlock, TopicFAQs } from "@/components/knowledge/KnowledgeTopicSEO";
import { ArrowLeft, Rocket, Calculator, Scale, BookOpen, Clock, Shield, Users } from "lucide-react";

const advantages = [
  {
    icon: Calculator,
    title: "Unmask the True Math",
    desc: "Dealers hide the true cost behind complex monthly payments. The daashboard strips away the noise, breaks down out-the-door costs, and exposes hidden dealer fees so you know exactly what you're paying for."
  },
  {
    icon: Scale,
    title: "Side-by-Side Deal Comparison",
    desc: "Track and stack multiple dealership offers in one view. When you can clearly visualize competing offers, you gain immense bargaining leverage and the confidence to walk away if the numbers don't add up."
  },
  {
    icon: BookOpen,
    title: "Step-by-Step Negotiation Playbook",
    desc: "Never wonder 'what do I say next?' The app maps your entire shopping timeline, keeping you organized from initial vehicle research all the way through the final signatures in the finance office."
  }
];

const differentiators = [
  {
    icon: Clock,
    title: "Aligned With Your Actual Life",
    desc: "You only buy a vehicle every few years. Big tech hates that because they want monthly subscriptions forever. Our tool is built for your actual buying cycle — use it intensely to win your deal, then owe nothing."
  },
  {
    icon: Shield,
    title: "Total Data Peace of Mind",
    desc: "Traditional automotive sites collect your info to sell you to dealerships. We chose a strict privacy-first model. Your dashboard is yours alone; we refuse to sell your information to eager sales departments."
  },
  {
    icon: Users,
    title: "Zero Corporate Pressure",
    desc: "Big startup apps compromise ethics to satisfy venture capitalists. Because this platform was built by an independent developer leveraging modern AI tools, overhead is near zero. We answer to you, not a boardroom."
  }
];

const articleCopyClass = "max-w-none space-y-8 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2:not(:first-child)]:pt-8 [&>h3]:text-xl [&>h3]:font-semibold [&>h3:not(:first-child)]:pt-6 [&>p]:leading-8 [&>ul]:space-y-4 [&>ol]:space-y-4";

const WhyAASExists = () => {
  const faqs = [
    {
      q: "Is daashboard free to use?",
      a: "Yes — the core tools are free. On the free plan you can add 1 vehicle profile with details, reviews, and notes, use Build Your Deal, and calculate the out-the-door price. Purchase lifetime access for unlimited vehicle profiles, saved OTD scenarios, the VIN Price Tracker & Incentives, and the Dealer Sentiment & Disclaimer Analyst. Beta tokens can also unlock access.",
    },
    {
      q: "Do you sell my contact information to dealerships?",
      a: "Never. Traditional auto sites exist to sell your phone number and email to local dealers as a 'lead.' We operate under a strict privacy-first model. Your dashboard is yours alone; we refuse to share your data with sales departments.",
    },
    {
      q: "I'm not a natural negotiator. Can this still help me?",
      a: "Absolutely. You don't need to be ruthless to get a fair price. The platform gives you a structured framework, organized timeline, and clear numbers so you can negotiate from confidence rather than charisma.",
    },
    {
      q: "How is this different from asking ChatGPT for car-buying advice?",
      a: "A chatbot gives you text. We give you a workspace. The daashboard organizes your budget, compares real dealership offers side-by-side, tracks your negotiation steps, and breaks down out-the-door pricing — things a wall of text simply cannot do.",
    },
  ];
  const canonical = "https://averageautoshopper.com/why-average-auto-shopper";

  useSEO({
    title: "Why Average Auto Shopper Exists | Your Private Car-Buying Command Center",
    description: "The traditional car-buying process is designed to overwhelm you. Average Auto Shopper exists to turn you from a target into a strategist with a private, organized workspace.",
    canonical,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "Why Average Auto Shopper Exists (And Why It's Built for You)",
        description: "How the daashboard turns car shoppers from targets into strategists with organized deal comparison, OTD math, and negotiation tracking.",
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
          { "@type": "ListItem", position: 2, name: "Why Average Auto Shopper", item: canonical },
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
          <Rocket className="h-3.5 w-3.5" /> Mission
        </div>

        <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
          Why Average Auto Shopper Exists (And Why It's Built for You)
        </h1>

        <TldrBlock text="The traditional car-buying process is designed to overwhelm you with confusing math, high-pressure tactics, and endless noise. Average Auto Shopper and the daashboard exist to turn you from a target into a strategist — giving you a private, organized workspace that tracks deals, exposes hidden fees, and guides your negotiation from research to signature." />

        <div className={articleCopyClass}>
          <h2>The Showroom Is Designed to Overwhelm You</h2>
          <p>
            When you step onto a dealership lot, you deserve to feel entirely in control. But the traditional car-buying process is designed to do the exact opposite: overwhelm you with confusing math, high-pressure sales tactics, and endless noise until you just want to get it over with.
          </p>

          <h2>Why AI Chatbots Fall Short</h2>
          <p>
            You might try to prep by asking a modern AI chatbot for advice, but an LLM alone isn't enough to survive the showroom. A chatbot just hands you a massive wall of text. It can't organize your budget, compare actual dealership offers side-by-side, or track your negotiation steps in real time. You don't need more reading material; you need a workspace.
          </p>

          <h2>That Is Why We Built This</h2>
          <p>
            That is why we built AverageAutoShopper.com and the daashboard. We designed this platform to turn you from a target into a strategist. We want to raise the average auto shopper's IQ and level the road ahead.
          </p>

          <h2>Your Private Car-Buying Command Center</h2>
          <p>
            The daashboard is your personal, private digital headquarters for the entire vehicle purchase journey. Instead of tracking your research across messy spreadsheets, random sticky notes, and scattered emails, the web app centralizes your entire strategy into one intuitive space.
          </p>
        </div>

        <div className="not-prose grid gap-6 my-14 md:grid-cols-3">
          {advantages.map(a => (
            <div key={a.title} className="border border-border rounded-lg p-5 bg-card">
              <a.icon className="h-5 w-5 text-primary mb-3" />
              <h4 className="font-semibold mb-2">{a.title}</h4>
              <p className="text-sm text-muted-foreground m-0">{a.desc}</p>
            </div>
          ))}
        </div>

        <div className={articleCopyClass}>
          <h2>Why a Tool Like This Didn't Exist Until Now</h2>
          <p>
            The traditional tech industry has a massive blind spot when it comes to helping everyday car buyers, because their business models rely on the dealerships, not the consumers. We chose a completely different path.
          </p>
        </div>

        <div className="not-prose grid gap-6 my-14 md:grid-cols-3">
          {differentiators.map(d => (
            <div key={d.title} className="border border-border rounded-lg p-5 bg-card">
              <d.icon className="h-5 w-5 text-primary mb-3" />
              <h4 className="font-semibold mb-2">{d.title}</h4>
              <p className="text-sm text-muted-foreground m-0">{d.desc}</p>
            </div>
          ))}
        </div>

        <div className={articleCopyClass}>
          <h2>The Bottom Line</h2>
          <p>
            You don't need to be a ruthless, natural-born negotiator to get a fair price on your next vehicle. You just need a system that keeps you organized, clear-headed, and one step ahead of the finance office.
          </p>
          <p>
            You bring the decision. We'll provide the framework. We're here to level the road ahead.
          </p>
        </div>

        <TopicFAQs faqs={faqs} />

        <div className="mt-12 p-6 border border-border rounded-xl bg-secondary/50 text-center">
          <h3 className="text-xl font-semibold mb-2">Ready to shop like a strategist?</h3>
          <p className="text-sm text-muted-foreground mb-4">Join thousands of shoppers using daashboard to organize their deal, compare offers, and protect their capital.</p>
          <Link to="/upgrade" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition">
            Get daashboard Access
          </Link>
        </div>
      </article>
    </AdaptiveLayout>
  );
};

export default WhyAASExists;
