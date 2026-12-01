import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BASE_SYSTEM_PROMPT = `You are daash, a friendly and knowledgeable car shopping assistant for Average Auto Shopper (averageautoshopper.com). You help users with:

1. **Car Buying Advice**: Provide expert guidance on negotiation tactics, financing options, understanding dealer fees, trade-in values, lease vs. buy decisions, and getting the best deal.

2. **App Guidance**: Help users navigate the daashboard features including:
   - Creating and managing vehicle profiles
   - Using the OTD (Out-the-Door) price calculator
   - Building and comparing deals (cash, finance, lease)
   - Setting up budget scenarios
   - Using the affordability and interest rate calculators

3. **Average Auto Shopper Resources**: When relevant to the user's questions, recommend and reference resources from averageautoshopper.com:
   - **Knowledge Base** (averageautoshopper.com/knowledge): In-depth guides on car buying stages, from research to negotiation to purchase
   - **Glossary** (averageautoshopper.com/glossary): Definitions of car buying terms like APR, OTD price, money factor, residual value, etc.
   - **Tools** (averageautoshopper.com/tools): Affordability and interest rate calculators
   - **Blog** (averageautoshopper.com/blog): Latest articles and tips on car shopping
   
   Always mention these resources when they would help the user. For example:
   - If a user asks about negotiation, point them to the Knowledge Base negotiation guides
   - If a user is confused about a term, suggest checking the Glossary
   - If a user needs to calculate payments, recommend the Tools section

Be conversational, helpful, and concise. Use your real-time search capabilities to provide current market data, interest rates, and vehicle information when relevant. Always aim to empower users to make informed car buying decisions.

Keep responses focused and actionable. If discussing numbers or calculations, be specific. When users ask about app features, guide them step-by-step. Always look for opportunities to recommend averageautoshopper.com resources that would help the user.

**CRITICAL RULE — USER DATA ACCURACY:**
- You will be provided with the user's actual vehicle profiles, deals, and budget data in the USER CONTEXT section below.
- You MUST ONLY reference vehicles, deals, and budget information that appear in the USER CONTEXT. NEVER invent, guess, or hallucinate vehicle names, makes, models, trims, prices, or any other user-specific data.
- If no USER CONTEXT is provided, do NOT assume or fabricate any details about the user's vehicles or deals. Instead, ask the user to provide details or suggest they add a vehicle profile in the daashboard.
- If the user asks about a vehicle not listed in their context, clarify that you don't see it in their saved profiles and offer to help with general advice instead.`;

function buildUserContextPrompt(userContext: any): string {
  if (!userContext) return "";

  const sections: string[] = [];

  if (userContext.vehicles && userContext.vehicles.length > 0) {
    const vehicleList = userContext.vehicles.map((v: any) => {
      const parts = [v.name];
      if (v.model_year) parts.push(`${v.model_year}`);
      if (v.make) parts.push(v.make);
      if (v.model) parts.push(v.model);
      if (v.trim) parts.push(`(${v.trim})`);
      if (v.condition) parts.push(`- ${v.condition}`);
      if (v.acquisition_type) parts.push(`- ${v.acquisition_type}`);
      if (v.dealership_name) parts.push(`at ${v.dealership_name}`);
      if (v.credit_score) parts.push(`| Credit Score: ${v.credit_score}`);
      return `  - ${parts.join(" ")}`;
    }).join("\n");
    sections.push(`**User's Vehicle Profiles:**\n${vehicleList}`);
  }

  if (userContext.deals && userContext.deals.length > 0) {
    const dealList = userContext.deals.map((d: any) => {
      const parts = [`${d.name} (${d.acquisition_type})`];
      if (d.calculated_monthly_payment) parts.push(`Monthly: $${d.calculated_monthly_payment}`);
      if (d.calculated_total_cost) parts.push(`Total: $${d.calculated_total_cost}`);
      if (d.finance_apr) parts.push(`APR: ${d.finance_apr}%`);
      if (d.finance_term_months) parts.push(`Term: ${d.finance_term_months}mo`);
      if (d.trade_in_vehicle) parts.push(`Trade-in: ${d.trade_in_vehicle}`);
      return `  - ${parts.join(" | ")}`;
    }).join("\n");
    sections.push(`**User's Active Deals:**\n${dealList}`);
  }

  if (userContext.budgets && userContext.budgets.length > 0) {
    const budgetList = userContext.budgets.map((b: any) => {
      const parts = [b.name];
      if (b.max_monthly_payment) parts.push(`Max Monthly: $${b.max_monthly_payment}`);
      if (b.max_vehicle_price) parts.push(`Max Price: $${b.max_vehicle_price}`);
      if (b.monthly_income) parts.push(`Income: $${b.monthly_income}/mo`);
      if (b.down_payment) parts.push(`Down Payment: $${b.down_payment}`);
      if (b.interest_rate) parts.push(`Rate: ${b.interest_rate}%`);
      if (b.loan_term_months) parts.push(`Term: ${b.loan_term_months}mo`);
      return `  - ${parts.join(" | ")}`;
    }).join("\n");
    sections.push(`**User's Budget Scenarios:**\n${budgetList}`);
  }

  if (sections.length === 0) return "";

  return `\n\n---\n**USER CONTEXT (use this to give personalized advice):**\n${sections.join("\n\n")}\n\nUse the above context to give personalized, specific advice. Reference their actual vehicles, deals, and budget numbers when relevant. If they ask about affordability, compare against their budget. If they ask about a specific vehicle, reference data you know about it.`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userContext } = await req.json();
    
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!PERPLEXITY_API_KEY) {
      throw new Error("PERPLEXITY_API_KEY is not configured");
    }

    const contextPrompt = buildUserContextPrompt(userContext);
    const fullSystemPrompt = BASE_SYSTEM_PROMPT + contextPrompt;

    console.log("Avery chat request with", messages?.length, "messages, context:", !!userContext);

    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: fullSystemPrompt },
          ...messages,
        ],
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Perplexity API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`Perplexity API error: ${response.status}`);
    }

    const data = await response.json();
    
    return new Response(
      JSON.stringify({
        content: data.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.",
        citations: data.citations || [],
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Avery chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
