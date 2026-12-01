import { Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { ArrowRight } from "lucide-react";
import { SECTION_META, sectionTileClass, sectionChipClass } from "@/lib/sectionMeta";

const Tools = () => {
  const toolsList = [
    SECTION_META.affordability,
    SECTION_META.interestRate,
    SECTION_META.otd,
    SECTION_META.brandQuiz,
  ] as const;

  const descriptions: Record<string, string> = {
    [SECTION_META.affordability.label]:
      "Stop relying on dealership estimates. Use our affordability calculator to test your income against the top financing standards—including the classic 20/4/10 and the 35% Total rule. See your real buying power in seconds and walk onto the lot with confidence.",
    [SECTION_META.interestRate.label]:
      "Compare up to 5 loan scenarios side-by-side. See total interest paid over the life of each loan.",
    [SECTION_META.otd.label]:
      "Calculate the true total cost of buying a car in any U.S. state — including sales tax, documentation fees, title, registration, and trade-in credits. Available for all 50 states.",
    [SECTION_META.brandQuiz.label]:
      "Answer 7 quick questions and discover which car brands match your lifestyle, values, and driving personality. Are you an Explorer, Innovator, Pragmatist, or Luxuryist?",
  };

  const ToolsIcon = SECTION_META.tools.icon;

  return (
    <AdaptiveLayout>
      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12 halftone-dots rounded-2xl p-8 -mx-4 md:mx-0">
            <div className={`${sectionChipClass} mb-4`}>
              <ToolsIcon className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Financial Tools</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Smart Calculators</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Make informed decisions with our suite of auto shopping calculators. Know your numbers before you walk into the dealership.
            </p>
          </div>

          {/* Tool cards — uniform mono-primary tile */}
          <div className="space-y-6">
            {toolsList.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  to={tool.href!}
                  className="block border border-border bg-card rounded-2xl p-6 md:p-8 hover:shadow-lg hover:border-primary/20 transition-all duration-300 group"
                >
                  <div className="flex items-start gap-4 md:gap-6">
                    <div className={`p-3 md:p-4 ${sectionTileClass} rounded-xl flex-shrink-0`}>
                      <Icon className="h-6 w-6 md:h-8 md:w-8" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl md:text-2xl font-bold mb-2">{tool.label}</h2>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                      </div>
                      <p className="text-muted-foreground">{descriptions[tool.label]}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </AdaptiveLayout>
  );
};

export default Tools;
