import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";

export function useHasPurchased() {
  const { user } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const [hasPurchased, setHasPurchased] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (adminLoading) return;

    if (!user) {
      setHasPurchased(false);
      setLoading(false);
      return;
    }

    if (isAdmin) {
      setHasPurchased(true);
      setLoading(false);
      return;
    }

    const check = async () => {
      // Check for completed purchase
      const { data: purchaseData } = await supabase
        .from("purchases")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "completed")
        .maybeSingle();

      if (purchaseData) {
        setHasPurchased(true);
        setLoading(false);
        return;
      }

      // Check for active beta access
      const { data: betaData } = await supabase
        .rpc("has_beta_access", { _user_id: user.id });

      setHasPurchased(!!betaData);
      setLoading(false);
    };

    check();
  }, [user, isAdmin, adminLoading]);

  return { hasPurchased, loading };
}
