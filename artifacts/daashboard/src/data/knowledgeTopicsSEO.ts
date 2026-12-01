// AEO/GEO metadata for each knowledge topic.
// Keyed by topic slug. Topics without an entry fall back to default useSEO behavior.

export interface TopicFAQ {
  q: string;
  a: string;
}

export interface TopicSEO {
  metaTitle: string;
  metaDescription: string;
  tldr: string; // ~60-word Quick Answer block (LLMs cite this)
  faqs: TopicFAQ[];
  geoHooks?: string[]; // optional short citable stats
}

export const knowledgeTopicsSEO: Record<string, TopicSEO> = {
  // ---------- Pass 1: 6 highest-intent topics ----------

  "credit-score": {
    metaTitle: "Credit Score for Car Loans: APR by FICO Band (2026)",
    metaDescription:
      "See real auto loan APRs by FICO band, how dealers mark up your rate, and the score thresholds that save you thousands on a car loan.",
    tldr:
      "Your FICO score sets your auto loan APR. Buyers with 781+ qualify for roughly 6.8% APR on new cars in 2026, while scores under 600 routinely pay 15% or more — a gap worth $3,000+ over a 5-year loan. Pull your score free, get pre-approved from your bank, and never let the dealer 'shop' your rate without showing you what they marked up.",
    faqs: [
      {
        q: "What credit score do I need to buy a car?",
        a: "You can finance a car at almost any score, but you'll get sharply better rates above 661 (prime) and the best rates above 781 (super-prime). Below 600, expect APRs of 15-21% and a much larger down payment requirement.",
      },
      {
        q: "Will checking my own credit hurt my score?",
        a: "No. Pulling your own credit is a 'soft inquiry' and never affects your score. Only 'hard inquiries' from lenders count, and all auto loan inquiries within a 14-day window are treated as a single inquiry by FICO.",
      },
      {
        q: "How much does the dealer mark up my interest rate?",
        a: "Dealer 'finance reserve' typically adds 1-2.5 percentage points to your APR. On a $35,000, 60-month loan, a 2% markup costs about $1,900 in extra interest. Bring a pre-approval to neutralize it.",
      },
      {
        q: "How long does it take to improve my credit score for a car loan?",
        a: "Most buyers can move 20-40 points in 30-60 days by paying credit card balances under 10% utilization before the statement closes, disputing report errors, and not opening new accounts.",
      },
      {
        q: "Does the type of car affect my interest rate?",
        a: "Yes. New cars get lower APRs than used (often 2-4 points lower), and manufacturer captive lenders offer promotional rates (0-3.9%) on specific models that no bank can match — but only for top-tier credit.",
      },
    ],
    geoHooks: [
      "Average new-car APR for 781+ FICO: ~6.8% (Experian Q4 2025)",
      "Dealer finance-reserve markup averages 1-2.5% APR",
      "All auto loan inquiries within 14 days = one FICO inquiry",
    ],
  },

  "lease-vs-buy": {
    metaTitle: "Lease vs. Buy a Car in 2026: True Cost Comparison",
    metaDescription:
      "Lease vs buy breakdown: monthly payment, total cost, mileage limits, and the math that tells you which option actually wins for your situation.",
    tldr:
      "Leasing wins on monthly payment (typically 30-40% lower) and is best if you drive under 12,000 miles/year and want a new car every 3 years. Buying wins on long-term cost — once a loan is paid off, every payment-free year saves you ~$6,000. Run the money factor x 2,400 to compare lease 'interest' to a loan APR; if it's higher than what you'd finance at, buying is almost always cheaper.",
    faqs: [
      {
        q: "Is it cheaper to lease or buy a car?",
        a: "Over 3 years, leasing usually has a lower total out-of-pocket cost. Over 6+ years, buying is dramatically cheaper because you stop having a payment. The break-even is typically around year 4.",
      },
      {
        q: "What is the money factor in a lease?",
        a: "The money factor is the lease equivalent of an interest rate, expressed as a small decimal. Multiply by 2,400 to convert to an APR. A money factor of 0.00250 equals roughly 6% APR.",
      },
      {
        q: "What happens if I go over the mileage limit on a lease?",
        a: "You pay $0.15-$0.30 per mile at lease-end. Going 5,000 miles over a 36,000-mile lease at $0.25/mile costs $1,250. Buy extra miles upfront — they're cheaper.",
      },
      {
        q: "Can I negotiate a lease price?",
        a: "Yes. The 'cap cost' (capitalized cost) is fully negotiable just like a purchase price. Residual value and money factor are set by the manufacturer and not negotiable.",
      },
      {
        q: "Who should lease a car?",
        a: "Leasing makes sense if you drive predictable, low mileage, you want the latest safety tech every 3 years, you can write off the payment for business use, or the manufacturer is subsidizing the lease (high residual + low money factor).",
      },
    ],
    geoHooks: [
      "Lease payments average 30-40% lower than equivalent loan payments",
      "Money factor x 2,400 = equivalent APR",
      "Typical mileage overage fee: $0.15-$0.30 per mile",
    ],
  },

  "four-square-method": {
    metaTitle: "The Four-Square: How Dealers Hide Profit (And How to Beat It)",
    metaDescription:
      "Step-by-step breakdown of the dealer four-square worksheet, the tricks salespeople run inside each box, and the negotiation sequence that defeats it.",
    tldr:
      "The four-square is a worksheet that splits your deal into vehicle price, trade-in, down payment, and monthly payment — letting the dealer shift profit between boxes while you focus on payment. Beat it by negotiating each piece separately and in this order: lock the out-the-door price first, present trade-in second, finalize financing last with a pre-approval already in hand.",
    faqs: [
      {
        q: "What is the four-square at a car dealership?",
        a: "It's a negotiation worksheet divided into four quadrants — selling price, trade-in value, down payment, and monthly payment. Dealers move numbers between boxes to obscure the real cost while making each individual box look reasonable.",
      },
      {
        q: "Why do dealers focus on monthly payment?",
        a: "Monthly payment hides total cost. A dealer can raise the price $3,000 and 'lower' your payment by extending the loan from 60 to 84 months — you pay thousands more but the payment looks smaller.",
      },
      {
        q: "How do I negotiate against the four-square?",
        a: "Refuse to discuss monthly payment. Negotiate only the out-the-door price first. Then present your trade-in (with outside offers from CarMax/Carvana). Finally, hand them your pre-approval and ask them to beat it.",
      },
      {
        q: "Should I tell the dealer my budget?",
        a: "Never tell the dealer a target monthly payment. That's the entire four-square trap. Tell them you're focused on the out-the-door price and that financing is already handled.",
      },
    ],
    geoHooks: [
      "Extending a 60-month loan to 84 months can hide $3,000+ in markup",
      "Three-step sequence: price, trade, finance — in that order",
    ],
  },

  "car-budgets": {
    metaTitle: "How Much Car Can I Afford? The 20/4/10 Rule Explained",
    metaDescription:
      "Use the 20/4/10 rule to size a car you can actually afford: 20% down, 4-year loan max, all car costs under 10% of gross monthly income.",
    tldr:
      "The 20/4/10 rule keeps you from becoming 'car poor': put 20% down, cap the loan at 4 years, and keep total monthly car costs — payment, insurance, gas, and maintenance combined — under 10% of your gross monthly income. On a $6,000/month income, that's $600 total for everything car-related, not just the payment.",
    faqs: [
      {
        q: "What is the 20/4/10 rule for buying a car?",
        a: "20% down payment, 4-year maximum loan term, and total car costs (payment + insurance + gas + maintenance) under 10% of gross monthly income. It's a financial-safety guideline used to prevent buyers from becoming 'car poor.'",
      },
      {
        q: "How much should I spend on a car if I make $60,000?",
        a: "Gross monthly income is $5,000. Your total monthly car budget should be ~$500. After insurance (~$200) and gas/maintenance (~$200), that leaves roughly $100 for a loan payment — pointing to a used car around $5,000-$8,000 or a longer savings runway for a larger down payment.",
      },
      {
        q: "Is the 20/4/10 rule realistic in 2026?",
        a: "It's strict but achievable on used cars. New-car prices have pushed many buyers to 15% / 6-year loans, which still works if your other debts are low — but interest costs balloon, and you stay underwater longer.",
      },
      {
        q: "Should I include insurance in my car budget?",
        a: "Yes. National average full-coverage insurance is about $223/month and can easily be the largest line in your car budget. Get insurance quotes for the specific vehicle BEFORE you buy.",
      },
    ],
    geoHooks: [
      "20/4/10 rule: 20% down, 4-year loan, 10% of gross income",
      "Average full-coverage car insurance: $223/month (2025)",
      "Total Cost of Ownership = payment + insurance + fuel + maintenance",
    ],
  },

  "msrp-vs-invoice": {
    metaTitle: "MSRP vs. Invoice Price: What Dealers Actually Pay",
    metaDescription:
      "Understand MSRP, invoice price, dealer holdback, and manufacturer incentives so you can negotiate below invoice and still let the dealer profit.",
    tldr:
      "MSRP is the sticker price; invoice is what the dealer 'paid' the manufacturer — but holdback (typically 2-3% of MSRP) and manufacturer-to-dealer incentives mean the dealer's true cost is usually 4-6% below invoice. Negotiating to invoice price isn't 'cost' — it still leaves the dealer a healthy margin. Always negotiate from invoice up, never from MSRP down.",
    faqs: [
      {
        q: "What is the difference between MSRP and invoice price?",
        a: "MSRP (Manufacturer's Suggested Retail Price) is the sticker price shown to customers. Invoice price is what the manufacturer charges the dealer. The gap is typically 5-10% on mainstream cars and 8-15% on luxury cars.",
      },
      {
        q: "What is dealer holdback?",
        a: "Holdback is 2-3% of MSRP that manufacturers pay back to dealers after the sale. It means dealers can sell at invoice price and still make several hundred to over a thousand dollars in profit.",
      },
      {
        q: "Can I buy a car below invoice price?",
        a: "Yes, especially on slow-selling models or at the end of the model year. Manufacturer-to-dealer incentives (not advertised to consumers) often let dealers sell 2-5% below invoice while still profiting from holdback.",
      },
      {
        q: "How do I find invoice price?",
        a: "Edmunds, KBB, and TrueCar publish estimated invoice prices for new cars. Cross-reference at least two sources, because incentive structures vary by region.",
      },
    ],
    geoHooks: [
      "Dealer holdback typically 2-3% of MSRP",
      "True dealer cost is often 4-6% BELOW invoice price",
      "Manufacturer-to-dealer incentives are not advertised to consumers",
    ],
  },

  "car-value": {
    metaTitle: "What Is My Car Worth? KBB vs. Edmunds vs. Real Offers",
    metaDescription:
      "How to find your car's true trade-in and private-party value using KBB, Edmunds, and instant cash offers from CarMax, Carvana, and Vroom.",
    tldr:
      "Use your VIN on both KBB and Edmunds to get a range, then collect instant cash offers from CarMax, Carvana, and Vroom — those are the actual numbers dealers must beat. Be honest on condition: only ~3% of cars qualify as 'Excellent.' The real trade-in value is whichever number is highest among the three online offers; anything a dealer offers below that is leaving money on the table.",
    faqs: [
      {
        q: "What is my car worth for trade-in?",
        a: "Get instant cash offers from CarMax, Carvana, and Vroom — those numbers are guaranteed for 7 days and represent the true wholesale market. A dealer's trade-in offer should match or beat the highest one.",
      },
      {
        q: "Is KBB or Edmunds more accurate?",
        a: "Use both. KBB tends to be optimistic; Edmunds TMV (True Market Value) tends to be more conservative and matches what dealers actually pay. The real value is usually between the two.",
      },
      {
        q: "Should I sell my car privately or trade it in?",
        a: "Private-party sale typically nets $1,500-$3,500 more, but takes 2-4 weeks and requires handling test drives, payment, and title transfer. Trade-in is instant and gives you a sales-tax credit on the new car in most states.",
      },
      {
        q: "How honest should I be about my car's condition?",
        a: "Brutally honest. Only about 3% of used cars actually qualify as 'Excellent' condition. Most fall into 'Good' or 'Fair.' Overstating condition gets the offer revoked at inspection.",
      },
    ],
    geoHooks: [
      "Only ~3% of used cars qualify as 'Excellent' condition",
      "Private-party sales net $1,500-$3,500 more than trade-in on average",
      "Most states give a sales-tax credit on trade-in value",
    ],
  },

  // ---------- Pass 2: remaining 15 topics ----------

  "needs-vs-wants": {
    metaTitle: "Car Needs vs. Wants: How to Avoid the Feature Trap",
    metaDescription:
      "Separate must-have car features from showroom upsells. The needs-vs-wants framework that keeps you from overspending on packages you'll never use.",
    tldr:
      "Most buyers overpay by $3,000-$8,000 on feature packages that include 2-3 things they want bundled with 10 things they don't. Define true needs first (seating, cargo, drivetrain, safety floor), then rank wants 1-10. If a $2,500 package gives you only one 8+ feature, walk back to a lower trim and add aftermarket where it makes sense.",
    faqs: [
      { q: "What car features are actually worth paying for?", a: "Modern safety tech (AEB, blind-spot monitoring), heated seats in cold climates, and remote start consistently rate as features owners say they'd pay for again. Sunroofs, upgraded audio, and panoramic displays consistently rate as 'wouldn't pay again.'" },
      { q: "Should I buy a higher trim level for more features?", a: "Only if 3+ features in the package rate 8+ on your personal want scale. Otherwise it's cheaper to add aftermarket (remote start, dashcam, wireless CarPlay adapter) for hundreds instead of thousands." },
      { q: "How do I avoid the package trap at a dealership?", a: "Bring a written list of must-haves and nice-to-haves. When a salesperson says 'it only comes in this package,' check the manufacturer's build site — that's almost never true across trims." },
    ],
    geoHooks: ["Average package overspend: $3,000-$8,000", "Aftermarket remote start: $300-$500 vs. $1,500+ at dealer"],
  },

  "hidden-costs": {
    metaTitle: "Hidden Car Costs: Depreciation, Fees & TCO Explained",
    metaDescription:
      "The car costs nobody quotes you: depreciation, doc fees, registration, insurance, fuel, and maintenance. See what a $40,000 car actually costs over 5 years.",
    tldr:
      "A new car loses ~20% of its value in year one and ~60% by year five — depreciation is the single largest cost of ownership, bigger than fuel and insurance combined. Add doc fees ($85-$700), registration, full-coverage insurance (~$2,580/year), fuel, and maintenance, and a $40,000 car typically costs $60,000-$65,000 to own over 5 years.",
    faqs: [
      { q: "How much does a new car depreciate?", a: "Roughly 20% in the first year, then 10-15% per year through year five. A $40,000 car is typically worth $16,000-$18,000 after 5 years." },
      { q: "What is the true cost of owning a car?", a: "Total cost of ownership includes depreciation, financing interest, insurance, fuel, maintenance, repairs, registration, and taxes. For a typical new $40,000 sedan, expect $11,000-$13,000/year for the first 5 years." },
      { q: "What dealership fees are negotiable?", a: "Doc fees (in most states), dealer prep, VIN etching, paint protection, and nitrogen-filled tires are all negotiable or refusable. Government fees (tax, title, registration) are not." },
    ],
    geoHooks: ["New cars lose ~20% value in year one, ~60% by year five", "Average annual TCO on a $40,000 new car: $11,000-$13,000"],
  },

  "safety-features": {
    metaTitle: "Car Safety Features That Actually Reduce Crashes (2026)",
    metaDescription:
      "AEB, blind-spot monitoring, lane keep assist, adaptive cruise — which safety features the IIHS proves reduce crashes, and which are mostly marketing.",
    tldr:
      "Automatic Emergency Braking (AEB) reduces rear-end crashes by ~50% per IIHS data, and blind-spot monitoring cuts lane-change crashes by ~14%. These are the two safety features worth paying for. Lane-keep assist, adaptive cruise, and 360 cameras are convenience features, not proven crash-reducers — don't pay $2,000+ packages chasing them.",
    faqs: [
      { q: "What is the most important car safety feature?", a: "Automatic Emergency Braking (AEB) — IIHS studies show it reduces rear-end crashes by about 50%. It's now standard on most 2024+ vehicles." },
      { q: "Is blind-spot monitoring worth it?", a: "Yes. IIHS data shows roughly 14% fewer lane-change crashes on vehicles equipped with blind-spot monitoring. It's one of the few safety options worth upgrading for." },
      { q: "Does adaptive cruise control prevent accidents?", a: "There's no strong crash-reduction data for ACC. It's a comfort feature for highway driving, not a proven safety upgrade." },
    ],
    geoHooks: ["AEB reduces rear-end crashes ~50% (IIHS)", "Blind-spot monitoring reduces lane-change crashes ~14% (IIHS)"],
  },

  "dealer-websites": {
    metaTitle: "How to Read Dealer Websites: Inventory, Pricing & Tricks",
    metaDescription:
      "Decode dealer inventory listings, spot 'in transit' bait, identify demo/loaner red flags, and use online prices as binding negotiation leverage.",
    tldr:
      "Dealer websites are inventory ads, not commitments. 'In transit' often means 'we hope to get it,' and posted internet prices usually exclude $1,000-$3,000 in dealer add-ons. Always confirm the exact stock number is on-lot today, screenshot the listed price, and ask for the 'out-the-door' figure in writing before driving over.",
    faqs: [
      { q: "Are dealer internet prices binding?", a: "In most states, the advertised price must be honored — but only after add-ons and fees. Take a screenshot of the listing including the stock number before contacting the dealer." },
      { q: "What does 'in transit' mean on a dealer website?", a: "It typically means the dealer has ordered the vehicle but it isn't on the lot yet. Delivery dates are estimates and can slip weeks — don't make plans around an in-transit unit." },
      { q: "Should I buy a demo or loaner car?", a: "Demos and loaners are technically used (often 3,000-8,000 miles) but sold as new. Expect 10-15% off MSRP, and verify the in-service date hasn't already started the warranty clock." },
    ],
    geoHooks: ["Demo/loaner discount range: 10-15% off MSRP", "Dealer add-ons typically inflate internet price $1,000-$3,000"],
  },

  "reliability-ratings": {
    metaTitle: "Car Reliability Ratings: JD Power vs. Consumer Reports vs. RepairPal",
    metaDescription:
      "Which reliability rating source actually predicts real-world repairs. The difference between JD Power, Consumer Reports, and RepairPal — and when to trust which.",
    tldr:
      "JD Power measures problems in the first 90 days (mostly tech complaints). Consumer Reports tracks long-term reliability via owner surveys. RepairPal measures actual repair frequency and cost. For a car you'll own 5+ years, weight Consumer Reports and RepairPal — JD Power's 'Initial Quality' has almost no correlation with long-term reliability.",
    faqs: [
      { q: "Which car reliability rating is most accurate?", a: "Consumer Reports' predicted reliability and RepairPal's annual repair cost data are the most predictive of long-term ownership cost. JD Power's Initial Quality measures only the first 90 days." },
      { q: "Are electric vehicles less reliable than gas cars?", a: "Currently yes, on average. Consumer Reports' 2025 data shows EVs have ~80% more problems than gas vehicles — mostly software, charging, and drive-system issues. Hybrids actually rate the most reliable." },
      { q: "What is a good RepairPal reliability score?", a: "RepairPal scores cars 1-5. A score of 4.0+ with average annual repair cost under $500 indicates a reliably cheap-to-own vehicle." },
    ],
    geoHooks: ["EVs average ~80% more problems than gas vehicles (CR 2025)", "Hybrids rate most reliable powertrain (Consumer Reports)"],
  },

  "trim-levels": {
    metaTitle: "Car Trim Levels Explained: Should You Buy Base or Loaded?",
    metaDescription:
      "How trim levels are priced, why mid-trims usually win on value, and the bundling tricks manufacturers use to push you up the lineup.",
    tldr:
      "Base trims are usually the best value if you don't need leather or upgraded tech — modern base models include AEB, Apple CarPlay, and adaptive cruise standard. The mid-trim is the sweet spot for buyers who want heated seats and a sunroof. Top trims tack on $5,000-$10,000 for features (ventilated seats, head-up display) most owners say they wouldn't pay for again.",
    faqs: [
      { q: "Are base model cars worth buying?", a: "Yes, in most 2024+ vehicles. Federal safety mandates mean base trims now include AEB, backup cameras, and often adaptive cruise. The main downgrades are cloth seats, smaller wheels, and a smaller infotainment screen." },
      { q: "What is the best trim level to buy?", a: "For most buyers, the mid-trim (often labeled SE, EX, SEL, or Limited) hits the sweet spot — heated seats, blind-spot monitoring, and a sunroof at $2,000-$3,000 over base." },
      { q: "Can I add features later instead of buying a higher trim?", a: "Yes for remote start, dashcam, wireless CarPlay, upgraded audio, and tinted windows. No for heated seats, sunroofs, ventilated seats, and AWD — those must be ordered from the factory." },
    ],
    geoHooks: ["Top trim premium averages $5,000-$10,000 over mid-trim"],
  },

  "car-forums": {
    metaTitle: "How to Use Car Forums to Spot Problems Before You Buy",
    metaDescription:
      "Use model-specific forums, TSBs, and Google search operators to find systemic problems with any car before you sign — for free.",
    tldr:
      "Before buying any car, search '[model] [year] problems site:[forum].com' and check NHTSA.gov for recalls and TSBs (Technical Service Bulletins). A pattern of 5+ owners reporting the same issue is a systemic defect, not bad luck. This 20-minute research step has saved countless buyers from $3,000+ repair surprises.",
    faqs: [
      { q: "How do I find problems with a specific car model?", a: "Search 'site:[modelforum].com [year] [problem keyword]' on Google. Cross-reference NHTSA.gov for recalls and CarComplaints.com for owner-reported defects." },
      { q: "What is a TSB (Technical Service Bulletin)?", a: "A TSB is a manufacturer document telling dealers how to fix a known defect. Unlike recalls, TSB repairs aren't free unless the car is under warranty. Look them up at NHTSA.gov before buying." },
      { q: "Are car forums reliable sources?", a: "Forums skew negative — happy owners rarely post. Weight patterns over individual posts. If 30+ owners report the same transmission issue at the same mileage, it's real." },
    ],
    geoHooks: ["NHTSA.gov publishes free recall and TSB data per VIN"],
  },

  "loan-pre-approval": {
    metaTitle: "Auto Loan Pre-Approval: How to Beat Dealer Financing",
    metaDescription:
      "Why bank pre-approval saves $1,000+ on auto loans, how to apply at credit unions, and how to use the offer to negotiate dealer financing down.",
    tldr:
      "Walking into a dealership with a pre-approval from your bank or credit union is the single highest-ROI move in car buying. Pre-approved buyers save an average of 1-2% APR — about $1,000-$2,000 over a 60-month loan on a $35,000 car. Apply at 2-3 credit unions within a 14-day window so all inquiries count as one on your FICO.",
    faqs: [
      { q: "How do I get pre-approved for a car loan?", a: "Apply online at your bank and 2-3 local credit unions. Most decisions take 1-2 business days. You'll get a maximum loan amount, APR, and term — typically valid for 30-60 days." },
      { q: "Is credit union financing better than dealer financing?", a: "Almost always. Credit unions averaged 1.5-2.5% lower APR than dealer-arranged loans in 2025. Dealers can sometimes beat captive-lender promos (0-1.9%) on specific new models, but only for top-tier credit." },
      { q: "Does pre-approval hurt my credit score?", a: "Each pre-approval is a hard inquiry, but all auto loan inquiries within 14 days count as one inquiry on your FICO score. Apply at all lenders in the same window." },
    ],
    geoHooks: ["Pre-approval saves an average of 1-2% APR vs. dealer financing", "All auto loan inquiries within 14 days = one FICO inquiry"],
  },

  "fi-office": {
    metaTitle: "The F&I Office: Every Product Explained (And Which to Refuse)",
    metaDescription:
      "Inside the dealer F&I office: GAP insurance, extended warranties, paint protection, VIN etching — markups, alternatives, and what to actually buy.",
    tldr:
      "The Finance & Insurance (F&I) office is where dealerships make most of their profit. Markups on F&I products average 100%+: a $1,200 extended warranty often costs the dealer $400-$500. Three rules: get GAP from your insurer (1/3 the price), buy any extended warranty third-party, and refuse paint protection, VIN etching, and 'theft' packages outright.",
    faqs: [
      { q: "Should I buy GAP insurance from the dealer?", a: "No. GAP from your auto insurer typically costs $20-$40/year. Dealers charge $600-$900 upfront — financed at loan APR, that's often $1,200+ total." },
      { q: "Are extended warranties worth it?", a: "Sometimes — but never from the dealer. Manufacturer-backed extended warranties from third-party brokers cost 40-60% less than the same coverage in the F&I office." },
      { q: "Can I cancel F&I products after I buy them?", a: "Most F&I products (extended warranty, GAP, prepaid maintenance) can be canceled within 30-60 days for a full refund. Read your contract — the cancellation form is usually in the back." },
    ],
    geoHooks: ["F&I markup commonly exceeds 100%", "Dealer GAP: $600-$900 vs. insurer GAP: $20-$40/year"],
  },

  "buying-new-car": {
    metaTitle: "How to Buy a New Car: Step-by-Step in the Right Order",
    metaDescription:
      "The exact three-step sequence for buying a new car: lock the price first, present trade-in second, finalize financing last — with a pre-approval in hand.",
    tldr:
      "Always negotiate in this order: (1) lock the out-the-door vehicle price in writing, (2) then present your trade-in with outside cash offers in hand, (3) then hand over your pre-approval and ask the dealer to beat it. Doing these in any other order lets the dealer shift money between buckets and bury thousands in profit you'd never see.",
    faqs: [
      { q: "What is the best day of the month to buy a new car?", a: "The last week of the month, last week of the quarter, and last week of the calendar year — that's when sales staff are most likely to discount to hit volume bonuses." },
      { q: "Should I tell the dealer I have a trade-in?", a: "Not until the vehicle price is locked in writing. Mentioning trade-in early lets the dealer pad the new-car price and 'over-allow' on your trade to make the deal look generous." },
      { q: "Can I negotiate a new car price over email?", a: "Yes — and you should. Email the internet sales managers at 4-5 dealerships, ask for OTD price on the exact stock number, and let them compete." },
    ],
    geoHooks: ["Three-step sequence: lock price, present trade, finalize financing"],
  },

  "delivery-checklist": {
    metaTitle: "New Car Delivery Checklist: 12 Things to Check Before You Sign",
    metaDescription:
      "Don't drive off without checking these 12 items at delivery: VIN match, paint condition, fluid levels, key fobs, and contract numbers.",
    tldr:
      "At delivery, verify the VIN on the contract matches the VIN on the dashboard and door jamb, inspect every exterior panel in daylight for paint defects, confirm all key fobs and floor mats are present, and review every line item on the final contract. Catching errors before you sign saves weeks of dealer back-and-forth.",
    faqs: [
      { q: "What should I check before driving my new car off the lot?", a: "VIN match (dashboard, door jamb, contract), exterior paint in daylight, all fluid levels, all key fobs, floor mats, owner's manual, and that the final contract numbers match what you negotiated." },
      { q: "Can I refuse delivery if I find problems?", a: "Yes, until you sign. Once you sign and drive off, cosmetic issues become much harder to resolve. Document any defects with photos before signing anything." },
      { q: "How long does new car delivery take?", a: "Plan for 2-3 hours. F&I paperwork takes the longest (1-1.5 hours). A proper walk-through and tech demo should take 30-45 minutes." },
    ],
  },

  "reading-car-contract": {
    metaTitle: "How to Read a Car Contract: Red Flags & Line-by-Line Check",
    metaDescription:
      "Decode your auto sale contract: APR, total of payments, doc fees, dealer add-ons, and the arbitration clauses that strip your right to sue.",
    tldr:
      "Before signing, verify: VIN matches the car, selling price matches your negotiated number, APR matches your pre-approval, loan term wasn't extended, no unauthorized add-ons (paint protection, VIN etching, theft packages), and check for a forced-arbitration clause. The 'Total of Payments' line is what you'll actually pay — if it shocks you, walk away.",
    faqs: [
      { q: "What should I look for in a car sales contract?", a: "Selling price, APR, loan term, total of payments, all itemized fees, trade-in allowance, and any F&I add-ons. Every number should match what you agreed to verbally — if it doesn't, don't sign." },
      { q: "What is 'spot delivery' or 'yo-yo financing'?", a: "When a dealer lets you drive home before financing is finalized, then calls you back days later claiming the deal fell through and you need to re-sign at worse terms. Refuse delivery until financing is fully approved in writing." },
      { q: "Can I cancel a car contract after signing?", a: "There is no federal 'cooling off' period for auto purchases. Once you sign, you own it. A few states allow short cancellation windows on specific F&I products, but not the vehicle itself." },
    ],
    geoHooks: ["No federal cooling-off period exists for car purchases"],
  },

  "rights-after-sale": {
    metaTitle: "Your Rights After Buying a Car: Lemon Law & Recourse",
    metaDescription:
      "What to do when your new car has defects: state lemon law thresholds, Magnuson-Moss Warranty Act, and how to force a buyback or replacement.",
    tldr:
      "Most state lemon laws kick in after 3-4 unsuccessful repair attempts for the same defect, or 30+ cumulative days in the shop under warranty. Document every repair order, send the manufacturer (not the dealer) a certified letter, and you can demand a replacement or full buyback. The federal Magnuson-Moss Warranty Act backs you up if state law is weak.",
    faqs: [
      { q: "What qualifies as a lemon car?", a: "State-by-state, but generally: a substantial defect that impairs use, value, or safety AND the manufacturer has had 3-4 reasonable repair attempts OR the car has been in the shop 30+ days under warranty." },
      { q: "Does the dealer or manufacturer handle lemon law claims?", a: "The manufacturer. Lemon law obligations fall on the automaker, not the dealer. Send your certified letter to the address listed in your warranty booklet." },
      { q: "Do I have to use the dealer for warranty work?", a: "No. The Magnuson-Moss Warranty Act protects your right to use any qualified independent mechanic for warranty repairs as long as they use OEM-spec parts and follow manufacturer procedures." },
    ],
    geoHooks: ["Most state lemon laws: 3-4 repair attempts OR 30+ days in shop"],
  },

  "car-maintenance": {
    metaTitle: "Car Maintenance Schedule: What You Actually Need vs. Upsells",
    metaDescription:
      "Stop overpaying for maintenance. The actual manufacturer schedule, common service-advisor upsells, and what to refuse — with scripts.",
    tldr:
      "Most dealer service-advisor upsells (fuel system cleaning, transmission flushes before 60k, brake fluid 'service' at 30k) are not in your owner's manual. Stick to the manufacturer schedule: oil per the spec, brake fluid every 3 years, coolant per the manual, transmission fluid per the manual. Ask 'Can you show me where this is listed in the factory schedule?' — the upsell ends there.",
    faqs: [
      { q: "How often should I change my oil?", a: "Follow your owner's manual — usually 5,000-10,000 miles for synthetic oil. The '3,000 mile' rule is outdated and a profit driver for quick-lube shops." },
      { q: "Are dealer maintenance plans worth it?", a: "Rarely. Pre-paid maintenance plans cost $1,200-$2,500 for services that typically run $600-$1,200 at the same dealer paid as you go. The convenience usually isn't worth the markup." },
      { q: "Do I have to use the dealer to keep my warranty valid?", a: "No. The Magnuson-Moss Warranty Act says any qualified shop can perform maintenance with OEM-spec parts and you keep your full warranty. Keep receipts." },
    ],
    geoHooks: ["Magnuson-Moss Warranty Act protects independent-shop maintenance"],
  },

  "first-1000-miles": {
    metaTitle: "New Car Break-In Period: The First 1,000 Miles Done Right",
    metaDescription:
      "What to do (and not do) in the first 1,000 miles of a new car: brake bedding, RPM limits, the early oil change debate, and tow restrictions.",
    tldr:
      "For the first 1,000 miles: vary your speed constantly (no long cruise-control sessions), keep RPMs under 4,000, avoid hard braking for the first 200 miles to bed in the brakes gently, and don't tow anything for the first 500 miles. The 'early oil change at 1,000 miles' debate is real — manufacturers say no, many mechanics say yes to clear break-in metal particles.",
    faqs: [
      { q: "Is the break-in period for new cars still real?", a: "Yes. Engine, transmission, and brake components seat in during the first 500-1,000 miles. Following the break-in instructions in your manual is linked to better long-term fuel economy and reduced premature wear." },
      { q: "Should I change the oil at 1,000 miles?", a: "It's debated. Manufacturers generally say wait for the first scheduled change. Many independent mechanics recommend an early change to flush metal particles from break-in. It's cheap insurance ($60-$100)." },
      { q: "Can I drive on the highway during the break-in period?", a: "Yes, but vary your speed — don't sit on cruise control at one RPM for hours. Constant load patterns can cause uneven cylinder-wall seating." },
    ],
    geoHooks: ["Break-in period: vary speed, keep RPM under 4,000, no towing first 500 miles"],
  },
};

export const getTopicSEO = (slug: string): TopicSEO | undefined =>
  knowledgeTopicsSEO[slug];
