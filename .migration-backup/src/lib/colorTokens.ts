// Centralized color tokens — editable from Admin → Color Style Guide.
// Each token is exposed as a CSS variable on :root, in two forms:
//   --<key>      : "H S% L%"  (for hsl(var(--key)) — Tailwind compatible)
//   --<key>-rgb  : "R G B"     (for rgb(var(--key-rgb) / <alpha>))

export type ColorTokenGroup = "Brand" | "Vehicle Tabs" | "OTD Categories" | "Deal Sections";

export interface ColorTokenDef {
  key: string;           // CSS var name (without --)
  label: string;         // Human label
  description: string;   // What it controls
  group: ColorTokenGroup;
  defaultHex: string;
}

export const COLOR_TOKENS: ColorTokenDef[] = [
  // Brand
  { key: "brand-primary",  label: "Brand Primary",  group: "Brand",
    description: "Main brand color used on primary buttons, links, and key accents.",
    defaultHex: "#2563EB" },
  { key: "brand-accent",   label: "Brand Accent",   group: "Brand",
    description: "Soft accent used in highlights, badges, and subtle backgrounds.",
    defaultHex: "#DBEAFE" },

  // Vehicle Profile tabs
  { key: "tab-myinfo",     label: "My Info Tab",       group: "Vehicle Tabs",
    description: "Neutral identity — your personal financial details.",
    defaultHex: "#64748B" },
  { key: "tab-vehicle",    label: "Vehicle Tab",       group: "Vehicle Tabs",
    description: "The asset itself — vehicle specs and listing data.",
    defaultHex: "#10B981" },
  { key: "tab-dealership", label: "Dealership Tab",    group: "Vehicle Tabs",
    description: "The counterparty — dealer reputation and contact.",
    defaultHex: "#6366F1" },
  { key: "tab-pricing",    label: "OTD Price Tab",     group: "Vehicle Tabs",
    description: "Out-the-door price calculator.",
    defaultHex: "#2563EB" },
  { key: "tab-deal",       label: "Deal Tab",          group: "Vehicle Tabs",
    description: "Financing outcome — payment, term, rate.",
    defaultHex: "#7C3AED" },

  // OTD categories — grouped by what the money does.
  // Greens = money in your pocket. Ambers/oranges = dealer (negotiable).
  // Blues = government fees (unavoidable). Violet = the final number.
  { key: "cat-selling",  label: "Selling Price",     group: "OTD Categories",
    description: "Base negotiated price of the vehicle.",
    defaultHex: "#059669" },
  { key: "cat-discount", label: "Dealer Discounts",  group: "OTD Categories",
    description: "Money the dealer takes off the price.",
    defaultHex: "#22C55E" },
  { key: "cat-rebate",   label: "Rebates",           group: "OTD Categories",
    description: "Manufacturer cash back and incentives.",
    defaultHex: "#84CC16" },
  { key: "cat-trade",    label: "Trade Allowance",   group: "OTD Categories",
    description: "Credit you get for your trade-in.",
    defaultHex: "#14B8A6" },
  { key: "cat-doc",      label: "Doc Fee",           group: "OTD Categories",
    description: "Dealer documentation fee — often negotiable.",
    defaultHex: "#F59E0B" },
  { key: "cat-addon",    label: "Dealer Add-ons",    group: "OTD Categories",
    description: "Dealer upsells — paint protection, warranties, etc.",
    defaultHex: "#F97316" },
  { key: "cat-tax",      label: "State Sales Tax",   group: "OTD Categories",
    description: "Government sales tax — unavoidable.",
    defaultHex: "#2563EB" },
  { key: "cat-title",    label: "Title Fee",         group: "OTD Categories",
    description: "DMV title transfer fee.",
    defaultHex: "#6366F1" },
  { key: "cat-reg",      label: "Registration Fee", group: "OTD Categories",
    description: "DMV license plate registration fee.",
    defaultHex: "#0EA5E9" },
  { key: "cat-other",    label: "Other Fees",        group: "OTD Categories",
    description: "Misc non-taxable fees — inspection, e-filing, etc.",
    defaultHex: "#06B6D4" },
  { key: "cat-total",    label: "Price Breakdown",   group: "OTD Categories",
    description: "The final out-the-door total.",
    defaultHex: "#7C3AED" },

  // Deal tab sections — same logic as OTD: neutrals for config,
  // green for money-in-pocket, blue for pricing flow, violet for totals,
  // indigo for analytical comparisons.
  { key: "deal-scenario",   label: "Deal · Scenario Setup",  group: "Deal Sections",
    description: "Scenario selectors at top of the Deal builder (OTD link, vehicle type).",
    defaultHex: "#64748B" },
  { key: "deal-tradein",    label: "Deal · Trade-In",        group: "Deal Sections",
    description: "Trade-in credit pulled from My Info.",
    defaultHex: "#14B8A6" },
  { key: "deal-acquisition",label: "Deal · Acquisition Type",group: "Deal Sections",
    description: "Cash / Finance / Lease selector and inputs.",
    defaultHex: "#2563EB" },
  { key: "deal-summary",    label: "Deal · Calculated Summary", group: "Deal Sections",
    description: "Top-line OTD, monthly payment, and total cost summary.",
    defaultHex: "#7C3AED" },
  { key: "deal-breakdown",  label: "Deal · Deal Breakdown",  group: "Deal Sections",
    description: "Itemized breakdown of the deal math.",
    defaultHex: "#8B5CF6" },
  { key: "deal-comparison", label: "Deal · Term Comparison", group: "Deal Sections",
    description: "Shorter-vs-longer loan term comparison.",
    defaultHex: "#6366F1" },
];

export const DEFAULT_PALETTE: Record<string, string> = COLOR_TOKENS.reduce(
  (acc, t) => { acc[t.key] = t.defaultHex; return acc; },
  {} as Record<string, string>
);

// ---------- conversions ----------

export function normalizeHex(input: string): string | null {
  if (!input) return null;
  let v = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(v)) {
    v = v.split("").map((c) => c + c).join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(v)) return null;
  return "#" + v.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = normalizeHex(hex);
  if (!h) return null;
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const to2 = (n: number) => clamp(n).toString(16).padStart(2, "0");
  return ("#" + to2(r) + to2(g) + to2(b)).toUpperCase();
}

export function parseRgbString(s: string): { r: number; g: number; b: number } | null {
  if (!s) return null;
  const nums = s.match(/\d+/g);
  if (!nums || nums.length < 3) return null;
  const [r, g, b] = nums.slice(0, 3).map((n) => parseInt(n, 10));
  if ([r, g, b].some((n) => isNaN(n) || n < 0 || n > 255)) return null;
  return { r, g, b };
}

export function hexToHslTriplet(hex: string): string | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function applyPaletteToRoot(palette: Record<string, string>) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const token of COLOR_TOKENS) {
    const hex = normalizeHex(palette[token.key] || token.defaultHex) || token.defaultHex;
    const hsl = hexToHslTriplet(hex);
    const rgb = hexToRgb(hex);
    if (hsl) root.style.setProperty(`--${token.key}`, hsl);
    if (rgb) root.style.setProperty(`--${token.key}-rgb`, `${rgb.r} ${rgb.g} ${rgb.b}`);
  }
}
