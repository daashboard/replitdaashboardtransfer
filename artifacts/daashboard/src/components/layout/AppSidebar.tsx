import { Link, useLocation, useNavigate } from "react-router-dom";
import { Car, Plus, LogOut, ChevronRight, ClipboardList } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { useVehicleProfiles } from "@/hooks/useVehicleProfiles";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SECTION_META } from "@/lib/sectionMeta";

const navKeys = [
  "quickStart",
  "daashboard",
  "tools",
  "knowledge",
  "foundations",
  "glossary",
  "blog",
  "help",
] as const;

const mainNavItems = navKeys.map((k) => ({
  title: SECTION_META[k].label,
  url: SECTION_META[k].href!,
  icon: SECTION_META[k].icon,
}));

const adminItem = {
  title: SECTION_META.admin.label,
  url: SECTION_META.admin.href!,
  icon: SECTION_META.admin.icon,
};

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const { profiles } = useVehicleProfiles();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/daashboard") {
      return location.pathname === "/daashboard";
    }
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarSeparator />

      <SidebarContent className="scrollbar-thin">
        <ScrollArea className="flex-1">
          {/* Main Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3">
              Menu
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {mainNavItems.map((item) => {
                  return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.url)}
                      tooltip={item.title}
                    >
                      <Link
                        to={item.url}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          isActive(item.url)
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  );
                })}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive("/daashboard/deal-rooms")}
                    tooltip="Deal Room"
                  >
                    <Link
                      to="/daashboard/deal-rooms"
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        isActive("/daashboard/deal-rooms")
                          ? "bg-primary text-primary-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      }`}
                    >
                      <ClipboardList className="h-4 w-4" />
                      <span>Deal Room</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {isAdmin && (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive("/admin")}
                      tooltip="Admin"
                    >
                      <Link
                        to="/admin"
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          isActive("/admin")
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        }`}
                      >
                        <adminItem.icon className="h-4 w-4" />
                        <span>Admin</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator className="my-2" />

          {/* Vehicle Profiles */}
          <SidebarGroup>
            <div className="flex items-center justify-between px-3 mb-1">
              <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider p-0">
                My Vehicles
              </SidebarGroupLabel>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                asChild
              >
                <Link to="/daashboard/vehicles/new">
                  <Plus className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <SidebarGroupContent>
              <SidebarMenu>
                {profiles.slice(0, 5).map((profile) => {
                  const ymm = profile.make && profile.model
                    ? `${profile.model_year || ""} ${profile.make} ${profile.model}`.trim()
                    : "";
                  const vehicleTitle = (profile.name && profile.name.trim()) || ymm || "Untitled Vehicle";
                  return (
                  <SidebarMenuItem key={profile.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === `/daashboard/vehicles/${profile.id}`}
                      tooltip={vehicleTitle}
                    >
                      <Link
                        to={`/daashboard/vehicles/${profile.id}`}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          location.pathname === `/daashboard/vehicles/${profile.id}`
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        }`}
                      >
                        <Car className="h-4 w-4 shrink-0" />
                        <span className="truncate text-sm">{vehicleTitle}</span>
                        <ChevronRight className="h-3 w-3 ml-auto opacity-50" />
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  );
                })}
                {profiles.length === 0 && (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    No vehicles yet
                  </div>
                )}
                {profiles.length > 5 && (
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link
                        to="/daashboard"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      >
                        <span className="text-sm">View all ({profiles.length})</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-sidebar-border space-y-1">
        <div className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between px-3"} py-2`}>
          {!isCollapsed && <span className="text-sm text-muted-foreground">Theme</span>}
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          className={`w-full ${isCollapsed ? "justify-center px-0" : "justify-start gap-3"} text-muted-foreground hover:text-foreground`}
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </Button>
      </SidebarFooter>
      
      <SidebarRail />
    </Sidebar>
  );
}