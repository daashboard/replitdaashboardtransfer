/**
 * Daash Chat — AI car-buying advisor.
 * Prefers OpenAI GPT-4o when OPENAI_API_KEY is set; otherwise uses Perplexity
 * sonar (live web search + citations), which powered the original function.
 * The assistant reply is persisted to `chat_messages` server-side; the client
 * persists the user message when it sends it.
 */
import type { Request, Response } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import {
  hasOpenAI,
  hasPerplexity,
  openaiChat,
  perplexityChat,
  AiNotConfiguredError,
  getAiServiceErrorResponse,
  type ChatMessage,
} from "../../lib/ai";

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildUserContextPrompt(userContext: any): string {
  if (!userContext) return "";

  const sections: string[] = [];

  if (Array.isArray(userContext.vehicles) && userContext.vehicles.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  if (Array.isArray(userContext.deals) && userContext.deals.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  if (Array.isArray(userContext.budgets) && userContext.budgets.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

export async function daashChatHandler(req: Request, res: Response, userId: string) {
  try {
    const { messages, userContext } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const fullSystemPrompt = BASE_SYSTEM_PROMPT + buildUserContextPrompt(userContext);
    const chatMessages: ChatMessage[] = [
      { role: "system", content: fullSystemPrompt },
      ...messages,
    ];

    let result;
    if (hasOpenAI()) {
      result = await openaiChat(chatMessages, {
        temperature: 0.7,
        maxTokens: 1024,
        feature: "Daash Chat",
      });
    } else if (hasPerplexity()) {
      result = await perplexityChat(chatMessages, {
        temperature: 0.7,
        maxTokens: 1024,
        feature: "Daash Chat",
      });
    } else {
      throw new AiNotConfiguredError("Daash Chat");
    }

    const content =
      result.content || "I'm sorry, I couldn't generate a response.";

    // Persist the assistant reply server-side so history survives even if the
    // client fails to save it. (The client persists the user message itself.)
    try {
      await db.insert(chatMessagesTable).values({
        userId,
        role: "assistant",
        content,
        citations: result.citations.length ? result.citations : null,
      });
    } catch (e) {
      console.error("Failed to persist assistant chat message:", e);
    }

    return res.json({ content, citations: result.citations });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return res.status(503).json({ error: error.message });
    }
    const aiError = getAiServiceErrorResponse(error, "Daash");
    if (aiError) {
      return res
        .status(aiError.status)
        .set("Retry-After", String(aiError.retryAfterSeconds))
        .json(aiError.body);
    }
    console.error("Daash chat error:", error);
    const status = (error as { status?: number }).status ?? 500;
    return res.status(status).json({
      error: error instanceof Error ? error.message : "An error occurred",
    });
  }
}
