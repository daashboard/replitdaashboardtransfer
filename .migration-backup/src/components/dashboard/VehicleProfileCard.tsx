import { Link } from "react-router-dom";
import { Car, ChevronRight } from "lucide-react";
import { VehicleProfile } from "@/hooks/useVehicleProfiles";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface VehicleProfileCardProps {
  profile: VehicleProfile;
}

const conditionBadge = (condition?: string | null) => {
  switch ((condition || "").toLowerCase()) {
    case "new":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    case "pre-owned":
    case "used":
      return "bg-amber-500/10 text-amber-600 border-amber-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 border-slate-500/20";
  }
};

export const VehicleProfileCard = ({ profile }: VehicleProfileCardProps) => {
  const [signedImageUrl, setSignedImageUrl] = useState<string | null>(null);

  // Generate signed URL for vehicle image
  useEffect(() => {
    const generateSignedUrl = async () => {
      if (profile.image_url) {
        const { data } = await supabase.storage
          .from('vehicle-images')
          .createSignedUrl(profile.image_url, 3600); // 1 hour expiry
        if (data?.signedUrl) {
          setSignedImageUrl(data.signedUrl);
        }
      }
    };
    generateSignedUrl();
  }, [profile.image_url]);

  const ymm = profile.make && profile.model
    ? `${profile.model_year || ""} ${profile.make} ${profile.model}`.trim()
    : "";
  const vehicleTitle = (profile.name && profile.name.trim()) || ymm || "Untitled Vehicle";

  return (
    <Link
      to={`/daashboard/vehicles/${profile.id}`}
      className="group relative block overflow-hidden rounded-2xl border border-white/60 bg-white/40 backdrop-blur-xl p-3 shadow-[0_8px_32px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/50 hover:shadow-[0_12px_40px_rgba(15,23,42,0.12)]"
    >
      <div className="relative flex items-center gap-4">
        {signedImageUrl ? (
          <img
            src={signedImageUrl}
            alt={vehicleTitle}
            className="h-14 w-20 sm:h-16 sm:w-24 object-cover rounded-xl flex-shrink-0 border border-white/50 shadow-sm"
          />
        ) : (
          <div className="h-14 w-20 sm:h-16 sm:w-24 bg-slate-100/60 border border-white/60 flex items-center justify-center rounded-xl flex-shrink-0">
            <Car className="h-5 w-5 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-sm sm:text-base tracking-tight text-foreground truncate">{vehicleTitle}</h3>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border",
                conditionBadge(profile.condition)
              )}
            >
              {profile.condition || "Not specified"}
            </span>
            <span className="text-[11px] sm:text-xs text-muted-foreground capitalize italic">
              {profile.acquisition_type || "Not specified"}
            </span>
          </div>
        </div>
        <div className="text-slate-300 pr-1 transition-colors group-hover:text-slate-900 flex-shrink-0">
          <ChevronRight className="h-5 w-5" />
        </div>
      </div>
    </Link>
  );
};
