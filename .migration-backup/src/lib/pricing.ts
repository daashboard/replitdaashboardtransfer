// Central upgrade price — used wherever the lifetime access offer is surfaced.
// This is the fallback default; the live price is stored in site_settings
// under the `lifetime_price` key and editable by admins.
export const LIFETIME_ACCESS_PRICE = 9.99;
export const LIFETIME_ACCESS_PRICE_DOLLARS = `$${LIFETIME_ACCESS_PRICE.toFixed(2)}`;

export const LIFETIME_PRICE_SETTING_KEY = "lifetime_price";

export const formatPrice = (value: number) =>
  `$${(Number.isFinite(value) ? value : 0).toFixed(2)}`;

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

/** ROI math used on the marketing pricing card. */
export const calculateRoi = (savings: number, cost: number) => {
  const safeCost = cost > 0 ? cost : LIFETIME_ACCESS_PRICE;
  const netGain = savings - safeCost;
  return {
    netGain,
    roiPercent: Math.round((netGain / safeCost) * 100),
    multiple: Math.round(savings / safeCost),
  };
};

export const formatPercent = (value: number) =>
  `${new Intl.NumberFormat("en-US").format(value)}%`;
