import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSiteSetting<T = any>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from("site_settings" as any)
      .select("value")
      .eq("key", key)
      .maybeSingle()
      .then(({ data }: any) => {
        if (!active) return;
        if (data && data.value !== undefined && data.value !== null) {
          setValue(data.value as T);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [key]);

  const update = async (newValue: T) => {
    setValue(newValue);
    await (supabase as any)
      .from("site_settings")
      .upsert({ key, value: newValue, updated_at: new Date().toISOString() });
  };

  return { value, loading, update };
}
