import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_PALETTE, applyPaletteToRoot, normalizeHex } from "@/lib/colorTokens";

interface SiteColorsContextValue {
  palette: Record<string, string>;
  loading: boolean;
  setColor: (key: string, hex: string) => void;
  save: () => Promise<{ error: Error | null }>;
  resetAll: () => void;
  resetOne: (key: string) => void;
}

const SiteColorsContext = createContext<SiteColorsContextValue | null>(null);

const SETTING_KEY = "color_palette";

export function SiteColorsProvider({ children }: { children: ReactNode }) {
  const [palette, setPalette] = useState<Record<string, string>>(DEFAULT_PALETTE);
  const [loading, setLoading] = useState(true);

  // Apply defaults immediately so styles are present before DB roundtrip.
  useEffect(() => {
    applyPaletteToRoot(DEFAULT_PALETTE);
  }, []);

  useEffect(() => {
    let active = true;
    (supabase as any)
      .from("site_settings")
      .select("value")
      .eq("key", SETTING_KEY)
      .maybeSingle()
      .then(({ data }: any) => {
        if (!active) return;
        const stored = (data?.value || {}) as Record<string, string>;
        const merged = { ...DEFAULT_PALETTE, ...stored };
        setPalette(merged);
        applyPaletteToRoot(merged);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const setColor = useCallback((key: string, hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    setPalette((prev) => {
      const next = { ...prev, [key]: normalized };
      applyPaletteToRoot(next);
      return next;
    });
  }, []);

  const resetOne = useCallback((key: string) => {
    setPalette((prev) => {
      const next = { ...prev, [key]: DEFAULT_PALETTE[key] };
      applyPaletteToRoot(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setPalette({ ...DEFAULT_PALETTE });
    applyPaletteToRoot(DEFAULT_PALETTE);
  }, []);

  const save = useCallback(async () => {
    const { error } = await (supabase as any)
      .from("site_settings")
      .upsert({ key: SETTING_KEY, value: palette, updated_at: new Date().toISOString() });
    return { error: error as Error | null };
  }, [palette]);

  return (
    <SiteColorsContext.Provider value={{ palette, loading, setColor, save, resetAll, resetOne }}>
      {children}
    </SiteColorsContext.Provider>
  );
}

export function useSiteColors() {
  const ctx = useContext(SiteColorsContext);
  if (!ctx) throw new Error("useSiteColors must be used within SiteColorsProvider");
  return ctx;
}
