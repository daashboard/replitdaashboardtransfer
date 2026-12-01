import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  LIFETIME_ACCESS_PRICE,
  LIFETIME_PRICE_SETTING_KEY,
  formatPrice,
} from "@/lib/pricing";

/**
 * Live lifetime-access price. Published by admins via Admin > Pricing Card,
 * stored in site_settings under `lifetime_price`.
 */
export function useLifetimePrice() {
  const [price, setPrice] = useState<number>(LIFETIME_ACCESS_PRICE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (supabase as any)
      .from("site_settings")
      .select("value")
      .eq("key", LIFETIME_PRICE_SETTING_KEY)
      .maybeSingle()
      .then(({ data }: any) => {
        if (!active) return;
        const raw = data?.value;
        const parsed =
          typeof raw === "number"
            ? raw
            : typeof raw === "string"
              ? parseFloat(raw)
              : typeof raw?.amount === "number"
                ? raw.amount
                : NaN;
        if (Number.isFinite(parsed) && parsed > 0) setPrice(parsed);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publish = async (newPrice: number) => {
    const { error } = await (supabase as any).from("site_settings").upsert({
      key: LIFETIME_PRICE_SETTING_KEY,
      value: newPrice,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    setPrice(newPrice);
  };

  return { price, priceLabel: formatPrice(price), loading, publish };
}
