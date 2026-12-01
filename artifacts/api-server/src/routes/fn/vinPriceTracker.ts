/**
 * VIN Price Tracker — scrapes a dealer listing URL via Perplexity web search
 * and records the captured pricing to `vin_price_captures`.
 */
import type { Request, Response } from "express";
import { db, vehicleProfilesTable, vinPriceCapturesTable } from "@workspace/db";
import { and, eq, desc, isNotNull } from "drizzle-orm";
import {
  hasPerplexity,
  perplexityChat,
  extractJson,
  AiNotConfiguredError,
  AiServiceError,
  getAiServiceErrorResponse,
} from "../../lib/ai";

interface ScrapeResult {
  listing_url: string | null;
  msrp: number | null;
  rebates_total: number | null;
  discounts_total: number | null;
  selling_price: number | null;
  disclaimer_text: string | null;
  price_breakdown: Record<string, unknown>;
  is_listed: boolean;
}

async function scrapeDealerListing(listingUrl: string): Promise<ScrapeResult> {
  const prompt = `Visit this exact dealer listing page: ${listingUrl}

Extract pricing details for the vehicle on this page. Return ONLY valid JSON in this format:
{
  "is_listed": true/false,
  "listing_url": "${listingUrl}",
  "msrp": number or null,
  "selling_price": number or null,
  "rebates": [{"name": "rebate name", "amount": number}],
  "discounts": [{"name": "discount name", "amount": number}],
  "disclaimer_text": "any disclaimer or fine print text found on the listing",
  "other_fees": [{"name": "fee name", "amount": number}]
}

CRITICAL RULES for is_listed:
- Set is_listed = true if the page loads and shows ANY vehicle information (title, photos, specs, or pricing), even if some prices are missing or behind a "call for price" / "unlock pricing" prompt.
- Only set is_listed = false if the page clearly returns a 404, "vehicle sold", "no longer available", redirect to inventory search, or an error page.
- If you cannot determine pricing but the listing page still exists, keep is_listed = true and set price fields to null.
- Never guess is_listed = false just because you can't extract a number.

Return ONLY the JSON object, no markdown, no commentary.`;

  let content = "";
  let citations: string[] = [];
  try {
    const result = await perplexityChat(
      [
        {
          role: "system",
          content:
            "You are a vehicle pricing researcher. Return only valid JSON. Visit the provided dealer listing URL directly. Default to is_listed=true unless the page is clearly gone (404, sold, redirected).",
        },
        { role: "user", content: prompt },
      ],
      { temperature: 0.1, feature: "VIN Price Tracker" },
    );
    content = result.content;
    citations = result.citations;
  } catch (e) {
    if (e instanceof AiNotConfiguredError || e instanceof AiServiceError) throw e;
    console.error("Perplexity scrape error:", e);
    return {
      listing_url: listingUrl, msrp: null, rebates_total: null,
      discounts_total: null, selling_price: null, disclaimer_text: null,
      price_breakdown: {}, is_listed: true,
    };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parsed = extractJson(content) as any;
    const rebates = parsed.rebates || [];
    const discounts = parsed.discounts || [];
    const rebatesTotal = rebates.reduce(
      (sum: number, r: { amount: number }) => sum + (r.amount || 0), 0);
    const discountsTotal = discounts.reduce(
      (sum: number, d: { amount: number }) => sum + (d.amount || 0), 0);

    return {
      listing_url: listingUrl,
      msrp: parsed.msrp || null,
      rebates_total: rebatesTotal || null,
      discounts_total: discountsTotal || null,
      selling_price: parsed.selling_price || null,
      disclaimer_text: parsed.disclaimer_text || null,
      price_breakdown: {
        msrp: parsed.msrp,
        rebates,
        discounts,
        other_fees: parsed.other_fees || [],
        selling_price: parsed.selling_price,
        citations,
      },
      is_listed: parsed.is_listed === false ? false : true,
    };
  } catch (e) {
    console.error("Failed to parse Perplexity response:", e, content);
    return {
      listing_url: listingUrl, msrp: null, rebates_total: null,
      discounts_total: null, selling_price: null, disclaimer_text: content,
      price_breakdown: { raw_response: content }, is_listed: true,
    };
  }
}

export async function vinPriceTrackerHandler(
  req: Request,
  res: Response,
  userId: string,
) {
  try {
    if (!hasPerplexity()) {
      throw new AiNotConfiguredError("VIN Price Tracker");
    }

    const vehicleProfileId: string | null =
      req.body?.vehicle_profile_id || null;
    const isManualSearch = !!vehicleProfileId;

    let vehicles;
    if (vehicleProfileId) {
      // Manual search — verify the profile belongs to the caller.
      vehicles = await db
        .select()
        .from(vehicleProfilesTable)
        .where(
          and(
            eq(vehicleProfilesTable.id, vehicleProfileId),
            eq(vehicleProfilesTable.userId, userId),
            isNotNull(vehicleProfilesTable.listingUrl),
          ),
        )
        .limit(1);
      if (vehicles.length === 0) {
        return res
          .status(404)
          .json({ error: "Vehicle not found or listing URL missing" });
      }
    } else {
      // Batch run — all of the caller's tracked vehicles with a listing URL.
      vehicles = await db
        .select()
        .from(vehicleProfilesTable)
        .where(
          and(
            eq(vehicleProfilesTable.userId, userId),
            eq(vehicleProfilesTable.vinTrackingEnabled, true),
            isNotNull(vehicleProfilesTable.listingUrl),
          ),
        );
    }

    console.log(`Processing ${vehicles.length} vehicles for VIN price tracking`);

    const results = [];
    for (const vehicle of vehicles) {
      if (!vehicle.listingUrl) continue;

      const lastCapture = await db
        .select({ isListed: vinPriceCapturesTable.isListed })
        .from(vinPriceCapturesTable)
        .where(eq(vinPriceCapturesTable.vehicleProfileId, vehicle.id))
        .orderBy(desc(vinPriceCapturesTable.capturedAt))
        .limit(1);

      if (!isManualSearch && lastCapture[0] && !lastCapture[0].isListed) {
        await db
          .update(vehicleProfilesTable)
          .set({ vinTrackingEnabled: false })
          .where(eq(vehicleProfilesTable.id, vehicle.id));
        continue;
      }

      const priceData = await scrapeDealerListing(vehicle.listingUrl);

      try {
        await db.insert(vinPriceCapturesTable).values({
          vehicleProfileId: vehicle.id,
          vin: vehicle.vin || "N/A",
          listingUrl: priceData.listing_url,
          msrp: priceData.msrp,
          rebatesTotal: priceData.rebates_total,
          discountsTotal: priceData.discounts_total,
          sellingPrice: priceData.selling_price,
          disclaimerText: priceData.disclaimer_text,
          priceBreakdown: priceData.price_breakdown,
          isListed: priceData.is_listed,
          capturedAt: new Date(),
        });
        results.push({ vehicle_id: vehicle.id, ...priceData });
      } catch (insertError) {
        console.error(
          `Error inserting capture for vehicle ${vehicle.id}:`,
          insertError,
        );
      }

      if (!priceData.is_listed) {
        await db
          .update(vehicleProfilesTable)
          .set({ vinTrackingEnabled: false })
          .where(eq(vehicleProfilesTable.id, vehicle.id));
      }
    }

    return res.json({ processed: vehicles.length, results });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return res.status(503).json({ error: error.message });
    }
    const aiError = getAiServiceErrorResponse(error, "VIN Price Tracker");
    if (aiError) {
      return res
        .status(aiError.status)
        .set("Retry-After", String(aiError.retryAfterSeconds))
        .json(aiError.body);
    }
    console.error("VIN price tracker error:", error);
    const status = (error as { status?: number }).status ?? 500;
    return res.status(status).json({
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
