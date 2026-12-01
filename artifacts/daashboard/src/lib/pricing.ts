// Fallback shown while the current Stripe price is loading.
export const LIFETIME_ACCESS_PRICE = 10;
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

export const calculateRoi = (savings: number, cost: number) => {
  const safeSavings = Number.isFinite(savings) ? Math.max(0, savings) : 0;
  const safeCost =
    Number.isFinite(cost) && cost > 0 ? cost : LIFETIME_ACCESS_PRICE;
  const netGain = safeSavings - safeCost;
  return {
    netGain,
    roiPercent: Math.round((netGain / safeCost) * 100),
    multiple: Math.round((safeSavings / safeCost) * 10) / 10,
  };
};

export const formatPercent = (value: number) =>
  `${new Intl.NumberFormat("en-US").format(value)}%`;

