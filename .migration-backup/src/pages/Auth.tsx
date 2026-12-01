import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { SignupShowcase } from "@/components/marketing/SignupShowcase";

import logo from "@/assets/logo.png";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const emailSchema = z.string().email("Please enter a valid email address");
const passwordSchema = z.string().min(6, "Password must be at least 6 characters");

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(searchParams.get("mode") === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [betaToken, setBetaToken] = useState("");
  const [showBetaField, setShowBetaField] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  const redirectTo = searchParams.get("redirect") || "/daashboard";

  useEffect(() => {
    if (user) {
      navigate(redirectTo);
    }
  }, [user, navigate, redirectTo]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      newErrors.email = emailResult.error.errors[0].message;
    }
    
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      newErrors.password = passwordResult.error.errors[0].message;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password, fullName);
        if (error) {
          if (error.message.includes("already registered")) {
            toast.error("This email is already registered. Please sign in instead.");
          } else {
            toast.error(error.message);
          }
        } else {
          // If beta token provided, try to claim it
          if (betaToken.trim()) {
            // Wait briefly for auth state to settle, then claim
            const { data: { user: newUser } } = await supabase.auth.getUser();
            if (newUser) {
              const { data: claimed } = await supabase.rpc("claim_beta_token", {
                _token: betaToken.trim().toUpperCase(),
                _user_id: newUser.id,
                _email: email,
              });
              if (claimed) {
                toast.success("Account created with beta access! Welcome aboard.");
                navigate("/daashboard");
                return;
              } else {
                toast.error("Beta token is invalid or already claimed. You can still purchase access.");
              }
            }
          }
          toast.success("Account created! Redirecting to checkout...");
          navigate(redirectTo);
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes("Invalid login")) {
            toast.error("Invalid email or password. Please try again.");
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success("Welcome back!");
          navigate(redirectTo);
        }
      }
    } catch (err) {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b border-border p-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>

      <div className="flex-1 flex items-start justify-center p-4 py-10 halftone-dots-lg">
        <div className={`w-full grid gap-12 items-start ${isSignUp ? "max-w-5xl lg:grid-cols-2" : "max-w-md"}`}>
          <div className="border border-border bg-card rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto">

            {/* Logo */}
            <div className="flex items-center justify-center mb-8">
              <img src={logo} alt="Average Auto Shopper" className="h-48 w-auto" />
            </div>

            <h1 className="text-2xl font-bold text-center mb-2">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-muted-foreground text-center mb-8">
              {isSignUp ? "Sign up to get started" : "Sign in to continue your journey"}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="rounded-lg"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className={`rounded-lg ${errors.email ? "border-destructive" : ""}`}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  className={`rounded-lg ${errors.password ? "border-destructive" : ""}`}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  {!showBetaField ? (
                    <button
                      type="button"
                      onClick={() => setShowBetaField(true)}
                      className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      Have a beta tester token?
                    </button>
                  ) : (
                    <>
                      <Label htmlFor="betaToken">Beta Tester Token</Label>
                      <Input
                        id="betaToken"
                        type="text"
                        placeholder="BETA-XXXX-XXXX-XXXX-XXXX"
                        value={betaToken}
                        onChange={(e) => setBetaToken(e.target.value)}
                        className="rounded-lg font-mono text-sm"
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter your token for free access. No payment required.
                      </p>
                    </>
                  )}
                </div>
              )}

              <Button type="submit" className="w-full rounded-lg" disabled={isLoading}>
                {isLoading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
              </Button>
            </form>

            <p className="text-sm text-center text-muted-foreground mt-4">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-primary hover:underline font-medium"
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </p>
          </div>

          {isSignUp && (
            <div className="w-full lg:pt-6">
              <SignupShowcase />
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Auth;
