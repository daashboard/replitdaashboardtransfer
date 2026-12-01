import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { useSiteSetting } from "@/hooks/useSiteSettings";
import { ThemeToggle } from "@/components/ThemeToggle";
import logo from "@/assets/logo.png";

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const { value: showSignupCard } = useSiteSetting<boolean>("show_signup_card", true);
  const { value: showBetaSignupCard } = useSiteSetting<boolean>("show_beta_signup_card", false);
  const signupEnabled = showSignupCard || showBetaSignupCard;
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const navLinks = [
    
    { to: "/knowledge", label: "Knowledge" },
    { to: "/foundations", label: "Foundations" },
    { to: "/tools", label: "Tools" },
    { to: "/glossary", label: "Glossary" },
    { to: "/blog", label: "Blog" },
    { to: "/about", label: "About" },
    ...(user ? [{ to: "/help", label: "Help" }] : []),
  ];

  return (
    <header className="bg-background/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-2">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img src={logo} alt="daashboard" className="h-40 w-auto" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {isAdmin && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin" className="flex items-center gap-1.5">
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              </Button>
            )}
            {user ? (
              <>
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </>
            ) : (
              signupEnabled && (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/auth">Sign In</Link>
                  </Button>
                </>
              )
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/50 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block px-4 py-3 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 mt-3 border-t border-border/50 space-y-2 px-4">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Theme</span>
                <ThemeToggle />
              </div>
              {isAdmin && (
                <Button asChild variant="outline" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                  <Link to="/admin" className="flex items-center justify-center gap-2">
                    <Shield className="h-4 w-4" />
                    Admin
                  </Link>
                </Button>
              )}
              {user ? (
                <>
                  <Button variant="outline" className="w-full" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </>
              ) : (
                signupEnabled && (
                  <>
                    <Button asChild variant="outline" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                      <Link to="/auth">Sign In</Link>
                    </Button>
                  </>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
