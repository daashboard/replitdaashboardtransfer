import { useEffect, useRef } from "react";
import { markTopicRead } from "@/lib/ignitionIndexTracking";
import { useParams, Link } from "react-router-dom";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { ArrowLeft, BookOpen, ArrowRight, Clock } from "lucide-react";
import { getTopicBySlug, knowledgeTopics, calculateReadTime } from "@/data/knowledgeTopics";
import { getTopicSEO } from "@/data/knowledgeTopicsSEO";
import ReactMarkdown from "react-markdown";
import { ReadingProgress } from "@/components/knowledge/ReadingProgress";
import { useSEO } from "@/hooks/useSEO";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { KnowledgeTopicSEO, TldrBlock, TopicFAQs } from "@/components/knowledge/KnowledgeTopicSEO";
import { BudgetPieChart, DepreciationChart, CreditScoreChart, LeaseVsBuyComparison, Checklist, FourSquareDiagram, TimelineChart } from "@/components/knowledge";
import { InsuranceCostTable, MaintenanceCostTable, BudgetBreakdownTable } from "@/components/knowledge/BudgetTables";
import { GasBillCalculator } from "@/components/knowledge/GasBillCalculator";
import { AutoLoanCalculator } from "@/components/knowledge/AutoLoanCalculator";
import { DepreciationTable, HiddenCostsMaintenanceTable, CommonRepairCostsTable, UpfrontFeesTable, HiddenCostsChecklist } from "@/components/knowledge/HiddenCostsTables";
import { CreditTierTable, CreditScoreFactorsTable, UtilizationTargetsTable, DisputeContactsTable, RapidTacticsTable, CreditScoreChecklist, LenderFactorsTable } from "@/components/knowledge/CreditScoreTables";
import { NeedsVsWantsTable, RealNeedsTable, CommonWantsTable, PackageTrapTable, FuelEconomyComparisonTable, NeedsWantsChecklist } from "@/components/knowledge/NeedsWantsTables";
import { SafetyTypesTable, FoundationFeaturesTable, CollisionAvoidanceTable, AwarenessTable, LaneManagementTable, LuxuryFeaturesTable, NHTSARecommendationsTable, SafetyShoppingChecklist } from "@/components/knowledge/SafetyFeaturesTables";
import { JDPowerComparisonTable, RatingSourcesComparisonTable, RepairPalMetricsTable, WhichSourceTable, EVReliabilityWarningTable, ReliabilityResearchChecklist } from "@/components/knowledge/ReliabilityRatingsTables";
import { ReviewsVsForumsTable, TSBvsRecallTable, SearchOperatorsTable, CommonProblemsSearchTable, SystemicProblemSignsTable, DealershipTacticsTable, ForumQualitySignsTable, ForumResearchChecklist } from "@/components/knowledge/CarForumsTables";
import { InventoryStatusTable, DemoLoanerComparisonTable, WarrantyWarningTable, NegotiationFormulasTable, FilterPriorityTable, NewVsUsedMythTable, DealerWebsiteChecklist } from "@/components/knowledge/DealerWebsitesTables";
import { TrimPricingExampleTable, FeatureBundlingTrapTable, HiddenRepairCostsTable, TrimLevelStrategyTable, ModernBaseTrimTable, TrimLevelChecklist } from "@/components/knowledge/TrimLevelsTables";
import { ValueTypesTable, KBBvsEdmundsTable, PreQualVsPreApprovalTable, DealerReserveWarning, PreApprovalBenefitsTable, MSRPvsInvoiceTable, HiddenDealerProfitTable, NegotiableFeesTable, BackendProfitTable, GAPInsuranceComparisonTable, FIBattlePlanChecklist, DealerPressureScriptsTable, ThreeStepSequenceTable, FourSquareExplainedTable, FourSquareTricksTable, FourSquareScriptsTable } from "@/components/knowledge/NegotiationTables";
import { DeliveryExteriorChecklist, VINVerificationTable, DeliveryInteriorChecklist, DeliveryDocumentsTable, ContractFeesTable, LoanDisclosuresTable, ContractRedFlagsTable, ContractReviewChecklist, CoolingOffMythTable, WaysToGetOutTable, LemonLawCriteriaTable, CancelableProductsTable, MaintenanceUpsellsTable, MaintenanceDefenseQuestions, WarrantyActInfo, BreakInRulesTable, BreakInTimelineTable, BrakeBeddingInfo, EarlyOilChangeDebate } from "@/components/knowledge/PurchaseCareTables";

// Topic-specific visual enhancements
const getTopicVisuals = (slug: string) => {
  const visuals: Record<string, React.ReactNode[]> = {
    "car-budgets": [<BudgetPieChart key="budget-chart" title="Example Monthly Car Budget ($600 MAB)" data={[{
      name: "Car Payment",
      value: 97,
      color: "hsl(var(--chart-1))"
    }, {
      name: "Insurance",
      value: 215,
      color: "hsl(var(--chart-2))"
    }, {
      name: "Gas",
      value: 139,
      color: "hsl(var(--chart-4))"
    }, {
      name: "Maintenance",
      value: 149,
      color: "hsl(var(--chart-3))"
    }]} />],
    "hidden-costs": [<DepreciationChart key="depreciation" initialValue={40000} />, <BudgetPieChart key="tco-chart" title="True Cost of Ownership (Annual)" data={[{
      name: "Depreciation",
      value: 6400,
      color: "hsl(var(--destructive))"
    }, {
      name: "Insurance",
      value: 2580,
      color: "hsl(var(--chart-2))"
    }, {
      name: "Fuel",
      value: 1668,
      color: "hsl(var(--chart-4))"
    }, {
      name: "Maintenance",
      value: 1500,
      color: "hsl(var(--chart-3))"
    }, {
      name: "Registration/Taxes",
      value: 500,
      color: "hsl(var(--chart-1))"
    }]} />],
    "lease-vs-buy": [<LeaseVsBuyComparison key="lease-compare" />],
    "credit-score": [<CreditScoreChart key="credit-chart" />, <Checklist key="credit-checklist" title="Credit Score Improvement Checklist (30-60 Days)" description="Complete before applying for auto financing" items={[{
      id: "1",
      text: "Check credit score from all three bureaus (free via AnnualCreditReport.com)"
    }, {
      id: "2",
      text: "Dispute any errors on your credit reports"
    }, {
      id: "3",
      text: "Pay down credit card balances to under 10% utilization"
    }, {
      id: "4",
      text: "Set up automatic payments on all accounts"
    }, {
      id: "5",
      text: "Pay credit cards BEFORE statement closing date"
    }, {
      id: "6",
      text: "Request credit limit increases on existing cards"
    }, {
      id: "7",
      text: "Ask a family member to add you as authorized user (if needed)"
    }, {
      id: "8",
      text: "Avoid opening new credit accounts"
    }, {
      id: "9",
      text: "Do all rate shopping within a 14-day window"
    }]} />],
    "needs-vs-wants": [],
    "four-square-method": [<FourSquareDiagram key="four-square" />, <TimelineChart key="negotiation-timeline" title="The Right Way: Negotiate in Sequence" items={[{
      milestone: "Step 1: Get Pre-Approved",
      description: "Lock in your rate from bank/credit union. This kills 2 squares."
    }, {
      milestone: "Step 2: Get Trade-In Offers",
      description: "CarMax, Carvana, Vroom. Know your minimum before dealership."
    }, {
      milestone: "Step 3: Negotiate Car Price ONLY",
      description: "Focus only on out-the-door price. Don't mention financing or trade yet.",
      highlight: true
    }, {
      milestone: "Step 4: Present Trade-In",
      description: "Only after car price is locked. Compare to your outside offers."
    }, {
      milestone: "Step 5: Financing Last",
      description: "Let them try to beat your pre-approval. Don't extend loan term."
    }]} />],
    "loan-pre-approval": [<Checklist key="preapproval-checklist" title="Pre-Approval Checklist" description="Get approved BEFORE visiting any dealership" items={[{
      id: "1",
      text: "Check credit score and review reports"
    }, {
      id: "2",
      text: "Calculate your maximum comfortable monthly payment"
    }, {
      id: "3",
      text: "Research current auto loan rates online"
    }, {
      id: "4",
      text: "Apply at your bank for pre-approval"
    }, {
      id: "5",
      text: "Apply at 2-3 credit unions (often best rates)"
    }, {
      id: "6",
      text: "Compare all offers: APR, term, fees"
    }, {
      id: "7",
      text: "Get your best offer in writing"
    }, {
      id: "8",
      text: "Note: Complete all applications within 14 days"
    }]} />],
    "fi-office": [<BudgetPieChart key="fi-markup" title="Typical F&I Product Markups" data={[{
      name: "Your Cost",
      value: 50,
      color: "hsl(var(--chart-1))"
    }, {
      name: "Dealer Profit",
      value: 50,
      color: "hsl(var(--destructive))"
    }]} />, <Checklist key="fi-checklist" title="F&I Office Battle Plan" description="Complete BEFORE entering the F&I office" items={[{
      id: "1",
      text: "Have pre-approved financing ready"
    }, {
      id: "2",
      text: "Know if you need GAP insurance (call your insurer first)"
    }, {
      id: "3",
      text: "Research third-party extended warranty prices"
    }, {
      id: "4",
      text: "Commit to refusing dealer add-ons (paint protection, VIN etching)"
    }, {
      id: "5",
      text: "Review every line item separately - never discuss monthly payment"
    }, {
      id: "6",
      text: "Check that all numbers match what you negotiated"
    }, {
      id: "7",
      text: "Remember: You can cancel most products within 30-60 days"
    }]} />],
    "buying-new-car": [<TimelineChart key="buying-timeline" title="The Three-Step Negotiation Sequence" items={[{
      milestone: "Step 1: Lock in Car Price",
      description: "Negotiate ONLY the vehicle price. Don't mention trade-in or financing.",
      highlight: true
    }, {
      milestone: "Step 2: Handle Trade-In",
      description: "After price is locked, present your trade. Have CarMax/Carvana offers ready."
    }, {
      milestone: "Step 3: Financing Last",
      description: "Show your pre-approval. Ask: 'Can you beat this rate?'"
    }]} />],
    "delivery-checklist": [<Checklist key="delivery-checklist" title="New Car Delivery Inspection" description="Do NOT sign until you've checked everything" items={[{
      id: "1",
      text: "Walk around exterior - check for scratches, dents, paint issues"
    }, {
      id: "2",
      text: "Verify correct wheels, tires, and trim level"
    }, {
      id: "3",
      text: "Open hood - check fluid levels are topped off"
    }, {
      id: "4",
      text: "Test all seat adjustments and seatbelts"
    }, {
      id: "5",
      text: "Test climate control (AC and heat)"
    }, {
      id: "6",
      text: "Verify floor mats, headrests, cargo covers present"
    }, {
      id: "7",
      text: "Connect phone to Bluetooth and test CarPlay/Android Auto"
    }, {
      id: "8",
      text: "Test backup camera and all key fobs"
    }, {
      id: "9",
      text: "Short test drive - listen for rattles, check brakes"
    }, {
      id: "10",
      text: "Verify VIN and odometer match contract"
    }, {
      id: "11",
      text: "Confirm final price matches negotiated deal"
    }, {
      id: "12",
      text: "Receive: Owner's manual, warranty card, registration, all key fobs"
    }]} />],
    "reading-car-contract": [<Checklist key="contract-checklist" title="Contract Review Checklist" description="Your final chance to catch errors" items={[{
      id: "1",
      text: "VIN on contract matches VIN on car (dashboard, doorjamb)"
    }, {
      id: "2",
      text: "Odometer reading is correct"
    }, {
      id: "3",
      text: "Selling price matches negotiated amount"
    }, {
      id: "4",
      text: "All rebates and incentives are listed"
    }, {
      id: "5",
      text: "Trade-in value matches agreement"
    }, {
      id: "6",
      text: "Doc fee is within state cap"
    }, {
      id: "7",
      text: "No unauthorized dealer add-ons"
    }, {
      id: "8",
      text: "APR matches pre-approval or dealer offer"
    }, {
      id: "9",
      text: "Loan term is what you agreed to (no extension)"
    }, {
      id: "10",
      text: "Review Total of Payments - this is what you'll actually pay"
    }, {
      id: "11",
      text: "No unwanted F&I products added"
    }, {
      id: "12",
      text: "Check for mandatory arbitration clause"
    }]} />],
    "first-1000-miles": [<TimelineChart key="breakin-timeline" title="Break-In Period Timeline" items={[{
      milestone: "0-200 Miles",
      description: "No hard braking. No aggressive cornering. Bed in brakes gently."
    }, {
      milestone: "0-500 Miles",
      description: "No towing whatsoever. Light loads only."
    }, {
      milestone: "0-1,000 Miles",
      description: "Vary your speed constantly. No cruise control. Stay under 4,000 RPM.",
      highlight: true
    }, {
      milestone: "1,000 Miles",
      description: "Optional early oil change to remove break-in metal particles."
    }, {
      milestone: "1,000+ Miles",
      description: "Normal driving. Follow manufacturer maintenance schedule."
    }]} />],
    "car-maintenance": [<Checklist key="maintenance-checklist" title="Service Advisor Defense Questions" description="Ask these before agreeing to any upsell" items={[{
      id: "1",
      text: "Can you show me where this is listed in the manufacturer schedule?"
    }, {
      id: "2",
      text: "What is the exact mileage interval in my owner's manual?"
    }, {
      id: "3",
      text: "Can I see the current condition of the part?"
    }, {
      id: "4",
      text: "What's the measurement of remaining brake pad thickness?"
    }, {
      id: "5",
      text: "Is this a flush or a drain-and-fill? What does my manual specify?"
    }]} />],
    "car-value": [<TimelineChart key="value-steps" title="Getting Your Car's True Value" items={[{
      milestone: "Step 1: Use Your VIN",
      description: "Enter VIN on both KBB and Edmunds for exact options."
    }, {
      milestone: "Step 2: Be Honest on Condition",
      description: "Only 3% of cars qualify as 'Excellent'. Start at 'Good'.",
      highlight: true
    }, {
      milestone: "Step 3: Get Both Estimates",
      description: "KBB for optimistic view, Edmunds TMV for realistic."
    }, {
      milestone: "Step 4: Get Real Offers",
      description: "CarMax, Carvana, Vroom for instant cash offers."
    }]} />],
    "rights-after-sale": [<TimelineChart key="lemon-timeline" title="Lemon Law Process" items={[{
      milestone: "Document Everything",
      description: "Save all repair orders. Note dates, mileage, descriptions."
    }, {
      milestone: "3-4 Repair Attempts",
      description: "Give manufacturer reasonable chance to fix (1-2 for safety defects).",
      highlight: true
    }, {
      milestone: "Or 30+ Days in Shop",
      description: "If cumulative warranty repair time exceeds 30 days."
    }, {
      milestone: "Written Notification",
      description: "Send certified letter to manufacturer with all details."
    }, {
      milestone: "Resolution",
      description: "Request replacement vehicle or full buyback."
    }]} />]
  };
  return visuals[slug] || [];
};
const KnowledgeTopic = () => {
  const {
    slug
  } = useParams<{
    slug: string;
  }>();
  const topic = slug ? getTopicBySlug(slug) : undefined;
  const topicVisuals = slug ? getTopicVisuals(slug) : [];
  const articleRef = useRef<HTMLElement | null>(null) as React.RefObject<HTMLElement>;
  const topicSEO = slug ? getTopicSEO(slug) : undefined;

  useEffect(() => {
    if (topic && slug) markTopicRead(slug);
  }, [topic, slug]);

  const topicDescription = topic
    ? (() => {
        const cleaned = topic.content.replace(/[#>*_`\-[\]()!]/g, " ").replace(/\s+/g, " ").trim();
        return cleaned.length > 155 ? cleaned.slice(0, 152).trimEnd() + "..." : cleaned;
      })()
    : "";

  // Fallback SEO for topics without rich AEO/GEO metadata yet.
  // When topicSEO exists, KnowledgeTopicSEO owns head + structured data instead.
  useSEO({
    title: topicSEO
      ? topicSEO.metaTitle
      : topic
        ? `${topic.shortTitle} | Knowledge Base`
        : "Knowledge Base | Average Auto Shopper",
    description: topicSEO?.metaDescription || topicDescription || "Learn the car buying process step-by-step with our knowledge base.",
    canonical: topic ? `https://averageautoshopper.com/knowledge/${topic.slug}` : "https://averageautoshopper.com/knowledge",
    jsonLd: topicSEO
      ? undefined
      : topic
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: topic.title,
            description: topicDescription,
            author: { "@type": "Organization", name: "Average Auto Shopper" },
            publisher: {
              "@type": "Organization",
              name: "Average Auto Shopper",
              logo: { "@type": "ImageObject", url: "https://averageautoshopper.com/favicon.png" },
            },
            mainEntityOfPage: `https://averageautoshopper.com/knowledge/${topic.slug}`,
            articleSection: `Stage ${topic.stage}: ${topic.stageTitle}`,
          }
        : undefined,
  });

  if (!topic) {
    return <AdaptiveLayout>
        <main className="flex-1 px-4 py-12">
          <div className="container mx-auto max-w-3xl text-center">
            <h1 className="text-2xl font-bold mb-4">Topic Not Found</h1>
            <Link to="/knowledge" className="text-primary hover:underline">
              Return to Knowledge Base
            </Link>
          </div>
        </main>
      </AdaptiveLayout>;
  }
  const stageTopics = knowledgeTopics.filter(t => t.stage === topic.stage);
  const currentIndex = stageTopics.findIndex(t => t.slug === topic.slug);
  const prevTopic = currentIndex > 0 ? stageTopics[currentIndex - 1] : null;
  const nextTopic = currentIndex < stageTopics.length - 1 ? stageTopics[currentIndex + 1] : null;
  return <AdaptiveLayout>
      <ReadingProgress />

      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-3xl">
          {/* Breadcrumb */}
          <Link to="/knowledge" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Knowledge Base
          </Link>

          <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4">
            <div className="inline-flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1 md:py-1.5 bg-card rounded-full border border-border">
              <BookOpen className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">
                Stage {topic.stage}: {topic.stageTitle}
              </span>
            </div>
            <div className="inline-flex items-center gap-1 md:gap-1.5 px-2 md:px-3 py-1 md:py-1.5 bg-card rounded-full border border-border">
              <Clock className="h-3 w-3 md:h-3.5 md:w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {topic.readTime || calculateReadTime(topic.content)} min read
              </span>
            </div>
          </div>

          <div className="mb-6">
            <ReadAloudButton containerRef={articleRef} />

            <p className="text-xs text-muted-foreground mt-2">Reads this guide aloud. Charts, graphs, tables, and interactive tools are skipped.</p>
          </div>

          {topicSEO && (
            <KnowledgeTopicSEO
              slug={topic.slug}
              shortTitle={topic.shortTitle}
              stageTitle={`Stage ${topic.stage}: ${topic.stageTitle}`}
              seo={topicSEO}
            />
          )}
          {topicSEO?.tldr && <TldrBlock text={topicSEO.tldr} />}

          {/* Article Content */}

          <article ref={articleRef} className="prose prose-neutral dark:prose-invert max-w-none">
            {topic.content.split(/(<InsuranceCostTable \/>|<MaintenanceCostTable \/>|<BudgetBreakdownTable \/>|<ActionPlanChecklist \/>|<GasBillCalculator \/>|<AutoLoanCalculator \/>|<DepreciationTable \/>|<HiddenCostsMaintenanceTable \/>|<CommonRepairCostsTable \/>|<UpfrontFeesTable \/>|<HiddenCostsChecklist \/>|<CreditTierTable \/>|<CreditScoreFactorsTable \/>|<UtilizationTargetsTable \/>|<DisputeContactsTable \/>|<RapidTacticsTable \/>|<CreditScoreChecklist \/>|<LenderFactorsTable \/>|<NeedsVsWantsTable \/>|<RealNeedsTable \/>|<CommonWantsTable \/>|<PackageTrapTable \/>|<FuelEconomyComparisonTable \/>|<NeedsWantsChecklist \/>|<SafetyTypesTable \/>|<FoundationFeaturesTable \/>|<CollisionAvoidanceTable \/>|<AwarenessTable \/>|<LaneManagementTable \/>|<LuxuryFeaturesTable \/>|<NHTSARecommendationsTable \/>|<SafetyShoppingChecklist \/>|<JDPowerComparisonTable \/>|<RatingSourcesComparisonTable \/>|<RepairPalMetricsTable \/>|<WhichSourceTable \/>|<EVReliabilityWarningTable \/>|<ReliabilityResearchChecklist \/>|<ReviewsVsForumsTable \/>|<TSBvsRecallTable \/>|<SearchOperatorsTable \/>|<CommonProblemsSearchTable \/>|<SystemicProblemSignsTable \/>|<DealershipTacticsTable \/>|<ForumQualitySignsTable \/>|<ForumResearchChecklist \/>|<InventoryStatusTable \/>|<DemoLoanerComparisonTable \/>|<WarrantyWarningTable \/>|<NegotiationFormulasTable \/>|<FilterPriorityTable \/>|<NewVsUsedMythTable \/>|<DealerWebsiteChecklist \/>|<TrimPricingExampleTable \/>|<FeatureBundlingTrapTable \/>|<HiddenRepairCostsTable \/>|<TrimLevelStrategyTable \/>|<ModernBaseTrimTable \/>|<TrimLevelChecklist \/>|<ValueTypesTable \/>|<KBBvsEdmundsTable \/>|<PreQualVsPreApprovalTable \/>|<DealerReserveWarning \/>|<PreApprovalBenefitsTable \/>|<MSRPvsInvoiceTable \/>|<HiddenDealerProfitTable \/>|<NegotiableFeesTable \/>|<BackendProfitTable \/>|<GAPInsuranceComparisonTable \/>|<FIBattlePlanChecklist \/>|<DealerPressureScriptsTable \/>|<ThreeStepSequenceTable \/>|<FourSquareExplainedTable \/>|<FourSquareTricksTable \/>|<FourSquareScriptsTable \/>|<DeliveryExteriorChecklist \/>|<VINVerificationTable \/>|<DeliveryInteriorChecklist \/>|<DeliveryDocumentsTable \/>|<ContractFeesTable \/>|<LoanDisclosuresTable \/>|<ContractRedFlagsTable \/>|<ContractReviewChecklist \/>|<CoolingOffMythTable \/>|<WaysToGetOutTable \/>|<LemonLawCriteriaTable \/>|<CancelableProductsTable \/>|<MaintenanceUpsellsTable \/>|<MaintenanceDefenseQuestions \/>|<WarrantyActInfo \/>|<BreakInRulesTable \/>|<BreakInTimelineTable \/>|<BrakeBeddingInfo \/>|<EarlyOilChangeDebate \/>)/).map((part, index) => {
            if (part === '<InsuranceCostTable />') {
              return <InsuranceCostTable key={index} />;
            }
            if (part === '<MaintenanceCostTable />') {
              return <MaintenanceCostTable key={index} />;
            }
            if (part === '<BudgetBreakdownTable />') {
              return <BudgetBreakdownTable key={index} />;
            }
            if (part === '<GasBillCalculator />') {
              return <GasBillCalculator key={index} />;
            }
            if (part === '<AutoLoanCalculator />') {
              return <AutoLoanCalculator key={index} />;
            }
            if (part === '<DepreciationTable />') {
              return <DepreciationTable key={index} />;
            }
            if (part === '<HiddenCostsMaintenanceTable />') {
              return <HiddenCostsMaintenanceTable key={index} />;
            }
            if (part === '<CommonRepairCostsTable />') {
              return <CommonRepairCostsTable key={index} />;
            }
            if (part === '<UpfrontFeesTable />') {
              return <UpfrontFeesTable key={index} />;
            }
            if (part === '<HiddenCostsChecklist />') {
              return <HiddenCostsChecklist key={index} />;
            }
            if (part === '<CreditTierTable />') {
              return <CreditTierTable key={index} />;
            }
            if (part === '<CreditScoreFactorsTable />') {
              return <CreditScoreFactorsTable key={index} />;
            }
            if (part === '<UtilizationTargetsTable />') {
              return <UtilizationTargetsTable key={index} />;
            }
            if (part === '<DisputeContactsTable />') {
              return <DisputeContactsTable key={index} />;
            }
            if (part === '<RapidTacticsTable />') {
              return <RapidTacticsTable key={index} />;
            }
            if (part === '<CreditScoreChecklist />') {
              return <CreditScoreChecklist key={index} />;
            }
            if (part === '<LenderFactorsTable />') {
              return <LenderFactorsTable key={index} />;
            }
            if (part === '<NeedsVsWantsTable />') {
              return <NeedsVsWantsTable key={index} />;
            }
            if (part === '<RealNeedsTable />') {
              return <RealNeedsTable key={index} />;
            }
            if (part === '<CommonWantsTable />') {
              return <CommonWantsTable key={index} />;
            }
            if (part === '<PackageTrapTable />') {
              return <PackageTrapTable key={index} />;
            }
            if (part === '<FuelEconomyComparisonTable />') {
              return <FuelEconomyComparisonTable key={index} />;
            }
            if (part === '<NeedsWantsChecklist />') {
              return <NeedsWantsChecklist key={index} />;
            }
            if (part === '<SafetyTypesTable />') {
              return <SafetyTypesTable key={index} />;
            }
            if (part === '<FoundationFeaturesTable />') {
              return <FoundationFeaturesTable key={index} />;
            }
            if (part === '<CollisionAvoidanceTable />') {
              return <CollisionAvoidanceTable key={index} />;
            }
            if (part === '<AwarenessTable />') {
              return <AwarenessTable key={index} />;
            }
            if (part === '<LaneManagementTable />') {
              return <LaneManagementTable key={index} />;
            }
            if (part === '<LuxuryFeaturesTable />') {
              return <LuxuryFeaturesTable key={index} />;
            }
            if (part === '<NHTSARecommendationsTable />') {
              return <NHTSARecommendationsTable key={index} />;
            }
            if (part === '<SafetyShoppingChecklist />') {
              return <SafetyShoppingChecklist key={index} />;
            }
            if (part === '<JDPowerComparisonTable />') {
              return <JDPowerComparisonTable key={index} />;
            }
            if (part === '<RatingSourcesComparisonTable />') {
              return <RatingSourcesComparisonTable key={index} />;
            }
            if (part === '<RepairPalMetricsTable />') {
              return <RepairPalMetricsTable key={index} />;
            }
            if (part === '<WhichSourceTable />') {
              return <WhichSourceTable key={index} />;
            }
            if (part === '<EVReliabilityWarningTable />') {
              return <EVReliabilityWarningTable key={index} />;
            }
            if (part === '<ReliabilityResearchChecklist />') {
              return <ReliabilityResearchChecklist key={index} />;
            }
            if (part === '<ReviewsVsForumsTable />') {
              return <ReviewsVsForumsTable key={index} />;
            }
            if (part === '<TSBvsRecallTable />') {
              return <TSBvsRecallTable key={index} />;
            }
            if (part === '<SearchOperatorsTable />') {
              return <SearchOperatorsTable key={index} />;
            }
            if (part === '<CommonProblemsSearchTable />') {
              return <CommonProblemsSearchTable key={index} />;
            }
            if (part === '<SystemicProblemSignsTable />') {
              return <SystemicProblemSignsTable key={index} />;
            }
            if (part === '<DealershipTacticsTable />') {
              return <DealershipTacticsTable key={index} />;
            }
            if (part === '<ForumQualitySignsTable />') {
              return <ForumQualitySignsTable key={index} />;
            }
            if (part === '<ForumResearchChecklist />') {
              return <ForumResearchChecklist key={index} />;
            }
            if (part === '<InventoryStatusTable />') {
              return <InventoryStatusTable key={index} />;
            }
            if (part === '<DemoLoanerComparisonTable />') {
              return <DemoLoanerComparisonTable key={index} />;
            }
            if (part === '<WarrantyWarningTable />') {
              return <WarrantyWarningTable key={index} />;
            }
            if (part === '<NegotiationFormulasTable />') {
              return <NegotiationFormulasTable key={index} />;
            }
            if (part === '<FilterPriorityTable />') {
              return <FilterPriorityTable key={index} />;
            }
            if (part === '<NewVsUsedMythTable />') {
              return <NewVsUsedMythTable key={index} />;
            }
            if (part === '<DealerWebsiteChecklist />') {
              return <DealerWebsiteChecklist key={index} />;
            }
            if (part === '<TrimPricingExampleTable />') {
              return <TrimPricingExampleTable key={index} />;
            }
            if (part === '<FeatureBundlingTrapTable />') {
              return <FeatureBundlingTrapTable key={index} />;
            }
            if (part === '<HiddenRepairCostsTable />') {
              return <HiddenRepairCostsTable key={index} />;
            }
            if (part === '<TrimLevelStrategyTable />') {
              return <TrimLevelStrategyTable key={index} />;
            }
            if (part === '<ModernBaseTrimTable />') {
              return <ModernBaseTrimTable key={index} />;
            }
            if (part === '<TrimLevelChecklist />') {
              return <TrimLevelChecklist key={index} />;
            }
            if (part === '<ValueTypesTable />') return <ValueTypesTable key={index} />;
            if (part === '<KBBvsEdmundsTable />') return <KBBvsEdmundsTable key={index} />;
            if (part === '<PreQualVsPreApprovalTable />') return <PreQualVsPreApprovalTable key={index} />;
            if (part === '<DealerReserveWarning />') return <DealerReserveWarning key={index} />;
            if (part === '<PreApprovalBenefitsTable />') return <PreApprovalBenefitsTable key={index} />;
            if (part === '<MSRPvsInvoiceTable />') return <MSRPvsInvoiceTable key={index} />;
            if (part === '<HiddenDealerProfitTable />') return <HiddenDealerProfitTable key={index} />;
            if (part === '<NegotiableFeesTable />') return <NegotiableFeesTable key={index} />;
            if (part === '<BackendProfitTable />') return <BackendProfitTable key={index} />;
            if (part === '<GAPInsuranceComparisonTable />') return <GAPInsuranceComparisonTable key={index} />;
            if (part === '<FIBattlePlanChecklist />') return <FIBattlePlanChecklist key={index} />;
            if (part === '<DealerPressureScriptsTable />') return <DealerPressureScriptsTable key={index} />;
            if (part === '<ThreeStepSequenceTable />') return <ThreeStepSequenceTable key={index} />;
            if (part === '<FourSquareExplainedTable />') return <FourSquareExplainedTable key={index} />;
            if (part === '<FourSquareTricksTable />') return <FourSquareTricksTable key={index} />;
            if (part === '<FourSquareScriptsTable />') return <FourSquareScriptsTable key={index} />;
            if (part === '<DeliveryExteriorChecklist />') return <DeliveryExteriorChecklist key={index} />;
            if (part === '<VINVerificationTable />') return <VINVerificationTable key={index} />;
            if (part === '<DeliveryInteriorChecklist />') return <DeliveryInteriorChecklist key={index} />;
            if (part === '<DeliveryDocumentsTable />') return <DeliveryDocumentsTable key={index} />;
            if (part === '<ContractFeesTable />') return <ContractFeesTable key={index} />;
            if (part === '<LoanDisclosuresTable />') return <LoanDisclosuresTable key={index} />;
            if (part === '<ContractRedFlagsTable />') return <ContractRedFlagsTable key={index} />;
            if (part === '<ContractReviewChecklist />') return <ContractReviewChecklist key={index} />;
            if (part === '<CoolingOffMythTable />') return <CoolingOffMythTable key={index} />;
            if (part === '<WaysToGetOutTable />') return <WaysToGetOutTable key={index} />;
            if (part === '<LemonLawCriteriaTable />') return <LemonLawCriteriaTable key={index} />;
            if (part === '<CancelableProductsTable />') return <CancelableProductsTable key={index} />;
            if (part === '<MaintenanceUpsellsTable />') return <MaintenanceUpsellsTable key={index} />;
            if (part === '<MaintenanceDefenseQuestions />') return <MaintenanceDefenseQuestions key={index} />;
            if (part === '<WarrantyActInfo />') return <WarrantyActInfo key={index} />;
            if (part === '<BreakInRulesTable />') return <BreakInRulesTable key={index} />;
            if (part === '<BreakInTimelineTable />') return <BreakInTimelineTable key={index} />;
            if (part === '<BrakeBeddingInfo />') return <BrakeBeddingInfo key={index} />;
            if (part === '<EarlyOilChangeDebate />') return <EarlyOilChangeDebate key={index} />;
            return <ReactMarkdown key={index} components={{
              h1: ({
                children
              }) => <h1 className="text-3xl md:text-4xl font-bold mb-6 mt-0">{children}</h1>,
              h2: ({
                children
              }) => <h2 className="text-2xl font-semibold mt-10 mb-4 pb-2 border-b border-border">{children}</h2>,
              h3: ({
                children
              }) => <h3 className="text-xl font-semibold mt-8 mb-3">{children}</h3>,
              p: ({
                children
              }) => <p className="mb-4 leading-relaxed text-foreground/90">{children}</p>,
              ul: ({
                children
              }) => <ul className="mb-4 space-y-2">{children}</ul>,
              ol: ({
                children
              }) => <ol className="mb-4 space-y-2 list-decimal list-inside">{children}</ol>,
              li: ({
                children
              }) => <li className="leading-relaxed text-foreground/90">{children}</li>,
              table: ({
                children
              }) => <div className="overflow-x-auto mb-6 rounded-xl border border-border">
                        <table className="w-full border-collapse">{children}</table>
                      </div>,
              th: ({
                children
              }) => <th className="bg-secondary/50 px-4 py-3 text-left font-semibold border-b border-border">{children}</th>,
              td: ({
                children
              }) => <td className="px-4 py-3 border-b border-border">{children}</td>,
              blockquote: ({
                children
              }) => <blockquote className="border-l-4 border-primary bg-secondary/30 pl-4 pr-4 py-2 rounded-r-xl italic my-4">{children}</blockquote>,
              strong: ({
                children
              }) => <strong className="font-semibold text-foreground">{children}</strong>,
              a: ({ href, children }) => {
                const isInternal = href?.startsWith('/');
                if (isInternal) {
                  return <Link to={href!} className="text-primary font-medium underline underline-offset-2 hover:text-primary/80 transition-colors">{children}</Link>;
                }
                return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium underline underline-offset-2 hover:text-primary/80 transition-colors">{children}</a>;
              }
            }}>
                  {part}
                </ReactMarkdown>;
          })}
          </article>

          {/* Topic-specific visual enhancements */}
          {topicVisuals.length > 0 && <div className="mt-12 pt-8 border-t border-border">
              {topicVisuals}
            </div>}

          {/* FAQ Section (drives FAQPage JSON-LD) */}
          {topicSEO?.faqs && <TopicFAQs faqs={topicSEO.faqs} />}

          {/* Navigation */}
          <div className="mt-12 pt-8 border-t border-border">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              {prevTopic ? <Link to={`/knowledge/${prevTopic.slug}`} className="flex-1 p-4 rounded-xl border border-border hover:bg-secondary/50 hover:border-primary/30 transition-all group">
                  <span className="text-xs text-muted-foreground">Previous</span>
                  <div className="flex items-center gap-2 mt-1">
                    <ArrowLeft className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="font-medium text-sm">{prevTopic.shortTitle}</span>
                  </div>
                </Link> : <div className="flex-1" />}
              {nextTopic && <Link to={`/knowledge/${nextTopic.slug}`} className="flex-1 p-4 rounded-xl border border-border hover:bg-secondary/50 hover:border-primary/30 transition-all text-right group">
                  <span className="text-xs text-muted-foreground">Next</span>
                  <div className="flex items-center justify-end gap-2 mt-1">
                    <span className="font-medium text-sm">{nextTopic.shortTitle}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </Link>}
            </div>
          </div>

          {/* Back to Knowledge Base */}
          <div className="mt-8 text-center">
            <Link
              to="/knowledge"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Browse all topics in the Knowledge Base
            </Link>
          </div>
        </div>
      </main>

    </AdaptiveLayout>;
};
export default KnowledgeTopic;