## Goal

Centralized, admin-editable color style guide that maps semantic "category" tokens to colors used consistently across the app — with each Out-the-Door (OTD) component category getting a unique color for its left-edge highlight and icon.

## Color logic

Colors are grouped by **what the money does**, so users instantly recognize the role of every line item.

**Vehicle Profile tabs / sections**
- My Info → slate (neutral identity)
- Vehicle → emerald (the asset)
- Dealership → indigo (the counterparty)
- OTD Price → blue (calculator)
- Deal → violet (financing outcome)

**OTD categories — grouped by role**

| Category            | Role                          | Color        |
| ------------------- | ----------------------------- | ------------ |
| Selling Price       | Base price (negotiable)       | emerald-600  |
| Dealer Discounts    | Savings (you keep money)      | green-500    |
| Rebates             | Savings (manufacturer)        | lime-500     |
| Trade Allowance     | Credit (your equity)          | teal-500     |
| Doc Fee             | Dealer fee (negotiable)       | amber-500    |
| Dealer Add-ons      | Dealer upsell (often skip)    | orange-500   |
| State Sales Tax     | Gov tax (unavoidable)         | blue-600     |
| Title Fee           | Gov fee                       | indigo-500   |
| Registration Fee    | Gov fee                       | sky-500      |
| Other Fees          | Misc fees                     | cyan-500     |
| Price Breakdown     | Final total                   | violet-600   |

Cool blues = government (locked). Warm ambers/oranges = dealer (negotiable). Greens = money in your pocket. Violet = the final number.

## What gets built

1. **`color_palette` row in `site_settings`** — JSON object of `{ tokenName: "#hex" }` for all category tokens plus core brand tokens (primary, accent).
2. **`SiteColorsProvider`** — reads `color_palette` on app boot, writes each token to `:root` as both `--cat-xxx` (HSL for Tailwind) and `--cat-xxx-rgb` (for rgba()). Falls back to the defaults above when unset.
3. **Tailwind extension** — register each category token (`cat-selling`, `cat-discount`, `cat-rebate`, `cat-trade`, `cat-doc`, `cat-addon`, `cat-tax`, `cat-title`, `cat-reg`, `cat-other`, `cat-total`, plus `tab-myinfo`, `tab-vehicle`, `tab-dealership`, `tab-pricing`, `tab-deal`) so utilities like `border-l-cat-tax`, `text-cat-discount`, `bg-cat-rebate/10` work.
4. **Admin → "Color Style Guide" tab** — grouped list (Brand, Vehicle Tabs, OTD Categories). Each row: swatch · label · description · hex input · synced RGB input. "Reset to default" per token and globally. Live preview card. Save persists to `site_settings`.
5. **Apply tokens** in:
   - `OTDCalculator.tsx` — replace hard-coded `border-l-emerald-500 / blue-400 / amber-500 / slate-400` etc. on each section card and matching icon/label colors with the category tokens.
   - `VehicleProfileDetail.tsx` — add a subtle tab-color accent (active tab underline + section heading icon) per tab.

## Technical notes

- Colors stored as hex strings; converted to HSL at runtime for CSS vars (so existing `hsl(var(--token))` pattern keeps working) and to `R G B` triplets for opacity utilities.
- No DB migration — `site_settings` already exists with a JSONB `value` column and admin RLS.
- Admin page already gates on `useAdmin`; new tab plugs into the existing `Tabs` shell.
- Edits are immediate for the admin (provider re-applies on save) and apply globally on next page load for all users.
- No business logic changes; visual layer only.
