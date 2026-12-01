import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { SiteColorsProvider } from "@/hooks/useSiteColors";
import { ThemeProvider } from "next-themes";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import KnowledgeTopic from "./pages/KnowledgeTopic";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Tools from "./pages/Tools";
import AffordabilityCalculator from "./pages/AffordabilityCalculator";
import InterestRateCalculator from "./pages/InterestRateCalculator";
import Knowledge from "./pages/Knowledge";
import Glossary from "./pages/Glossary";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Admin from "./pages/Admin";
import AdminAnalytics from "./pages/AdminAnalytics";
import NewVehicleProfile from "./pages/NewVehicleProfile";
import VehicleProfileDetail from "./pages/VehicleProfileDetail";
import Foundations from "./pages/Foundations";
import About from "./pages/About";
import OTDHub from "./pages/OTDHub";
import OTDStatePage from "./pages/OTDStatePage";
import Upgrade from "./pages/Upgrade";
import PaymentSuccess from "./pages/PaymentSuccess";
import DisclaimerAnalyst from "./pages/DisclaimerAnalyst";
import AprVsRebateEvaluator from "./pages/AprVsRebateEvaluator";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import LegalDisclaimer from "./pages/LegalDisclaimer";
import BrandQuiz from "./pages/BrandQuiz";
import QuickStart from "./pages/QuickStart";
import Help from "./pages/Help";
import FTCWarningLetters from "./pages/FTCWarningLetters";
import WhatsAGoodDeal from "./pages/WhatsAGoodDeal";
import WhyAASExists from "./pages/WhyAASExists";
import FAQ from "./pages/FAQ";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <>{children}</> : <Navigate to="/auth" replace />;
}

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <SiteColorsProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/daashboard" element={<Dashboard />} />
                <Route path="/daashboard/vehicles/new" element={<NewVehicleProfile />} />
                <Route path="/daashboard/vehicles/:id" element={<VehicleProfileDetail />} />
                <Route path="/tools" element={<Tools />} />
                <Route path="/tools/affordability" element={<AffordabilityCalculator />} />
                <Route path="/tools/interest-rate" element={<InterestRateCalculator />} />
                <Route path="/knowledge" element={<Knowledge />} />
                
                <Route path="/knowledge/:slug" element={<KnowledgeTopic />} />
                <Route path="/glossary" element={<Glossary />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/foundations" element={<Foundations />} />
                <Route path="/about" element={<About />} />
                <Route path="/calculators/out-the-door-price" element={<OTDHub />} />
                <Route path="/calculators/otd-price/:stateSlug" element={<OTDStatePage />} />
                <Route path="/daashboard/disclaimer-analyst" element={<DisclaimerAnalyst />} />
                <Route path="/daashboard/apr-vs-rebate" element={<AprVsRebateEvaluator />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/upgrade" element={<Upgrade />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/legal-disclaimer" element={<LegalDisclaimer />} />
                <Route path="/quiz" element={<BrandQuiz />} />
                <Route path="/quick-start" element={<QuickStart />} />
                <Route path="/help" element={<RequireAuth><Help /></RequireAuth>} />
                <Route path="/ftc-dealer-warning-letters" element={<FTCWarningLetters />} />
                <Route path="/whats-a-good-deal" element={<WhatsAGoodDeal />} />
                <Route path="/why-average-auto-shopper" element={<WhyAASExists />} />
                <Route path="/faq" element={<FAQ />} />
                {/* Legacy /dashboard* redirects → /daashboard* */}
                <Route path="/dashboard" element={<Navigate to="/daashboard" replace />} />
                <Route path="/dashboard/*" element={<Navigate to="/daashboard" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
        </SiteColorsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
