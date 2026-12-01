---
name: Finance accounting convention
description: The shared definitions that keep OTD, trade, finance, and lease calculations consistent across Daashboard.
---

# Finance accounting convention

Use one reconciliation throughout the product: trade allowance reduces the taxable base where applicable; subtract a trade payoff once to get net trade equity; then subtract that net equity from pre-trade OTD to get cash due before down payment. Amount financed is cash due after trade minus down payment, never a second subtraction of the trade allowance.

Lease payment and cash-outlay results are pre-tax estimates unless explicitly extended with tax inputs. Due at signing includes the first payment, so only the remaining monthly payments are added to it.

**Why:** Earlier calculator surfaces reimplemented the same concepts differently, which made comparisons double-count trade credits and count the first lease payment twice.

**How to apply:** Use the shared finance primitives for every new vehicle-cost, trade-in, loan, or lease display. Label post-trade OTD as cash due after trade and pre-tax lease figures as estimates with exclusions.