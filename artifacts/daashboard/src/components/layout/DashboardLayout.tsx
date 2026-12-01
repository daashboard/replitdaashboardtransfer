import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import daashboardLogo from "@/assets/Daashboard_FullLogo_Cropped.png";
import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Menu } from "lucide-react";
import { Footer } from "./Footer";
import { DaashChat } from "@/components/dashboard/DaashChat";
import { SubscriptionStatus } from "@/components/dashboard/SubscriptionStatus";



interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, loading } = useAuth();
  const { loading: purchaseLoading } = useHasPurchased();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/sign-in", { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading || purchaseLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }


  return (
    <SidebarProvider defaultOpen={true} className="overflow-x-clip">
      <div className="min-h-screen flex w-full min-w-0 overflow-x-clip">
        <div className="w-0 md:w-auto">
          <AppSidebar />
        </div>
          <SidebarInset className="flex-1 min-w-0 flex flex-col">
            <header className="h-14 border-b border-border flex items-center justify-between gap-4 px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-40">
              <div className="flex items-center gap-3">
                <SidebarTrigger>
                  <Menu className="h-5 w-5" />
                </SidebarTrigger>
                <img
                  src={daashboardLogo}
                  alt="daashboard"
                  className="h-6 w-auto max-w-[140px] sm:max-w-[160px] object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <SubscriptionStatus />
              </div>
            </header>
          
          <main className="flex-1 overflow-x-clip">

            {children}
          </main>
          <Footer />
        </SidebarInset>
      </div>
      <DaashChat />
    </SidebarProvider>
  );
}