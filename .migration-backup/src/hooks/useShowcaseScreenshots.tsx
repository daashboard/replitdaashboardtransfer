import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ShowcaseScreenshot {
  id: string;
  title: string;
  caption: string | null;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export const useShowcaseScreenshots = (opts?: { includeInactive?: boolean }) => {
  const includeInactive = opts?.includeInactive ?? false;
  const [screenshots, setScreenshots] = useState<ShowcaseScreenshot[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScreenshots = useCallback(async () => {
    let query = supabase
      .from("showcase_screenshots")
      .select("id,title,caption,image_url,sort_order,is_active")
      .order("sort_order", { ascending: true });

    if (!includeInactive) query = query.eq("is_active", true);

    const { data } = await query;
    setScreenshots((data as ShowcaseScreenshot[]) ?? []);
    setLoading(false);
  }, [includeInactive]);

  useEffect(() => {
    fetchScreenshots();
  }, [fetchScreenshots]);

  return { screenshots, loading, refetch: fetchScreenshots };
};
