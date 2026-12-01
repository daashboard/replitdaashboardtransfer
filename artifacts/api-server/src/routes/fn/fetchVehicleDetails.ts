import type { Request, Response } from "express";
import { z } from "zod";
import {
  AiNotConfiguredError,
  extractJson,
  getAiServiceErrorResponse,
  perplexityChat,
} from "../../lib/ai";

export const vehicleDetailsRequestSchema = z.object({
  listing_url: z
    .string()
    .trim()
    .max(2_048)
    .url()
    .refine((value) => {
      const protocol = new URL(value).protocol;
      return protocol === "http:" || protocol === "https:";
    }, "The listing URL must use HTTP or HTTPS."),
});

const missingValuePattern =
  /^(?:n\/?a|not (?:available|found|listed|provided)|unknown|null|none|-+)$/i;

const nullableText = z.preprocess(
  (value) => {
    if (value == null) return null;
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return !trimmed || missingValuePattern.test(trimmed) ? null : trimmed;
  },
  z.string().min(1).max(500).nullable().default(null),
);

const nullableModelYear = z.preprocess(
  (value) => {
    if (value == null || value === "") return null;
    if (typeof value === "string" && /^\d{4}$/.test(value.trim())) {
      return Number(value.trim());
    }
    return value;
  },
  z.number().int().min(1886).max(2100).nullable().default(null),
);

export const vehicleDetailsSchema = z.object({
  model_year: nullableModelYear,
  make: nullableText,
  model: nullableText,
  trim: nullableText,
  stock_number: nullableText,
  vin: z.string().trim().min(1).max(32).nullable().default(null),
  exterior_color: nullableText,
  interior_color: nullableText,
  drivetrain: nullableText,
  transmission: nullableText,
  engine: nullableText,
  fuel_efficiency: nullableText,
  dealership_name: nullableText,
  dealership_address: nullableText,
  dealership_city: nullableText,
  dealership_state: nullableText,
  sales_phone: nullableText,
});

export function buildVehicleDetailsPrompt(listingUrl: string) {
  return `Open and inspect this exact dealership vehicle-detail page:
${listingUrl}

Your task is to extract listing-specific vehicle and dealership facts despite differences in dealer website layout.

SEARCH THE PAGE IN THIS ORDER:
1. Structured data embedded in the page, especially JSON-LD using schema.org Vehicle, Car, Product, Offer, AutoDealer, or LocalBusiness.
2. The listing title, primary vehicle summary, VIN/stock badges, price area, and visible specification tables.
3. Tabs, accordions, "Vehicle Details", "Specifications", "Features", "Basic Info", "Dealer Info", contact cards, and footer contact details.
4. Page metadata and scripts containing the listing's vehicle record when the same values are also tied to this exact URL, VIN, or stock number.

RECONCILE VALUES CAREFULLY:
- Only use facts for the vehicle on this exact listing. Ignore related inventory, recommendations, ads, generic model information, search results, and other vehicles.
- Prefer a VIN- or stock-number-specific value over generic page copy. Prefer structured listing data and labeled specification rows over marketing prose.
- If sources on the page conflict and cannot be resolved, return null for that field.
- Do not infer trim, drivetrain, transmission, engine, colors, or fuel economy from the year/make/model alone.
- You may split an explicitly displayed year/make/model/trim title into fields. Keep model names intact and put edition/package text in trim only when the page identifies it that way.
- Preserve the dealer's wording for colors, drivetrain, transmission, and engine, while removing labels such as "Exterior Color:".
- For fuel_efficiency, capture the displayed city/highway/combined MPG or MPGe and include the units. Do not substitute EPA data from another source.
- For dealership location, use the selling dealer shown on the listing, not a shopper location, delivery destination, manufacturer headquarters, or a different branch.
- dealership_address is the street address only. Split city and two-letter state abbreviation into dealership_city and dealership_state when the page provides them.
- sales_phone should be the listing/dealership sales number, not a service, parts, fax, or tracking number.
- If the exact page is blocked or unavailable, use an indexed copy only when it clearly identifies this exact URL and the same VIN or stock number. Otherwise return null values.
- Never use "Not Found", "N/A", "unknown", empty strings, estimates, or explanations as field values. Use null.

Return ONLY one valid JSON object with exactly these fields and no markdown:
{
  "model_year": number or null,
  "make": string or null,
  "model": string or null,
  "trim": string or null,
  "stock_number": string or null,
  "vin": string or null,
  "exterior_color": string or null,
  "interior_color": string or null,
  "drivetrain": string or null,
  "transmission": string or null,
  "engine": string or null,
  "fuel_efficiency": string or null,
  "dealership_name": string or null,
  "dealership_address": string or null,
  "dealership_city": string or null,
  "dealership_state": string or null,
  "sales_phone": string or null
}`;
}

export async function fetchVehicleDetailsHandler(req: Request, res: Response) {
  const request = vehicleDetailsRequestSchema.safeParse(req.body);
  if (!request.success) {
    return res.status(400).json({
      error: request.error.issues[0]?.message ?? "Enter a valid dealer listing URL.",
    });
  }

  const listingUrl = request.data.listing_url;
  const prompt = buildVehicleDetailsPrompt(listingUrl);

  try {
    const result = await perplexityChat(
      [
        {
          role: "system",
          content:
            "You are a precise vehicle-listing extraction engine. Dealer sites vary widely, so inspect structured data, visible specifications, metadata, and listing-linked page records. Use only evidence tied to the exact vehicle-detail URL. Never fill gaps with general automotive knowledge. Return only the requested JSON object.",
        },
        { role: "user", content: prompt },
      ],
      {
        feature: "Vehicle Details Autofill",
        temperature: 0,
        maxTokens: 1_600,
      },
    );

    const details = vehicleDetailsSchema.parse(extractJson(result.content));
    return res.json({ details, citations: result.citations });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return res.status(503).json({ error: error.message });
    }

    const aiError = getAiServiceErrorResponse(error, "Vehicle Details Autofill");
    if (aiError) {
      return res
        .status(aiError.status)
        .set("Retry-After", String(aiError.retryAfterSeconds))
        .json(aiError.body);
    }

    if (error instanceof z.ZodError) {
      req.log.warn({ issues: error.issues }, "Vehicle details response was invalid");
      return res.status(422).json({
        error: "We couldn't read reliable vehicle details from that listing.",
      });
    }

    req.log.error(error, "Vehicle details autofill failed");
    return res.status(502).json({
      error: "Vehicle details could not be retrieved from that listing.",
    });
  }
}