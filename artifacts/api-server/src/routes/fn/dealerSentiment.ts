/**
 * Dealer Sentiment — aggregates dealership ratings and review snippets from
 * across the web via Perplexity search, with a keyword-based safety net that
 * re-buckets miscategorised reviews.
 */
import type { Request, Response } from "express";
import {
  hasPerplexity,
  perplexityChat,
  extractJson,
  AiNotConfiguredError,
  getAiServiceErrorResponse,
} from "../../lib/ai";

const SYSTEM_PROMPT = `You are a dealership reputation analyst. Given a dealership name and location, provide a structured JSON analysis of their online reputation.

You MUST return valid JSON with this exact structure:
{
  "overall_rating": <number 1-5, weighted average across all platforms found>,
  "platform_ratings": [
    {"name": "<platform name e.g. Google, Yelp, DealerRater, Cars.com, AutoTrader, Edmunds, CarEdge, KBB, Facebook>", "rating": <number 1-5>, "review_count": <number or null>}
  ],
  "positive_reviews": [
    {"text": "<snippet>", "source": "<platform name>", "summary": "<one line summary>", "date": "<approximate date e.g. Jan 2025 or 2024>", "sentiment_score": <integer -2 to +2>, "star_rating": <number 1-5 or null>}
  ],
  "negative_reviews": [
    {"text": "<snippet>", "source": "<platform name>", "summary": "<one line summary>", "date": "<approximate date>", "sentiment_score": <integer -2 to +2>, "star_rating": <number 1-5 or null>}
  ]
}

Rules:
- Search broadly for real ratings across Google, Yelp, DealerRater, Cars.com, AutoTrader, Edmunds, CarEdge, KBB, Facebook, and BBB.
- ONLY include a platform in platform_ratings if you find an actual numeric star rating (1-5). Do not include platforms with no rating.
- You MUST include AT LEAST 3 platforms in platform_ratings — if a primary platform like Cars.com has no rating, substitute with Yelp, DealerRater, KBB, or Facebook.
- Always include the platform name in source for each review snippet so the user can trace it.
- The overall_rating must be the weighted average of platforms in platform_ratings.

SENTIMENT SCORING (apply to EVERY review before bucketing):
- +2 = strongly positive: recommends the dealer, praises staff by name, "best experience", "highly recommend", "wonderful", "fantastic", "will buy from again". These belong ONLY in positive_reviews.
- +1 = mildly positive: overall satisfied with small caveats.
-  0 = neutral / mixed: no clear lean. Do NOT put in either bucket — skip it and find a different review.
- -1 = mildly negative: real dissatisfaction with the dealer.
- -2 = strongly negative: warning to other buyers, fraud/deception claims, "scam", "avoid", "worst", "lied", "ripped off". These belong ONLY in negative_reviews.

BUCKETING RULES (CRITICAL):
- positive_reviews MUST only contain reviews with sentiment_score >= +1 AND (star_rating is null OR star_rating >= 4).
- negative_reviews MUST only contain reviews with sentiment_score <= -1 AND (star_rating is null OR star_rating <= 2).
- If a review starts with "I would recommend", "wonderful experience", "great", "amazing", or similar praise — it is POSITIVE, never negative. This is the most common mistake — do not make it.
- If a review contains complaint keywords (beware, avoid, scam, dishonest, lied, worst, terrible, rip-off, bait and switch, hidden fees, pressured) with no counter-praise — it is NEGATIVE.
- A review that says "I personally would recommend this dealership" is POSITIVE. It cannot appear under negative_reviews under any circumstances.
- If you cannot find 3 genuinely negative reviews, return fewer (even zero). Do NOT pad negative_reviews with neutral or positive text.
- If you cannot find 3 genuinely positive reviews, return fewer. Do NOT pad positive_reviews with negative text.

Before returning, re-read each review snippet and verify its sentiment_score matches the bucket. If any review is in the wrong bucket, move it or drop it.

- Each review snippet should be a real, attributed quote from a customer review.
- Every review snippet MUST include a non-empty "date" field. If the exact date is unavailable, use the closest approximate value you can verify such as "Jan 2025", "2025", or "Recent". Never omit the date field.
- If a platform has no rating, set it to null.
- Return ONLY the JSON object, no other text.`;

const normalizeReviewDate = (value: unknown) => {
  if (typeof value === "string" && value.trim()) return value.trim();
  return "Date unavailable";
};

// Lightweight sentiment classifier — safety net for miscategorised reviews.
const POSITIVE_HINTS = [
  "recommend", "wonderful", "great experience", "excellent", "amazing",
  "fantastic", "awesome", "best experience", "highly recommend", "loved",
  "professional", "smooth process", "no pressure", "honest", "transparent",
  "top notch", "top-notch", "friendly", "helpful staff", "would buy again",
  "5 stars", "five stars", "happy with", "pleased", "outstanding",
  "great customer service", "excellent customer service", "good customer service",
  "amazing customer service", "customer service is top", "customer service was top",
  "customer service is too", "customer service was too", "above and beyond",
  "stress free", "stress-free", "hassle free", "hassle-free", "easy process",
  "smooth experience", "seamless", "quick process", "fast process",
  "fair price", "fair prices", "great deal", "great deals", "competitive pricing",
  "no haggle", "no haggling", "straightforward", "upfront", "transparent pricing",
  "knowledgeable", "patient", "not pushy", "no pressure", "low pressure",
  "accommodating", "flexible", "courteous", "respectful", "responsive",
  "went above", "extra mile", "pleasure to work with", "pleasure doing business",
  "highly satisfied", "very satisfied", "definitely recommend", "strongly recommend",
  "would buy again", "will return", "come back", "clean facility", "nice showroom",
  "trustworthy", "integrity", "genuine", "sincere", "helpful", "kind",
];
const NEGATIVE_HINTS = [
  "beware", "avoid", "scam", "scammed", "dishonest", "lied", "liar",
  "worst", "terrible", "horrible", "rip-off", "ripoff", "ripped off",
  "bait and switch", "bait-and-switch", "hidden fees", "pressured",
  "high pressure", "high-pressure", "rude", "shady", "sketchy", "fraud",
  "deceptive", "never again", "waste of time", "disappointed", "unethical",
  "faulty", "broken promise", "would not recommend", "do not recommend",
  "wouldn't recommend", "run away", "not happy", "unhappy",
  "poor service", "bad experience", "bad customer service", "poor customer service",
  "overcharged", "overcharge", "misleading", "false advertising",
  "unprofessional", "wasted my time", "pushed into", "forced to",
  "did not deliver", "failed to", "problem after problem",
  "buyer beware", "stay away", "look elsewhere", "not satisfied", "unsatisfied",
  "long wait", "hours waiting", "ignored", "dismissive", "arrogant",
  "condescending", "slow", "unresponsive", "ghosted", "never called back",
  "changed the price", "price changed", "added fees", "unexpected fees",
  "refused to honor", "would not honor", "didn't honor", "not honoring",
  "overpriced", "charged more", "more than quoted", "different price",
];

const POSITIVE_PATTERNS = [
  /\b(?:top|too|to)\s*(?:notch|knotch|knottch)\b/i,
  /\bcustomer service\b.{0,30}\b(?:top|too|to)\s*(?:notch|knotch|knottch)\b/i,
  /\b(?:top|too|to)\s*(?:notch|knotch|knottch)\b.{0,30}\bcustomer service\b/i,
  /\b(?:great|good|excellent|amazing|fantastic|wonderful|outstanding)\b.{0,35}\b(?:service|staff|sales|experience|process)\b/i,
  /\b(?:service|staff|sales|experience|process)\b.{0,35}\b(?:great|good|excellent|amazing|fantastic|wonderful|outstanding)\b/i,
  /\b(?:definitely|strongly|highly)\s+recommend/i,
  /\bpleasure\b.{0,25}\b(?:work|business|deal)\b/i,
  /\bmade\b.{0,15}\b(?:easy|simple|smooth|seamless)\b/i,
  /\b(?:stress|hassle)[\s-]?free\b.{0,30}\b(?:experience|process|purchase|buy)\b/i,
  /\b(?:experience|process|purchase|buy)\b.{0,30}\b(?:stress|hassle)[\s-]?free\b/i,
  /\b(?:no|low)\s+pressure\b.{0,35}\b(?:sales|staff|team|environment)\b/i,
];

const NEGATIVE_PATTERNS = [
  /\b(?:do not|don['’]?t|would not|wouldn['’]?t)\s+recommend\b/i,
  /\b(?:bait\s*(?:and|&)\s*switch|hidden\s+fees?|ripp?ed\s+off|run\s+away)\b/i,
  /\b(?:not|never)\s+(?:happy|satisfied|pleased)\b/i,
  /\bwasted\s+(?:my\s+)?(?:time|money)\b/i,
  /\b(?:price|cost|fee)\s+(?:changed|increased|went\s+up|higher|more)\b/i,
];

const scoreText = (text: string): number => {
  const t = text.toLowerCase();
  let pos = 0;
  let neg = 0;
  for (const w of POSITIVE_HINTS) if (t.includes(w)) pos++;
  for (const w of NEGATIVE_HINTS) if (t.includes(w)) neg++;
  for (const pattern of POSITIVE_PATTERNS) if (pattern.test(text)) pos += 2;
  for (const pattern of NEGATIVE_PATTERNS) if (pattern.test(text)) neg += 2;
  return pos - neg;
};

interface NormalizedReview {
  text: string;
  source: string;
  summary: string;
  date: string;
  sentiment_score: number | null;
  star_rating: number | null;
}

const normalizeReviews = (reviews: unknown): NormalizedReview[] => {
  if (!Array.isArray(reviews)) return [];

  return reviews
    .filter(Boolean)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((review: any) => ({
      text: typeof review?.text === "string" ? review.text : "",
      source: typeof review?.source === "string" ? review.source : "Unknown source",
      summary: typeof review?.summary === "string" ? review.summary : "",
      date: normalizeReviewDate(review?.date),
      sentiment_score: typeof review?.sentiment_score === "number" ? review.sentiment_score : null,
      star_rating: typeof review?.star_rating === "number" ? review.star_rating : null,
    }))
    .filter((review) => review.text);
};

// Move miscategorised reviews to the correct bucket or drop ambiguous ones.
const rebalanceBuckets = (
  positives: NormalizedReview[],
  negatives: NormalizedReview[],
) => {
  const outPos: NormalizedReview[] = [];
  const outNeg: NormalizedReview[] = [];

  const classify = (r: NormalizedReview): "pos" | "neg" | "neutral" => {
    const modelScore = r.sentiment_score;
    const star = r.star_rating;
    const keyword = scoreText(r.text);

    if (keyword >= 2) return "pos";
    if (keyword <= -2) return "neg";

    if (star !== null) {
      if (star >= 4) return "pos";
      if (star <= 2) return "neg";
      return "neutral";
    }

    if (keyword > 0) return "pos";
    if (keyword < 0) return "neg";

    if (modelScore !== null) {
      if (modelScore >= 1) return "pos";
      if (modelScore <= -1) return "neg";
    }

    return "neutral";
  };

  for (const r of positives) {
    const c = classify(r);
    if (c === "pos") outPos.push(r);
    else if (c === "neg") outNeg.push(r);
  }
  for (const r of negatives) {
    const c = classify(r);
    if (c === "neg") outNeg.push(r);
    else if (c === "pos") outPos.push(r);
  }

  return { positives: outPos, negatives: outNeg };
};

export async function dealerSentimentHandler(req: Request, res: Response) {
  try {
    const { dealership_name, dealership_location } = req.body ?? {};

    if (!dealership_name) {
      return res.status(400).json({ error: "Dealership name is required" });
    }

    if (!hasPerplexity()) {
      throw new AiNotConfiguredError("Dealer Sentiment");
    }

    const year = new Date().getFullYear();
    const searchQuery = dealership_location
      ? `${dealership_name} ${dealership_location} dealership reviews star ratings site:google.com OR site:yelp.com OR site:dealerrater.com OR site:cars.com OR site:kbb.com OR site:edmunds.com ${year - 1} ${year}`
      : `${dealership_name} dealership reviews star ratings site:google.com OR site:yelp.com OR site:dealerrater.com OR site:cars.com OR site:kbb.com OR site:edmunds.com ${year - 1} ${year}`;

    const { content, citations } = await perplexityChat(
      [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Analyze the online reputation of this dealership: "${dealership_name}"${dealership_location ? ` located in ${dealership_location}` : ""}. Use this search context: ${searchQuery}. Search for ratings and customer reviews across Google, Yelp, DealerRater, Cars.com, KBB, Edmunds, AutoTrader, CarEdge, Facebook, and BBB. Find 3 positive and 3 negative review snippets, and include a non-empty approximate date for every review. If an exact month is unavailable, use the year or "Recent", but never omit the date field.`,
        },
      ],
      { temperature: 0.1, feature: "Dealer Sentiment" },
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parsed = extractJson(content) as any;

    const rawPositives = normalizeReviews(parsed?.positive_reviews);
    const rawNegatives = normalizeReviews(parsed?.negative_reviews);
    const { positives, negatives } = rebalanceBuckets(rawPositives, rawNegatives);

    return res.json({
      ...parsed,
      positive_reviews: positives,
      negative_reviews: negatives,
      citations,
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return res.status(503).json({ error: error.message });
    }
    const aiError = getAiServiceErrorResponse(error, "Dealer Sentiment");
    if (aiError) {
      return res
        .status(aiError.status)
        .set("Retry-After", String(aiError.retryAfterSeconds))
        .json(aiError.body);
    }
    console.error("Dealer sentiment error:", error);
    const status = (error as { status?: number }).status ?? 500;
    return res.status(status).json({
      error: error instanceof Error ? error.message : "Analysis failed",
    });
  }
}
