import { Link, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";
import { useSiteSetting } from "@/hooks/useSiteSettings";
import { useAuth } from "@/hooks/useAuth";
export const Footer = () => {
  const { value: showSignupCard } = useSiteSetting<boolean>("show_signup_card", true);
  const { value: showBetaSignupCard } = useSiteSetting<boolean>("show_beta_signup_card", false);
  const signupEnabled = showSignupCard || showBetaSignupCard;
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return <footer className="bg-card/50 border-t border-border/50">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 md:col-span-1">
            <Link to="/" className="mb-4 inline-block">
              <img src={logo} alt="Average Auto Shopper" className="h-40 w-auto opacity-80 hover:opacity-100 transition-opacity" />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your trusted companion for smarter auto shopping decisions.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h4 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wide">Tools</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/tools/affordability" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Affordability Calculator
                </Link>
              </li>
              <li>
                <Link to="/tools/interest-rate" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Interest Rate Comparison
                </Link>
              </li>
              <li>
                <Link to="/calculators/out-the-door-price" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Out-the-Door Price Calculator
                </Link>
              </li>
              <li>
                <Link to="/quiz" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Brand Personality Quiz
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wide">Resources</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/knowledge" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Knowledge Base
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/foundations" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Foundations
                </Link>
              </li>
              <li>
                <Link to="/glossary" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Glossary
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </Link>
              </li>
              {user && (
                <li>
                  <Link to="/help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Help Center
                  </Link>
                </li>
              )}
              <li>
                <Link to="/whats-a-good-deal" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  What's a Good Deal?
                </Link>
              </li>
              <li>
                <Link to="/ftc-dealer-warning-letters" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  FTC Dealer Warnings
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/why-average-auto-shopper" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Why We Exist
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wide">Account</h4>
            <ul className="space-y-3">
              {signupEnabled && (
                <>
                  <li>
                    {user ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        Sign Out
                      </button>
                    ) : (
                      <Link to="/sign-in" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                        Sign In
                      </Link>
                    )}
                  </li>
                  {!user && (
                    <li>
                      <Link to="/sign-up" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                        Create Account
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link to="/daashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      daashboard
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground/70 max-w-4xl mx-auto leading-relaxed">
            Disclaimer: Daashboard/daash.ai is an informational tool and does not provide legal advice. The outputs generated by our AI are for educational and exploratory purposes only. AI models can misinterpret nuance or contain errors. Always consult with a qualified, licensed legal expert or attorney for any specific legal questions or guidance. Your use of this platform is entirely at your own risk.
          </p>
        </div>

        <div className="mt-8 pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Average Auto Shopper. All rights reserved.
            </p>
            <Link to="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link to="/legal-disclaimer" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Legal Disclaimer
            </Link>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            
            <span className="text-primary">
          </span>
          </div>
        </div>
      </div>
    </footer>;
};