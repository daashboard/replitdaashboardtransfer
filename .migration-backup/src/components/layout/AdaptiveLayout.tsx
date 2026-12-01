import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Menu } from "lucide-react";
import { DaashChat } from "@/components/dashboard/DaashChat";

interface AdaptiveLayoutProps {
  children: React.ReactNode;
}

export function AdaptiveLayout({ children }: AdaptiveLayoutProps) {
  const { user, loading } = useAuth();
  const { hasPurchased, loading: purchaseLoading } = useHasPurchased();

  // While loading, show a simple layout without sidebar
  if (loading || purchaseLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    );
  }

  // Logged-in user with access → show sidebar layout
  if (user && hasPurchased) {
    return (
      <SidebarProvider defaultOpen={true} className="overflow-x-clip">
        <div className="min-h-screen flex w-full min-w-0 overflow-x-clip">
          <div className="w-0 md:w-auto">
            <AppSidebar />
          </div>
          <SidebarInset className="flex-1 min-w-0 flex flex-col">
            <header className="h-14 border-b border-border flex items-center gap-4 px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-40">
              <SidebarTrigger>
                <Menu className="h-5 w-5" />
              </SidebarTrigger>
            </header>
            <main className="flex-1 overflow-x-clip">
              {children}
            </main>
          </SidebarInset>
        </div>
        <DaashChat />
      </SidebarProvider>
    );
  }

  // Guest or non-purchased user → standard Header/Footer
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
