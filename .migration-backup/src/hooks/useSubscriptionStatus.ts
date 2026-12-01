import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";

export type SubscriptionStatus = "admin" | "paid" | "beta" | "free";

export function useSubscriptionStatus() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const [status, setStatus] = useState<SubscriptionStatus | "loading">("loading");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || adminLoading) return;

    if (!user) {
      setStatus("free");
      setLoading(false);
      return;
    }

    if (isAdmin) {
      setStatus("admin");
      setLoading(false);
      return;
    }

    const check = async () => {
      const [purchaseResult, betaResult] = await Promise.all([
        supabase
          .from("purchases")
          .select("id")
          .eq("user_id", user.id)
          .eq("status", "completed")
          .maybeSingle(),
        supabase.rpc("has_beta_access", { _user_id: user.id }),
      ]);

      if (purchaseResult.data) {
        setStatus("paid");
      } else if (betaResult.data) {
        setStatus("beta");
      } else {
        setStatus("free");
      }
      setLoading(false);
    };

    check();
  }, [user, authLoading, isAdmin, adminLoading]);

  return { status, loading };
}
