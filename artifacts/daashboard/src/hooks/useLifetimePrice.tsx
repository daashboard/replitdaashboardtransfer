import { useCallback, useEffect, useState } from "react";
import { LIFETIME_ACCESS_PRICE, formatPrice } from "@/lib/pricing";

/** Fetches the current lifetime-access amount configured in Stripe. */
export function useLifetimePrice() {
  const [price, setPrice] = useState(LIFETIME_ACCESS_PRICE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const response = await fetch("/api/fn/lifetime-price", { cache: "no-store" });
      const data = (await response.json()) as { amount?: unknown; error?: string };
      const amount = Number(data.amount);
      if (!response.ok || !Number.isFinite(amount) || amount <= 0) {
        throw new Error(data.error ?? "Unable to load the current price.");
      }
      setPrice(amount);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the current price.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(false), 60_000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  return { price, priceLabel: formatPrice(price), loading, error, refresh };
}