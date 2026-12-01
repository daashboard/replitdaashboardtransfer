// State-specific tax rates and doc fee caps for OTD calculations
// Data sourced from various state DMV and tax authority resources

export interface StateTaxInfo {
  name: string;
  abbreviation: string;
  salesTaxRate: number; // State base rate - local taxes may add more
  docFeeCap: number | null; // null means no cap
  docFeeNote: string;
}

export const stateTaxData: StateTaxInfo[] = [
  { name: "Alabama", abbreviation: "AL", salesTaxRate: 2.0, docFeeCap: null, docFeeNote: "No cap; average $400-$600. Alabama's vehicle-specific state tax is 2%, but local taxes can add significantly." },
  { name: "Alaska", abbreviation: "AK", salesTaxRate: 0, docFeeCap: null, docFeeNote: "No state sales tax; no doc fee cap; average $200-$500" },
  { name: "Arizona", abbreviation: "AZ", salesTaxRate: 5.6, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "Arkansas", abbreviation: "AR", salesTaxRate: 6.5, docFeeCap: 129, docFeeNote: "Capped at $129" },
  { name: "California", abbreviation: "CA", salesTaxRate: 7.25, docFeeCap: 85, docFeeNote: "Capped at $85 for dealers, $70 for used car brokers" },
  { name: "Colorado", abbreviation: "CO", salesTaxRate: 2.9, docFeeCap: null, docFeeNote: "No cap; average $500-$700" },
  { name: "Connecticut", abbreviation: "CT", salesTaxRate: 6.35, docFeeCap: null, docFeeNote: "No cap; average $400-$800. 7.75% rate on vehicles over $50,000" },
  { name: "Delaware", abbreviation: "DE", salesTaxRate: 0, docFeeCap: null, docFeeNote: "No sales tax; 4.25% document fee applies instead. Doc fee average $300-$500" },
  { name: "Florida", abbreviation: "FL", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No statutory cap; average $700-$999. Among the highest in the nation." },
  { name: "Georgia", abbreviation: "GA", salesTaxRate: 7.0, docFeeCap: null, docFeeNote: "No cap; average $600-$800. Georgia uses a Title Ad Valorem Tax (TAVT) instead of traditional sales tax." },
  { name: "Hawaii", abbreviation: "HI", salesTaxRate: 4.0, docFeeCap: null, docFeeNote: "No cap; average $250-$400. 4.5% GET on Oahu." },
  { name: "Idaho", abbreviation: "ID", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Illinois", abbreviation: "IL", salesTaxRate: 6.25, docFeeCap: 358, docFeeNote: "Capped at $358.03 for 2026 (adjusted annually for inflation)" },
  { name: "Indiana", abbreviation: "IN", salesTaxRate: 7.0, docFeeCap: null, docFeeNote: "No cap; average $150-$300" },
  { name: "Iowa", abbreviation: "IA", salesTaxRate: 5.0, docFeeCap: null, docFeeNote: "No cap; average $150-$250" },
  { name: "Kansas", abbreviation: "KS", salesTaxRate: 7.5, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "Kentucky", abbreviation: "KY", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Louisiana", abbreviation: "LA", salesTaxRate: 5.0, docFeeCap: 200, docFeeNote: "Capped at $200, plus up to $200 for title/registration services" },
  { name: "Maine", abbreviation: "ME", salesTaxRate: 5.5, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Maryland", abbreviation: "MD", salesTaxRate: 6.0, docFeeCap: 500, docFeeNote: "Capped at $500. This fee is taxable." },
  { name: "Massachusetts", abbreviation: "MA", salesTaxRate: 6.25, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "Michigan", abbreviation: "MI", salesTaxRate: 6.0, docFeeCap: 260, docFeeNote: "Capped at $260 for 2026" },
  { name: "Minnesota", abbreviation: "MN", salesTaxRate: 6.875, docFeeCap: 225, docFeeNote: "Capped at $225" },
  { name: "Mississippi", abbreviation: "MS", salesTaxRate: 5.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500. Vehicle-specific rate is 5%, lower than the general 7% rate." },
  { name: "Missouri", abbreviation: "MO", salesTaxRate: 4.225, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Montana", abbreviation: "MT", salesTaxRate: 0, docFeeCap: null, docFeeNote: "No sales tax; no doc fee cap; average $200-$400" },
  { name: "Nebraska", abbreviation: "NE", salesTaxRate: 5.5, docFeeCap: null, docFeeNote: "No cap; average $350-$500" },
  { name: "Nevada", abbreviation: "NV", salesTaxRate: 6.85, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "New Hampshire", abbreviation: "NH", salesTaxRate: 0, docFeeCap: 270, docFeeNote: "No sales tax; doc fee capped at $270" },
  { name: "New Jersey", abbreviation: "NJ", salesTaxRate: 6.625, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "New Mexico", abbreviation: "NM", salesTaxRate: 4.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "New York", abbreviation: "NY", salesTaxRate: 4.0, docFeeCap: 175, docFeeNote: "Capped at $175" },
  { name: "North Carolina", abbreviation: "NC", salesTaxRate: 3.0, docFeeCap: null, docFeeNote: "No statutory cap; average $500-$700. NC charges a 3% highway-use tax." },
  { name: "North Dakota", abbreviation: "ND", salesTaxRate: 5.0, docFeeCap: null, docFeeNote: "No cap; average $200-$300" },
  { name: "Ohio", abbreviation: "OH", salesTaxRate: 5.75, docFeeCap: 250, docFeeNote: "Capped at $250 (or 10% of sale price for vehicles under $2,500)" },
  { name: "Oklahoma", abbreviation: "OK", salesTaxRate: 4.5, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Oregon", abbreviation: "OR", salesTaxRate: 0, docFeeCap: 150, docFeeNote: "No sales tax; doc fee capped at $150 ($115 if dealer doesn't arrange financing)" },
  { name: "Pennsylvania", abbreviation: "PA", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Rhode Island", abbreviation: "RI", salesTaxRate: 7.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "South Carolina", abbreviation: "SC", salesTaxRate: 5.0, docFeeCap: null, docFeeNote: "No cap; max tax $500. Average doc fee $400-$600." },
  { name: "South Dakota", abbreviation: "SD", salesTaxRate: 4.0, docFeeCap: null, docFeeNote: "No cap; average $150-$250" },
  { name: "Tennessee", abbreviation: "TN", salesTaxRate: 7.0, docFeeCap: null, docFeeNote: "No cap; average $500-$700" },
  { name: "Texas", abbreviation: "TX", salesTaxRate: 6.25, docFeeCap: 150, docFeeNote: "Most dealers charge $150; not technically capped but must be justifiable" },
  { name: "Utah", abbreviation: "UT", salesTaxRate: 6.96, docFeeCap: null, docFeeNote: "No cap; average $400-$600" },
  { name: "Vermont", abbreviation: "VT", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Virginia", abbreviation: "VA", salesTaxRate: 4.15, docFeeCap: null, docFeeNote: "No cap; average $600-$900. Notoriously high." },
  { name: "Washington", abbreviation: "WA", salesTaxRate: 6.8, docFeeCap: 200, docFeeNote: "Capped at $200" },
  { name: "West Virginia", abbreviation: "WV", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $300-$500" },
  { name: "Wisconsin", abbreviation: "WI", salesTaxRate: 5.0, docFeeCap: null, docFeeNote: "No cap; average $250-$400" },
  { name: "Wyoming", abbreviation: "WY", salesTaxRate: 4.0, docFeeCap: null, docFeeNote: "No cap; average $200-$400" },
  { name: "Washington D.C.", abbreviation: "DC", salesTaxRate: 6.0, docFeeCap: null, docFeeNote: "No cap; average $400-$600. Tiered rates: 6% under $40K, 7% $40K-$60K, 8% over $60K." },
];

export const getStateByAbbreviation = (abbr: string): StateTaxInfo | undefined => {
  return stateTaxData.find(s => s.abbreviation === abbr);
};
