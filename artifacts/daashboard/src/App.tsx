import React, { lazy, Suspense, useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { ClerkProvider, SignIn, SignUp, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import {
  buildAuthPath,
  clearPendingBetaIntent,
  getSafeRedirect,
  readPendingBetaIntent,
} from "@/lib/authNavigation";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SiteColorsProvider } from "@/hooks/useSiteColors";
import { ThemeProvider } from "next-themes";
import ScrollToTop from "@/components/ScrollToTop";
import { PremiumFeatureGate } from "@/components/dashboard/PremiumFeatureGate";

// Keep the app shell small: each page and its page-specific dependencies are
// fetched only when its route is visited.
const Index = lazy(() => import("./pages/Index"));
const KnowledgeTopic = lazy(() => import("./pages/KnowledgeTopic"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Tools = lazy(() => import("./pages/Tools"));
const AffordabilityCalculator = lazy(() => import("./pages/AffordabilityCalculator"));
const InterestRateCalculator = lazy(() => import("./pages/InterestRateCalculator"));
const Knowledge = lazy(() => import("./pages/Knowledge"));
const Glossary = lazy(() => import("./pages/Glossary"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics"));
const NewVehicleProfile = lazy(() => import("./pages/NewVehicleProfile"));
const VehicleProfileDetail = lazy(() => import("./pages/VehicleProfileDetail"));
const DealRooms = lazy(() => import("./pages/DealRooms"));
const Foundations = lazy(() => import("./pages/Foundations"));
const About = lazy(() => import("./pages/About"));
const OTDHub = lazy(() => import("./pages/OTDHub"));
const OTDStatePage = lazy(() => import("./pages/OTDStatePage"));
const Upgrade = lazy(() => import("./pages/Upgrade"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const DisclaimerAnalyst = lazy(() => import("./pages/DisclaimerAnalyst"));
const AprVsRebateEvaluator = lazy(() => import("./pages/AprVsRebateEvaluator"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const LegalDisclaimer = lazy(() => import("./pages/LegalDisclaimer"));
const BrandQuiz = lazy(() => import("./pages/BrandQuiz"));
const QuickStart = lazy(() => import("./pages/QuickStart"));
const Help = lazy(() => import("./pages/Help"));
const Profile = lazy(() => import("./pages/Profile"));
const FTCWarningLetters = lazy(() => import("./pages/FTCWarningLetters"));
const WhatsAGoodDeal = lazy(() => import("./pages/WhatsAGoodDeal"));
const WhyAASExists = lazy(() => import("./pages/WhyAASExists"));
const FAQ = lazy(() => import("./pages/FAQ"));

// REQUIRED — resolves key from hostname so the same build serves multiple Clerk domains
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — empty in dev (intentional), auto-set in prod
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkAppearance = {
  theme: shadcn,
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
  },
  variables: {
    colorPrimary: "hsl(221, 83%, 53%)",
    colorForeground: "hsl(222, 47%, 11%)",
    colorMutedForeground: "hsl(215, 16%, 47%)",
    colorDanger: "hsl(0, 84%, 60%)",
    colorBackground: "hsl(210, 40%, 98%)",
    colorInput: "hsl(0, 0%, 100%)",
    colorInputForeground: "hsl(222, 47%, 11%)",
    colorNeutral: "hsl(214, 32%, 91%)",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-lg",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-gray-900 font-semibold",
    headerSubtitle: "text-gray-500",
    socialButtonsBlockButtonText: "text-gray-700",
    formFieldLabel: "text-gray-700",
    footerActionLink: "text-blue-600 hover:text-blue-700",
    footerActionText: "text-gray-500",
    dividerText: "text-gray-400",
    identityPreviewEditButton: "text-blue-600",
    formFieldSuccessText: "text-green-600",
    alertText: "text-red-600",
    logoBox: "mb-2",
    logoImage: "h-8",
    socialButtonsBlockButton: "border border-gray-200",
    formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-white",
    formFieldInput: "border-gray-200 focus:border-blue-500",
    footerAction: "bg-gray-50",
    dividerLine: "bg-gray-200",
    alert: "bg-red-50",
    otpCodeFieldInput: "border-gray-200",
    formFieldRow: "mb-4",
    main: "p-6",
  },
};

function SignInPage() {
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={buildAuthPath("/sign-up", redirectTo)}
        forceRedirectUrl={redirectTo}
      />
      <p className="mt-4 max-w-md text-center text-sm text-muted-foreground">
        Forgot your password? Enter your email above, continue to the password step,
        then choose <span className="font-medium text-foreground">Forgot password?</span>{" "}
        to reset it securely.
      </p>
    </div>
  );
}

function SignUpPage() {
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={buildAuthPath("/sign-in", redirectTo)}
        forceRedirectUrl={redirectTo}
      />
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const location = useLocation();
  if (!isLoaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">
        Loading your session…
      </div>
    );
  }
  if (user) return <>{children}</>;

  const returnTo = `${location.pathname}${location.search}${location.hash}`;
  return <Navigate to={buildAuthPath("/sign-in", returnTo)} replace />;
}

function HomeRoute() {
  const { user, isLoaded } = useUser();
  if (isLoaded && user) return <Navigate to="/daashboard" replace />;
  return <Index />;
}

function PendingBetaTokenHandoff() {
  const { user, isLoaded } = useUser();
  const navigate = useNavigate();
  const attemptedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !user) return;

    const intent = readPendingBetaIntent();
    if (!intent || attemptedTokenRef.current === intent.token) return;
    attemptedTokenRef.current = intent.token;

    let cancelled = false;
    void (async () => {
      const { data, error } = await supabase.rpc("claim_beta_token", {
        _token: intent.token,
      });
      if (cancelled) return;

      if (error) {
        attemptedTokenRef.current = null;
        toast.error(
          "Your account was created, but we couldn't apply the beta token yet. You can try it again from the upgrade page.",
        );
        return;
      }

      clearPendingBetaIntent();
      if (data) {
        toast.success("Beta access activated. Welcome aboard!");
        navigate("/daashboard", { replace: true });
      } else {
        toast.error("That beta token is invalid or has already been claimed.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, navigate, user]);

  return null;
}

const queryClient = new QueryClient();

function RouteLoading() {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      Loading…
    </div>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter basename={basePath || "/"}>
      <ScrollToTop />
      <PendingBetaTokenHandoff />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/auth" element={<Auth />} />
          {/* Clerk sign-in / sign-up pages */}
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/daashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/daashboard/deal-rooms" element={<RequireAuth><DealRooms /></RequireAuth>} />
          <Route path="/daashboard/vehicles/new" element={<RequireAuth><NewVehicleProfile /></RequireAuth>} />
          <Route path="/daashboard/vehicles/:id" element={<RequireAuth><VehicleProfileDetail /></RequireAuth>} />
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
          <Route
            path="/daashboard/disclaimer-analyst"
            element={
              <RequireAuth>
                <PremiumFeatureGate
                  featureName="Dealer Disclaimer Analyst"
                  description="Analyze dealership fine print, hidden fees, and bait-and-switch tactics with lifetime or beta access."
                >
                  <DisclaimerAnalyst />
                </PremiumFeatureGate>
              </RequireAuth>
            }
          />
          <Route
            path="/daashboard/apr-vs-rebate"
            element={
              <RequireAuth>
                <PremiumFeatureGate
                  featureName="APR vs. Rebate Evaluator"
                  description="Compare promotional APR offers against cash rebates and save evaluations with lifetime or beta access."
                >
                  <AprVsRebateEvaluator />
                </PremiumFeatureGate>
              </RequireAuth>
            }
          />
          <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
          <Route path="/admin/analytics" element={<RequireAuth><AdminAnalytics /></RequireAuth>} />
          <Route path="/upgrade" element={<Upgrade />} />
          <Route path="/payment-success" element={<RequireAuth><PaymentSuccess /></RequireAuth>} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/legal-disclaimer" element={<LegalDisclaimer />} />
          <Route path="/quiz" element={<BrandQuiz />} />
          <Route path="/quick-start" element={<RequireAuth><QuickStart /></RequireAuth>} />
          <Route path="/help" element={<RequireAuth><Help /></RequireAuth>} />
          <Route path="/profile/*" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/ftc-dealer-warning-letters" element={<FTCWarningLetters />} />
          <Route path="/whats-a-good-deal" element={<WhatsAGoodDeal />} />
          <Route path="/why-average-auto-shopper" element={<WhyAASExists />} />
          <Route path="/faq" element={<FAQ />} />
          {/* Legacy /dashboard* redirects */}
          <Route path="/dashboard" element={<Navigate to="/daashboard" replace />} />
          <Route path="/dashboard/*" element={<Navigate to="/daashboard" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

function App() {
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <SiteColorsProvider>
            <AuthProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <AppRoutes />
              </TooltipProvider>
            </AuthProvider>
          </SiteColorsProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
