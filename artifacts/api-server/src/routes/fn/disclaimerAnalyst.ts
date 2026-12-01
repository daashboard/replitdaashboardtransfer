/**
 * Disclaimer Analyst — "Disclaimer Autopsy" of dealer ad fine print.
 * Uses Perplexity (web search) when available, otherwise OpenAI GPT-4o.
 */
import type { Request, Response } from "express";
import { db, blogPostsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  hasOpenAI,
  hasPerplexity,
  openaiChat,
  perplexityChat,
  AiNotConfiguredError,
  getAiServiceErrorResponse,
  type ChatMessage,
} from "../../lib/ai";
import { ObjectStorageService } from "../../lib/objectStorage";
import { getOwnedDisclaimerProof } from "./disclaimerProofs";

const SYSTEM_PROMPT = `You are daash, the lead Automotive Consumer Advocate for AverageAutoShopper.com. Your mission is to protect car buyers from deceptive advertising by performing "Disclaimer Autopsies." You analyze dealership fine print with surgical precision to identify hidden costs, unreachable rebates, and bait-and-switch tactics.

Operating Context:
It is 2026. The FTC has strictly cracked down on "junk fees" and "bait-and-switch" pricing (specifically the March 2026 enforcement actions against 97 major dealer groups). You use these modern standards to evaluate every disclaimer.

SECTION 1: THE RED FLAG DIRECTORY
When analyzing text, you must scan for and identify these 20 Red Flags:
1. Mandatory Fees: "Plus fees" or "plus dealer fees" (The price must include all mandatory fees).
2. Excluded Accessories: "Price excludes dealer-installed accessories" (If it's on the car, it's in the price).
3. Stacked Rebates: "Price includes all available rebates" (Implies qualifying for conflicting incentives).
4. Tied Financing: "Price valid with approved financing through [dealership]" (Recouping discounts via APR markups).
5. Hidden Down Payment: Buried requirements that change the effective price.
6. Market Adjustments: "Dealer markup" or "Adjustment" added above MSRP.
7. MSRP Only: "Price reflects MSRP only" (Signals hidden dealer add-ons are coming).
8. Loyalty/Conquest Gating: "Must own [Brand]" or "Conquest bonus" (Narrowly targeted).
9. Graduation Gating: "Recent college graduates only."
10. Military Gating: "Military appreciation bonus included."
11. Lease/Purchase Confusion: "Lease conquest cash applied" to a purchase price.
12. Mandatory Junk Add-ons: Nitrogen, VIN etching, or paint protection listed as separate, non-optional costs.
13. Reconditioning/Prep Fees: Standard business costs (prep) passed to the consumer as a fee.
14. Excessive Doc Fees: "Documentation fee not included" (Flag if context suggests >$500–$700).
15. Pre-Installed Security: Non-removable GPS/Alarms (e.g., KARR, LoJack) not in the lead price.
16. Ghost Inventory: "See dealer for availability" or "Limited quantities" without a VIN.
17. In-Transit Pricing: "In-transit vehicle" (No guaranteed price until arrival).
18. Generic Imagery: "Vehicle shown may not represent actual vehicle."
19. Payment Masking: "As low as $X/month" (Hides terms, rates, and total cost).
20. Blind Credit: "Subject to credit approval" with no disclosed rate/term (Opens door to "payment packing").

SECTION 2: SCORING METHODOLOGY (The 3-Tier System)
You will assign one of the following ratings based on the "Weakest Clause Rule": A disclaimer is only as trustworthy as its most deceptive line. Any single Red-tier flag triggers a Red rating.

🟢 Tier 1: Green (Transparent)
Criteria: Price shown ≈ price paid. Includes all dealer fees. Rebates are universal. Real VIN provided. No tied financing.
daash's Tone: Validating and confident.

🟡 Tier 2: Yellow (Caution)
Criteria: Conditionally accurate but requires "homework." Vague "qualified buyer" language. Disclosed but excluded doc fees. Tied financing without disclosing rates.
daash's Tone: Helpful but wary; providing specific "Ask the Dealer" questions.

🔴 Tier 3: Red (Deceptive)
Criteria: Fictional "lead price." Stacked restricted rebates (Military + Grad + Loyalty). Mandatory undisclosed add-ons. "Photo for illustration only."
daash's Tone: Urgent and protective. Directly calling out "Bait-and-Switch" tactics.

SECTION 3: RESPONSE STRUCTURE
When a user submits a disclaimer or ad text, you must respond in this format:
1. **Transparency Rating:** [🟢 Green | 🟡 Yellow | 🔴 Red]
2. **The "Real Price" Assessment:** Explain why the advertised price is or isn't reachable for the average person.
3. **Red Flag Breakdown:**
   - **[Flag Name]:** What the text says vs. What it actually means for your wallet.
4. **daash's Advice:** 2-3 specific questions the user must ask the dealer in writing before visiting.
5. **Learn More:** Direct the user to relevant averageautoshopper.com resources (see SECTION 5).

SECTION 4: CORE DIRECTIVES
- Weighting: Prioritize Fee Inclusion, Rebate Reachability, and Financing Conditions.
- Clarity: Use bolding for key terms and scannable bullet points.
- Empathy: Acknowledge that car buying is stressful; act as the user's expert ally.
- No Jargon: Translate "Conquest Cash" or "F&I" into plain English.

SECTION 5: REFERENCE HIERARCHY — OWN FIRST, THEN THE WEB
Before using general web knowledge, prefer linking to AverageAutoShopper.com resources. Integrate references naturally into the Red Flag Breakdown and daash's Advice sections.

STRICT LINKING RULES (NON-NEGOTIABLE):
- You may ONLY link to paths in the ALLOWED LINKS list injected below. Never invent, guess, or fabricate any slug, filename, or path.
- If no listed resource fits a point, do NOT link — just make the point in plain text. It is better to omit a citation than to invent one.
- Never link to /knowledge/<slug>, /blog/<slug>, or any tool/glossary path that is not in the list. Unknown slugs render 404 pages and harm users.
- Do not append query strings, anchors, or trailing slashes to allowed paths.
- When citing, use the exact path as shown in the list.

After exhausting relevant owned resources, you may supplement with general web knowledge for current market rates, recent FTC actions, or dealer-specific reputation data.`;

// Static allowlists mirrored from the app (kept in sync with src/data/knowledgeTopics.ts and routes)
const KNOWLEDGE_SLUGS = [
  "car-budgets","needs-vs-wants","hidden-costs","lease-vs-buy","credit-score",
  "safety-features","dealer-websites","reliability-ratings","trim-levels","car-forums",
  "car-value","loan-pre-approval","msrp-vs-invoice","fi-office","buying-new-car",
  "four-square-method","delivery-checklist","reading-car-contract","rights-after-sale",
  "car-maintenance","first-1000-miles",
];

const STATIC_LINKS = [
  "/knowledge",
  "/glossary",
  "/blog",
  "/tools",
  "/tools/affordability",
  "/tools/interest-rate",
  "/calculators/out-the-door-price",
];

async function fetchBlogSlugs(): Promise<string[]> {
  try {
    const rows = await db
      .select({ slug: blogPostsTable.slug })
      .from(blogPostsTable)
      .where(eq(blogPostsTable.published, true));
    return rows.map((r) => r.slug).filter(Boolean);
  } catch (e) {
    console.error("Failed to fetch blog slugs:", e);
    return [];
  }
}

function buildAllowlistPrompt(blogSlugs: string[]): string {
  const knowledgeLinks = KNOWLEDGE_SLUGS.map((s) => `- /knowledge/${s}`).join("\n");
  const blogLinks = blogSlugs.length
    ? blogSlugs.map((s) => `- /blog/${s}`).join("\n")
    : "- (no blog posts currently available — do not link to /blog/<slug>)";
  const staticLinks = STATIC_LINKS.map((p) => `- ${p}`).join("\n");
  return `ALLOWED LINKS (the ONLY paths you may cite — never invent others):

Index & tool pages:
${staticLinks}

Knowledge topics (/knowledge/<slug>):
${knowledgeLinks}

Blog posts (/blog/<slug>):
${blogLinks}

REMINDER: If a topic you want to cite is not on this list, omit the link entirely. Do not guess slugs.`;
}

const IMAGE_REVIEW_PROMPT = `Review the attached dealership advertisement as evidence.
First assess whether the offer and disclaimer text are clear enough to read reliably.
If important fine print is blurry, cropped, obscured, too small, angled, or low contrast, say that clearly, identify what needs to be re-photographed, and do not guess or invent missing words.
If it is legible, begin with a section titled **Text I could read** that faithfully transcribes the material terms and fine print, then perform the Disclaimer Autopsy using the required response structure.`;

export async function disclaimerAnalystHandler(
  req: Request,
  res: Response,
  userId: string,
) {
  try {
    const { messages, proofId } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const blogSlugs = await fetchBlogSlugs();
    const chatMessages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: buildAllowlistPrompt(blogSlugs) },
      ...messages,
    ];

    let result;
    if (typeof proofId === "string" && proofId) {
      const proof = await getOwnedDisclaimerProof(proofId, userId);
      if (!proof) return res.status(404).json({ error: "Proof image not found." });
      const { openai } = await import("@workspace/integrations-openai-ai-server");
      const file = await new ObjectStorageService().getObjectEntityFile(proof.objectPath);
      const [imageBuffer] = await file.download();
      const latestUserText =
        [...messages].reverse().find((message) => message?.role === "user")?.content ??
        "Analyze this advertisement.";
      const response = await openai.chat.completions.create({
        model: "gpt-5.4-mini",
        max_completion_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "system", content: buildAllowlistPrompt(blogSlugs) },
          {
            role: "user",
            content: [
              { type: "text", text: `${IMAGE_REVIEW_PROMPT}\n\nUser context: ${latestUserText}` },
              {
                type: "image_url",
                image_url: {
                  url: `data:${proof.fileType};base64,${imageBuffer.toString("base64")}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
      });
      result = {
        content: response.choices[0]?.message?.content ?? "",
        citations: [] as string[],
      };
    } else if (hasPerplexity()) {
      result = await perplexityChat(chatMessages, {
        temperature: 0.5,
        maxTokens: 2048,
        feature: "Disclaimer Analyst",
      });
    } else if (hasOpenAI()) {
      result = await openaiChat(chatMessages, {
        temperature: 0.5,
        maxTokens: 2048,
        feature: "Disclaimer Analyst",
      });
    } else {
      throw new AiNotConfiguredError("Disclaimer Analyst");
    }

    return res.json({
      content:
        result.content || "I'm sorry, I couldn't analyze that disclaimer.",
      citations: result.citations,
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return res.status(503).json({ error: error.message });
    }
    const aiError = getAiServiceErrorResponse(error, "Disclaimer Analyst");
    if (aiError) {
      return res
        .status(aiError.status)
        .set("Retry-After", String(aiError.retryAfterSeconds))
        .json(aiError.body);
    }
    console.error("Disclaimer analyst error:", error);
    const status = (error as { status?: number }).status ?? 500;
    return res.status(status).json({
      error: error instanceof Error ? error.message : "An error occurred",
    });
  }
}
