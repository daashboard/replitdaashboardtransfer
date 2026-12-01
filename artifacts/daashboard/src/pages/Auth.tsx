import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/layout/Footer";
import { SignupShowcase } from "@/components/marketing/SignupShowcase";
import {
  buildAuthPath,
  getSafeRedirect,
  savePendingBetaIntent,
} from "@/lib/authNavigation";
import logo from "@/assets/logo.png";

/**
 * Legacy Daashboard auth entry point.
 * Clerk owns all credential, CAPTCHA, verification, and recovery screens.
 * This page only preserves the beta-token handoff from existing marketing links.
 */
const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isSignUp = searchParams.get("mode") === "signup";
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const [betaToken, setBetaToken] = useState("");
  const [storageError, setStorageError] = useState("");

  if (!isSignUp) {
    return <Navigate to={buildAuthPath("/sign-in", redirectTo)} replace />;
  }

  const continueToSignUp = () => {
    if (!savePendingBetaIntent(betaToken, redirectTo)) {
      setStorageError(
        "Your browser blocked the secure beta-token handoff. Enable session storage and try again.",
      );
      return;
    }
    navigate(buildAuthPath("/sign-up", redirectTo));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="border-b border-border p-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>

      <main className="flex-1 flex items-start justify-center p-4 py-10 halftone-dots-lg">
        <div className="w-full max-w-5xl grid gap-12 items-start lg:grid-cols-2">
          <section className="border border-border bg-card rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto">
            <div className="flex items-center justify-center mb-8">
              <img src={logo} alt="Daashboard" className="h-48 w-auto" />
            </div>
            <h1 className="text-2xl font-bold text-center mb-2">Create your account</h1>
            <p className="text-muted-foreground text-center mb-8">
              Continue to Daashboard&apos;s secure sign-up.
            </p>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="betaToken" className="flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5 text-primary" />
                  Beta Tester Token <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="betaToken"
                  type="text"
                  placeholder="BETA-XXXX-XXXX-XXXX-XXXX"
                  value={betaToken}
                  onChange={(event) => {
                    setBetaToken(event.target.value);
                    setStorageError("");
                  }}
                  className="rounded-lg font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  We&apos;ll apply a valid token after your account is verified.
                </p>
              </div>

              {storageError && (
                <p className="text-sm text-destructive" role="alert">
                  {storageError}
                </p>
              )}

              <Button type="button" className="w-full rounded-lg" onClick={continueToSignUp}>
                Continue to Sign Up
              </Button>
            </div>

            <p className="text-sm text-center text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link to={buildAuthPath("/sign-in", redirectTo)} className="text-primary hover:underline font-medium">
                Sign In
              </Link>
            </p>
          </section>

          <div className="w-full lg:pt-6">
            <SignupShowcase />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Auth;