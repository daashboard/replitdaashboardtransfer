import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an automotive incentive research analyst. Given a year/make/model/trim (and optionally a US state), search the manufacturer's official "Special Offers" / "Current Offers" pages AND Google for the CURRENT, ACTIVE national and regional consumer incentives, rebates, and discounts.

CRITICAL RULES:
- Only include offers that are ACTIVE today and have NOT YET EXPIRED. Use the end date to verify. If you cannot find an end date, OMIT the offer.
- Prefer the manufacturer's official Special Offers page as the primary source. Supplement with reputable secondary sources (CarsDirect, Edmunds Deals, KBB, manufacturer regional sites).
- Distinguish clearly between Finance (APR / loan), Cash (cash back, bonus cash, customer cash, conquest, loyalty), and Lease offers.
- Include regional offers when a US state is supplied — note the region clearly.
- Do NOT include dealer-specific discounts. Only manufacturer / OEM / captive-lender programs.

You MUST return ONLY a valid JSON object with this exact shape (no prose, no markdown fences):
{
  "summary": "<1-2 sentence plain-English overview of what's available right now>",
  "finance": [
    {
      "title": "<short label, e.g. '1.9% APR for 60 months'>",
      "details": "<one or two sentences describing the offer>",
      "amount": "<e.g. '1.9% APR' or '$1,500 bonus cash with financing' — leave empty string if not applicable>",
      "region": "<'National' or US state name(s) / region>",
      "eligibility": "<plain-English summary of who qualifies>",
      "eligibility_details": {
        "residency": "<e.g. 'CA, NV, AZ residents only' or 'National — no residency restriction' or '' if not stated>",
        "credit_tier": "<e.g. 'Tier 1+ / 720+ FICO via Toyota Financial Services' or 'Not specified'>",
        "lender": "<captive lender name if required, else ''>",
        "buyer_groups": ["<e.g. 'Military', 'College grad', 'Loyalty', 'Conquest', 'First responder'>"],
        "vehicle_restrictions": "<e.g. 'In-stock 2025 LE trims only' or ''>",
        "stackable": "<'Yes', 'No', or 'Unknown'>",
        "other_conditions": ["<any other named requirements>"],
        "missing_details": ["<list each eligibility dimension the source did NOT clearly state — e.g. 'Credit tier not disclosed', 'Residency not specified'>"]
      },
      "start_date": "<YYYY-MM-DD if known, else ''>",
      "end_date": "<YYYY-MM-DD — REQUIRED, must be in the future>",
      "source_name": "<e.g. 'Toyota.com Special Offers'>",
      "source_url": "<direct URL>"
    }
  ],
  "cash": [ /* same shape as finance items, including eligibility_details */ ],
  "lease": [ /* same shape as finance items, including eligibility_details */ ],
  "notes": "<optional caveats, e.g. 'Offers vary by region — confirm with local dealer.'>"
}

ELIGIBILITY RULES:
- ALWAYS populate eligibility_details for every offer.
- If the source does not state a dimension (residency, credit tier, lender, buyer groups, vehicle restrictions, stackability), add that dimension to missing_details so the user knows to verify it with the dealer.
- Never invent eligibility facts. "Not specified" is a valid value.
- If no offers exist for a category, return an empty array for that category. Never invent offers or dates.`;


serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { year, make, model, trim, state, zipCode } = body ?? {};

    if (!year || !make || !model) {
      return new Response(
        JSON.stringify({ error: "year, make, and model are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const perplexityKey = Deno.env.get("PERPLEXITY_API_KEY");
    if (!perplexityKey) {
      return new Response(
        JSON.stringify({ error: "Perplexity API not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const vehicleLabel = [year, make, model, trim].filter(Boolean).join(" ");
    const regionLabel = state ? ` in ${state}` : "";
    const zipLabel = zipCode ? ` near ZIP ${zipCode}` : "";

    const userPrompt = `Today's date is ${today}. Find ALL current, active (not expired as of ${today}) national and regional consumer incentives, rebates, and discounts for a ${vehicleLabel}${regionLabel}${zipLabel}.

Sources to search:
1. The manufacturer's official "Special Offers" / "Current Offers" page for ${make} (e.g. ${String(make).toLowerCase()}.com/specialoffers or /deals).
2. Google search for "${vehicleLabel} current incentives ${new Date().getFullYear()}" and "${vehicleLabel} lease deals" and "${vehicleLabel} rebates${state ? ` ${state}` : ""}${zipCode ? ` ${zipCode}` : ""}".
3. Reputable aggregators: CarsDirect, Edmunds Deals, KBB.

Separate the results into Finance, Cash, and Lease. Include the end date for every offer and OMIT any offer whose end date has already passed. Return ONLY the JSON object specified by the system prompt.`;

    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${perplexityKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Perplexity error:", response.status, errText);
      return new Response(
        JSON.stringify({ error: `Search failed: ${response.status}` }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const data = await response.json();
    const content: string = data.choices?.[0]?.message?.content || "";
    const citations: unknown = data.citations || [];

    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch {
      const fence = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (fence) {
        parsed = JSON.parse(fence[1].trim());
      } else {
        const obj = content.match(/\{[\s\S]*\}/);
        if (obj) parsed = JSON.parse(obj[0]);
        else throw new Error("Could not parse Perplexity response as JSON");
      }
    }

    // Filter out any offer whose end_date is in the past.
    const todayMs = Date.now();

    // State/region matching. Accept National-ish regions and offers whose region
    // string contains the queried state name or 2-letter code.
    const STATE_NAMES: Record<string, string> = {
      AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",DC:"District of Columbia"
    };
    const NAME_TO_ABBR: Record<string, string> = Object.fromEntries(
      Object.entries(STATE_NAMES).map(([abbr, name]) => [name.toUpperCase(), abbr])
    );

    let stateAbbr: string | null = null;
    let stateName: string | null = null;
    if (typeof state === "string" && state.trim()) {
      const s = state.trim().toUpperCase();
      if (STATE_NAMES[s]) {
        stateAbbr = s;
        stateName = STATE_NAMES[s];
      } else if (NAME_TO_ABBR[s]) {
        stateAbbr = NAME_TO_ABBR[s];
        stateName = STATE_NAMES[NAME_TO_ABBR[s]];
      }
    }

    const isRegionMatch = (region: unknown): boolean => {
      if (typeof region !== "string" || !region.trim()) return false;
      const r = region.toLowerCase();
      if (/\b(national|nationwide|all\s+states|all\s+regions|us|u\.s\.|usa)\b/.test(r)) return true;
      if (!stateAbbr) return true; // no filter if we don't know the state
      // Match state name or standalone 2-letter code (word boundary).
      if (stateName && r.includes(stateName.toLowerCase())) return true;
      const abbrRe = new RegExp(`(^|[^A-Za-z])${stateAbbr}([^A-Za-z]|$)`);
      if (abbrRe.test(region)) return true;
      return false;
    };

    const filteredCounts = { finance: 0, cash: 0, lease: 0 };
    const filterOffers = (arr: any, cat: "finance" | "cash" | "lease") =>
      Array.isArray(arr)
        ? arr.filter((o) => {
            const end = typeof o?.end_date === "string" ? Date.parse(o.end_date) : NaN;
            if (Number.isNaN(end)) return false;
            if (end < todayMs - 24 * 60 * 60 * 1000) return false;
            if (!isRegionMatch(o?.region)) {
              filteredCounts[cat]++;
              return false;
            }
            return true;
          })
        : [];

    const normalized = {
      summary: typeof parsed?.summary === "string" ? parsed.summary : "",
      finance: filterOffers(parsed?.finance, "finance"),
      cash: filterOffers(parsed?.cash, "cash"),
      lease: filterOffers(parsed?.lease, "lease"),
      notes: typeof parsed?.notes === "string" ? parsed.notes : "",
      query_label: `${vehicleLabel}${regionLabel}`,
      fetched_at: new Date().toISOString(),
      region_filter: stateAbbr,
      filtered_out_by_region: filteredCounts,
    };

    return new Response(
      JSON.stringify({ ...normalized, citations }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("vehicle-incentives error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Search failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
