import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useSEO } from "@/hooks/useSEO";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: React.ReactNode;
}

const faqs: FAQItem[] = [
  {
    question: "Why is daashboard built as a web app?",
    answer: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Cross-Device Flexibility:</strong> Access your car-buying workspace seamlessly across macOS, Windows, iOS, Android, Linux, and tablets without installing separate software.
        </li>
        <li>
          <strong>Universal Browser Support:</strong> Works across Safari, Chrome, Edge, Firefox, Brave, and Opera.
        </li>
        <li>
          <strong>Always Up to Date:</strong> Zero updates or downloads to manage. You automatically run the newest, most secure version every time you log in.
        </li>
        <li>
          <strong>Zero Storage Bloat:</strong> Requires virtually no local phone or computer storage space compared to traditional native apps.
        </li>
      </ul>
    ),
  },
  {
    question: "Why isn't daashboard in the Apple App Store or Google Play Store?",
    answer: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Instant Access:</strong> No searching app stores, signing into store accounts, or managing permissions—just open your browser and start working.
        </li>
        <li>
          <strong>Rapid Updates:</strong> New features, fixes, and improvements go live instantly for everyone without store review delays.
        </li>
        <li>
          <strong>Unified Experience:</strong> Ensures every user gets the exact same layout and capabilities regardless of their operating system.
        </li>
      </ul>
    ),
  },
  {
    question: "Can I save daashboard as an app icon on my home screen?",
    answer: (
      <p>
        Yes! You can pin daashboard directly to your smartphone or tablet home screen. Once added, it launches in its own full-screen window without browser address bars for a native app feel.
      </p>
    ),
  },
  {
    question: "How do I add daashboard to my phone's home screen?",
    answer: (
      <div className="space-y-5">
        <div className="pt-4 border-t border-border first:border-0 first:pt-0">
          <h3 className="font-semibold text-foreground mb-2">Apple iPhone & iPad (Safari)</h3>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Open <strong>Safari</strong> and navigate to daashboard.</li>
            <li>Tap the <strong>Share</strong> button at the bottom of the screen (the square icon with an upward arrow).</li>
            <li>Scroll down the menu and tap <strong>Add to Home Screen</strong>.</li>
            <li>Confirm or edit the name, then tap <strong>Add</strong> in the top-right corner.</li>
          </ol>
        </div>
        <div className="pt-4 border-t border-border">
          <h3 className="font-semibold text-foreground mb-2">Android Devices (Google Chrome)</h3>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Open <strong>Google Chrome</strong> and navigate to daashboard.</li>
            <li>Tap the <strong>Menu</strong> icon (the three vertical dots in the top-right corner).</li>
            <li>Select <strong>Add to Home screen</strong> (or <strong>Install app</strong>).</li>
            <li>Tap <strong>Add</strong> in the prompt to confirm.</li>
          </ol>
        </div>
      </div>
    ),
  },
];

const FAQPage = () => {
  useSEO({
    title: "Frequently Asked Questions | Average Auto Shopper",
    description: "Find answers to common questions about daashboard, how to access it on any device, and why it's built as a web app.",
    canonical: "https://averageautoshopper.com/faq",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: typeof f.answer === "string" ? f.answer : "",
          },
        })),
      },
    ],
  });

  return (
    <AdaptiveLayout>
      <section className="px-4 py-12 md:py-20">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-10">
            Frequently Asked Questions
          </h1>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="group border border-border bg-card rounded-xl overflow-hidden open:shadow-sm transition-shadow"
              >
                <summary className="font-medium cursor-pointer list-none flex items-start justify-between gap-3 p-5 hover:bg-accent/30 transition-colors">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-4 w-4 mt-1 text-muted-foreground shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </AdaptiveLayout>
  );
};

export default FAQPage;
