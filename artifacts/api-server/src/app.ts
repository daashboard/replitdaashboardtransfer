import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";
import { getUncachableStripeClient } from "./stripeClient";
import { fulfillCheckoutSession } from "./stripeWebhookFulfillment";
import { WebhookHandlers } from "./webhookHandlers";

const app: Express = express();
app.disable("etag");

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Clerk proxy must come before body parsers
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// This must precede express.json(): Stripe signs the precise raw request bytes.
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const header = req.headers["stripe-signature"];
    if (!header) return res.status(400).json({ error: "Missing stripe-signature header" });

    try {
      const signature = Array.isArray(header) ? header[0] : header;
      const payload = req.body as Buffer;
      await WebhookHandlers.processWebhook(payload, signature);

      const event = JSON.parse(payload.toString("utf8")) as {
        type?: string;
        data?: { object?: { id?: string } };
      };
      if (event.type === "checkout.session.completed" && event.data?.object?.id) {
        const stripe = await getUncachableStripeClient();
        const session = await stripe.checkout.sessions.retrieve(event.data.object.id, {
          expand: ["line_items"],
        });
        const products = await stripe.products.search({
          query: "metadata['type']:'lifetime_access' AND active:'true'",
          limit: 2,
        });
        // Do not grant access from arbitrary completed Stripe sessions. The
        // product and its one-time default price form a strict server allowlist.
        const product = products.data.length === 1 ? products.data[0] : undefined;
        const allowedPriceId = product
          ? typeof product.default_price === "string"
            ? product.default_price
            : product.default_price?.id
          : undefined;
        const allowedPrice = allowedPriceId
          ? await stripe.prices.retrieve(allowedPriceId)
          : undefined;
        const hasAllowedItem =
          !!product &&
          !!allowedPrice &&
          allowedPrice.product === product.id &&
          allowedPrice.active &&
          allowedPrice.type === "one_time" &&
          allowedPrice.unit_amount !== null &&
          allowedPrice.unit_amount > 0 &&
          (session.line_items?.data ?? []).some(
            (item: { price?: { id: string } | null }) => item.price?.id === allowedPrice.id,
          );

        if (!hasAllowedItem) {
          logger.warn({ sessionId: session.id }, "Skipping fulfillment for invalid Stripe product");
        } else {
          await fulfillCheckoutSession({
            id: session.id,
            payment_status: session.payment_status,
            payment_intent: session.payment_intent as string | { id: string } | null,
            metadata: session.metadata,
            amount_total: session.amount_total,
            currency: session.currency,
          });
        }
      }
      return res.status(200).json({ received: true });
    } catch (err) {
      logger.error({ err }, "Stripe webhook processing failed");
      return res.status(400).json({ error: "Webhook processing error" });
    }
  },
);

app.use(cors({ credentials: true, origin: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

// Authenticated API data must never be reused from the browser or an intermediary
// cache. A cached vehicle-profile list can otherwise hide a confirmed write.
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "private, no-store, max-age=0");
  res.set("Pragma", "no-cache");
  next();
});

app.use("/api", router);

export default app;
