/**
 * Edge function replacements — Express routes that replace Supabase edge functions.
 * AI-powered routes report a clear configuration error when their integrations
 * are unavailable; metadata and content-management routes validate their own
 * external inputs and dependencies.
 */
import { Router, type Request, type Response } from "express";
import { createClerkClient, getAuth } from "@clerk/express";
import type Stripe from "stripe";
import { and, eq } from "drizzle-orm";
import { db, purchasesTable } from "@workspace/db";
import { daashChatHandler } from "./fn/daashChat";
import { disclaimerAnalystHandler } from "./fn/disclaimerAnalyst";
import { vinPriceTrackerHandler } from "./fn/vinPriceTracker";
import { dealerSentimentHandler } from "./fn/dealerSentiment";
import { vehicleIncentivesHandler } from "./fn/vehicleIncentives";
import { blogMetadataHandler } from "./fn/blogMetadata";
import { fetchVehicleDetailsHandler } from "./fn/fetchVehicleDetails";
import { createVehicleProfileHandler } from "./fn/vehicleProfiles";
import {
  claimDealRoomWorksheet,
  deleteDealRoomWorksheet,
  extractDealRoomWorksheet,
  listDealRoomWorksheets,
  requestDealRoomWorksheet,
} from "./fn/dealRoomDocuments";
import { ignitionProgressHandler } from "./fn/ignitionProgress";
import {
  createDisclaimerProof,
  deleteDisclaimerProof,
  requestDisclaimerProofUpload,
  serveDisclaimerProof,
} from "./fn/disclaimerProofs";
import { getUncachableStripeClient } from "../stripeClient";
import { fulfillCheckoutSession } from "../stripeWebhookFulfillment";
import {
  resolveTikTokLinksHandler,
  youtubeMetadataHandler,
} from "./fn/mediaMetadata";

const router = Router();

// POST /api/fn/blog-metadata
router.post("/blog-metadata", blogMetadataHandler);

function requireAuth(req: Request, res: Response): string | null {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return auth.userId;
}

type LifetimeAccessOffer = {
  priceId: string;
  unitAmount: number;
  currency: string;
};

/**
 * The Stripe product metadata is the server-owned allowlist. Requiring exactly
 * one tagged product and its active, one-time default price fails closed if the
 * product catalog is misconfigured.
 */
async function getLifetimeAccessOffer(stripe: Stripe): Promise<LifetimeAccessOffer> {
  const products = await stripe.products.search({
    query: "metadata['type']:'lifetime_access' AND active:'true'",
    limit: 2,
  });
  if (products.data.length !== 1) {
    throw new Error("Expected exactly one active Stripe product tagged lifetime_access.");
  }
  const product = products.data[0];
  const priceId =
    typeof product.default_price === "string"
      ? product.default_price
      : product.default_price?.id;
  if (!priceId) throw new Error("The lifetime access product has no default Stripe price.");

  const price = await stripe.prices.retrieve(priceId);
  if (
    price.product !== product.id ||
    !price.active ||
    price.type !== "one_time" ||
    price.unit_amount === null ||
    price.unit_amount <= 0
  ) {
    throw new Error("The default lifetime access price is invalid.");
  }
  return { priceId: price.id, unitAmount: price.unit_amount, currency: price.currency };
}

async function sessionContainsLifetimeOffer(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
): Promise<boolean> {
  const offer = await getLifetimeAccessOffer(stripe);
  return (session.line_items?.data ?? []).some(
    (item: { price?: { id: string } | null }) => item.price?.id === offer.priceId,
  );
}

// GET /api/fn/lifetime-price
router.get("/lifetime-price", async (_req: Request, res: Response) => {
  try {
    const offer = await getLifetimeAccessOffer(await getUncachableStripeClient());
    res.setHeader("Cache-Control", "no-store");
    return res.json({ ...offer, amount: offer.unitAmount / 100 });
  } catch (err) {
    console.error("Unable to load lifetime access price from Stripe:", err);
    return res.status(503).json({ error: "The lifetime access price is temporarily unavailable." });
  }
});

// POST /api/fn/update-profile
router.post("/update-profile", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const firstName = typeof req.body?.firstName === "string"
    ? req.body.firstName.trim()
    : null;
  const lastName = typeof req.body?.lastName === "string"
    ? req.body.lastName.trim()
    : null;

  if (firstName === null || lastName === null) {
    return res.status(400).json({ error: "First name and last name must be text values." });
  }
  if (firstName.length > 100 || lastName.length > 100) {
    return res.status(400).json({ error: "Names must be 100 characters or fewer." });
  }

  try {
    const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    const updatedUser = await clerk.users.updateUser(userId, {
      firstName: firstName || null,
      lastName: lastName || null,
    });
    return res.json({
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
    });
  } catch (error) {
    console.error("Unable to update Clerk user profile:", error);
    return res.status(502).json({ error: "We couldn't update your name. Please try again." });
  }
});

// POST /api/fn/daash-chat
router.post("/daash-chat", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await daashChatHandler(req, res, userId);
});

// POST /api/fn/daash-disclaimer-analyst
router.post("/daash-disclaimer-analyst", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await disclaimerAnalystHandler(req, res, userId);
});

router.post("/disclaimer-proofs", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await createDisclaimerProof(req, res, userId);
});

router.post("/disclaimer-proofs/request-upload", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await requestDisclaimerProofUpload(req, res, userId);
});

router.post("/deal-room-worksheets/request-upload", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await requestDealRoomWorksheet(req, res, userId);
});

router.post("/deal-room-worksheets/claim-upload", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await claimDealRoomWorksheet(req, res, userId);
});

router.post("/deal-room-worksheets/extract", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await extractDealRoomWorksheet(req, res, userId);
});

router.post("/deal-room-worksheets/delete", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await deleteDealRoomWorksheet(req, res, userId);
});

router.post("/deal-room-worksheets/list", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await listDealRoomWorksheets(req, res, userId);
});

router.get("/disclaimer-proofs/:proofId/file", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await serveDisclaimerProof(req, res, userId);
});

router.delete("/disclaimer-proofs/:proofId", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await deleteDisclaimerProof(req, res, userId);
});

// POST /api/fn/vehicle-incentives
router.post("/vehicle-incentives", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await vehicleIncentivesHandler(req, res);
});

// POST /api/fn/vin-price-tracker
router.post("/vin-price-tracker", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await vinPriceTrackerHandler(req, res, userId);
});

// POST /api/fn/dealer-sentiment
router.post("/dealer-sentiment", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await dealerSentimentHandler(req, res);
});

// POST /api/fn/fetch-vehicle-details
router.post("/fetch-vehicle-details", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await fetchVehicleDetailsHandler(req, res);
});

// POST /api/fn/create-vehicle-profile
router.post("/create-vehicle-profile", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await createVehicleProfileHandler(req, res, userId);
});

// POST /api/fn/ignition-progress
router.post("/ignition-progress", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await ignitionProgressHandler(req, res, userId);
});

// POST /api/fn/youtube-metadata
router.post("/youtube-metadata", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  await youtubeMetadataHandler(req, res);
});

// POST /api/fn/resolve-tiktok-links
router.post("/resolve-tiktok-links", async (req: Request, res: Response) => {
  await resolveTikTokLinksHandler(req, res);
});

// POST /api/fn/create-payment
router.post("/create-payment", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  try {
    const existingPurchase = await db
      .select({ id: purchasesTable.id })
      .from(purchasesTable)
      .where(and(eq(purchasesTable.userId, userId), eq(purchasesTable.status, "completed")))
      .limit(1);
    if (existingPurchase.length > 0) return res.json({ alreadyEntitled: true });

    const stripe = await getUncachableStripeClient();
    const offer = await getLifetimeAccessOffer(stripe);
    const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    const user = await clerk.users.getUser(userId);
    const email = user.primaryEmailAddress?.emailAddress;
    const customers = await stripe.customers.search({
      query: `metadata['userId']:'${userId}'`,
      limit: 2,
    });
    if (customers.data.length > 1) {
      throw new Error("Multiple Stripe customers are associated with this account.");
    }
    const customerId = customers.data[0]?.id ?? (
      await stripe.customers.create({
        ...(email ? { email } : {}),
        metadata: { userId },
      })
    ).id;

    const domain = process.env.REPLIT_DOMAINS?.split(",")[0] ?? req.hostname;
    const protocol = domain.includes("localhost") ? "http" : "https";
    const session = await stripe.checkout.sessions.create(
      {
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [{ price: offer.priceId, quantity: 1 }],
        mode: "payment",
        success_url: `${protocol}://${domain}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${protocol}://${domain}/upgrade`,
        metadata: { userId },
      },
      { idempotencyKey: `checkout_create_${userId}` },
    );
    if (!session.url) throw new Error("Stripe did not provide a checkout URL.");
    return res.json({ url: session.url });
  } catch (err) {
    console.error("create-payment error:", err);
    return res.status(500).json({ error: "Failed to create payment session" });
  }
});

// POST /api/fn/verify-payment
router.post("/verify-payment", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;
  const sessionId = typeof req.body?.session_id === "string" ? req.body.session_id : "";
  if (!sessionId) return res.status(400).json({ error: "session_id is required" });
  try {
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
    if (session.payment_status !== "paid") {
      return res.json({ success: false, message: "Payment not yet completed" });
    }
    if (session.metadata?.userId !== userId) {
      return res.status(403).json({ error: "Session does not belong to this account" });
    }
    if (!(await sessionContainsLifetimeOffer(stripe, session))) {
      return res.status(400).json({ error: "Session does not contain a valid lifetime-access item" });
    }
    await fulfillCheckoutSession({
      id: session.id,
      payment_status: session.payment_status,
      payment_intent: session.payment_intent as string | { id: string } | null,
      metadata: session.metadata,
      amount_total: session.amount_total,
      currency: session.currency,
    });
    return res.json({ success: true });
  } catch (err) {
    console.error("verify-payment error:", err);
    return res.status(500).json({ error: "Failed to verify payment" });
  }
});

export default router;
