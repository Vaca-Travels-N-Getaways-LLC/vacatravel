import express, { type Express, type Request, type Response } from "express";
import Stripe from "stripe";
import { clearSubscriptionByStripeId, updateUserStripeIdentifiers } from "./db";
import { ENV } from "./_core/env";

function stripeClient() {
  if (!ENV.stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(ENV.stripeSecretKey);
}

function resourceId(resource: string | Stripe.Customer | Stripe.DeletedCustomer | Stripe.Subscription | null) {
  if (!resource) return null;
  return typeof resource === "string" ? resource : resource.id;
}

export function registerStripeWebhook(app: Express) {
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      try {
        if (!ENV.stripeWebhookSecret) {
          return res.status(500).json({ error: "Stripe webhook is not configured" });
        }

        const signatureHeader = req.headers["stripe-signature"];
        const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;
        if (!signature) return res.status(400).json({ error: "Missing Stripe signature" });

        const event = stripeClient().webhooks.constructEvent(
          req.body,
          signature,
          ENV.stripeWebhookSecret
        );

        if (event.id.startsWith("evt_test_")) {
          console.log("[Webhook] Test event detected, returning verification response");
          return res.json({ verified: true });
        }

        console.log(`[Stripe webhook] ${event.type} ${event.id} ${event.created}`);

        if (event.type === "checkout.session.completed") {
          const session = event.data.object as Stripe.Checkout.Session;
          if (session.mode === "subscription") {
            const userId = Number(session.client_reference_id ?? session.metadata?.user_id);
            const stripeCustomerId = resourceId(session.customer);
            const stripeSubscriptionId = resourceId(session.subscription);
            if (Number.isInteger(userId) && userId > 0 && stripeCustomerId && stripeSubscriptionId) {
              await updateUserStripeIdentifiers(userId, {
                stripeCustomerId,
                stripeSubscriptionId,
              });
              if (session.metadata?.planner_membership === "true" && session.metadata?.intro_trial === "true") {
                await stripeClient().customers.update(stripeCustomerId, {
                  metadata: { planner_trial_used: "true" },
                });
              }
            }
          }
        }

        if (event.type === "customer.subscription.deleted") {
          const subscription = event.data.object as Stripe.Subscription;
          await clearSubscriptionByStripeId(subscription.id);
        }

        return res.json({ received: true });
      } catch (error) {
        console.error("[Stripe webhook] verification or processing failed", error);
        return res.status(400).json({ error: "Webhook verification failed" });
      }
    }
  );
}
