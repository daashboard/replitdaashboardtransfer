import { Link } from "react-router-dom";
import { Circle, Crown, Sparkles, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useSubscriptionStatus } from "@/hooks/useSubscriptionStatus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_CONFIG = {
  free: {
    label: "Free Plan",
    short: "Free",
    icon: Circle,
    chip: "bg-[hsl(var(--status-free)/0.12)] border-[hsl(var(--status-free)/0.25)] text-[hsl(var(--status-free))]",
  },
  paid: {
    label: "Premium",
    short: "Premium",
    icon: Crown,
    chip: "bg-[hsl(var(--status-paid)/0.12)] border-[hsl(var(--status-paid)/0.25)] text-[hsl(var(--status-paid))]",
  },
  beta: {
    label: "Beta Access",
    short: "Beta",
    icon: Sparkles,
    chip: "bg-[hsl(var(--status-beta)/0.12)] border-[hsl(var(--status-beta)/0.25)] text-[hsl(var(--status-beta))]",
  },
  admin: {
    label: "Admin",
    short: "Admin",
    icon: Shield,
    chip: "bg-[hsl(var(--status-admin)/0.12)] border-[hsl(var(--status-admin)/0.25)] text-[hsl(var(--status-admin))]",
  },
};

interface SubscriptionStatusProps {
  className?: string;
}

export function SubscriptionStatus({ className }: SubscriptionStatusProps) {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const { status, loading: statusLoading } = useSubscriptionStatus();

  const loading = authLoading || profileLoading || statusLoading || status === "loading";

  if (loading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
    );
  }

  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  const firstName =
    profile?.full_name?.trim().split(" ")[0] ||
    user?.email?.split("@")[0] ||
    config.label;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Badge
        variant="outline"
        title={config.label}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
          config.chip
        )}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline max-w-[120px] truncate">{firstName}</span>
        <span className="sm:hidden max-w-[80px] truncate">{firstName}</span>
      </Badge>

      {status === "free" && (
        <Button asChild size="sm" className="h-7 px-3 rounded-full text-xs font-semibold">
          <Link to="/upgrade">Upgrade</Link>
        </Button>
      )}
    </div>
  );
}

