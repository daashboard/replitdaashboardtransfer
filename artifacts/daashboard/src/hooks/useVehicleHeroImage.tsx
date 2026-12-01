import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useVehicleProfiles } from "./useVehicleProfiles";
import coveredCarPlaceholder from "@/assets/covered-car-placeholder.png";

/**
 * Returns a hero image URL for a vehicle profile:
 * - User's uploaded vehicle image (signed URL) when available
 * - Falls back to bundled covered-car placeholder
 */
export const useVehicleHeroImage = (vehicleProfileId?: string) => {
  const { profiles } = useVehicleProfiles();
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  const profile = profiles.find((p) => p.id === vehicleProfileId);
  const imagePath = profile?.image_url ?? null;

  useEffect(() => {
    let cancelled = false;
    if (!imagePath) {
      setSignedUrl(null);
      return;
    }
    (async () => {
      const { data } = await supabase.storage
        .from("vehicle-images")
        .createSignedUrl(imagePath, 3600);
      if (!cancelled && data?.signedUrl) setSignedUrl(data.signedUrl);
    })();
    return () => {
      cancelled = true;
    };
  }, [imagePath]);

  return signedUrl ?? coveredCarPlaceholder;
};
