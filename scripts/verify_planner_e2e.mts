import { eq } from "drizzle-orm";
import Stripe from "stripe";
import type { TrpcContext } from "../server/_core/context";
import { getDb, getUserByOpenId } from "../server/db";
import { users } from "../drizzle/schema";
import { appRouter } from "../server/routers";

const key = process.env.STRIPE_SECRET_KEY;
if (!key?.startsWith("sk_test_")) throw new Error("E2E verification is restricted to Stripe test mode.");

const openId = "planner-e2e-test";
const user = await getUserByOpenId(openId);
if (!user?.stripeCustomerId || !user.stripeSubscriptionId) {
  throw new Error("Webhook did not attach the Stripe customer and subscription to the synthetic account.");
}

const ctx: TrpcContext = {
  user,
  req: { protocol: "https", headers: { origin: "https://vacatravel-kxsnwsab.manus.space" } } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
};
const caller = appRouter.createCaller(ctx);
const stripe = new Stripe(key);
const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
if (subscription.status !== "active") throw new Error(`Expected active subscription, received ${subscription.status}`);

const status = await caller.subscription.status();
if (!status.hasAccess || status.planKey !== "monthly") throw new Error("Active monthly subscription did not grant planner access.");

const plannerLink = await caller.subscription.openPlanner();
if (!plannerLink.url.includes("insider=g285k-vaca-travels--getaways-llc")) throw new Error("Protected planner link was not returned.");

const portal = await caller.subscription.createPortal();
if (!portal.url.startsWith("https://billing.stripe.com/")) throw new Error("Stripe billing portal session was not created.");

const marker = `E2E-${Date.now()}`;
await caller.planner.createTrip({
  title: `${marker} Alaska expedition`,
  destination: "Southeast Alaska",
  startDate: "2027-06-04",
  endDate: "2027-06-12",
  status: "researching",
  notes: "Controlled test trip",
});
await caller.planner.createNote({ content: `${marker} Compare expedition cabins` });

let overview = await caller.planner.overview();
const trip = overview.trips.find(item => item.title.startsWith(marker));
const note = overview.notes.find(item => item.content.startsWith(marker));
if (!trip || !note) throw new Error("Saved-trip or planning-note creation was not persisted.");

await caller.planner.updateTrip({
  id: trip.id,
  title: `${marker} Alaska expedition updated`,
  destination: "Southeast Alaska",
  startDate: "2027-06-04",
  endDate: "2027-06-12",
  status: "booked",
  notes: "Controlled test trip updated",
});
await caller.planner.updateNote({ id: note.id, content: `${marker} Cabin note updated` });

overview = await caller.planner.overview();
if (overview.trips.find(item => item.id === trip.id)?.status !== "booked") throw new Error("Trip update did not persist.");
if (!overview.notes.find(item => item.id === note.id)?.content.endsWith("updated")) throw new Error("Note update did not persist.");

await caller.planner.deleteTrip({ id: trip.id });
await caller.planner.deleteNote({ id: note.id });
overview = await caller.planner.overview();
if (overview.trips.some(item => item.id === trip.id) || overview.notes.some(item => item.id === note.id)) {
  throw new Error("Test planner records were not deleted.");
}

await stripe.subscriptions.cancel(user.stripeSubscriptionId);
const revoked = await caller.subscription.status();
if (revoked.hasAccess) throw new Error("Canceled subscription still granted planner access.");

let webhookCleared = false;
for (let attempt = 0; attempt < 15; attempt += 1) {
  const refreshed = await getUserByOpenId(openId);
  if (!refreshed?.stripeSubscriptionId) {
    webhookCleared = true;
    break;
  }
  await new Promise(resolve => setTimeout(resolve, 1_000));
}

const db = await getDb();
if (!db) throw new Error("Database unavailable during test cleanup.");
await db.delete(users).where(eq(users.openId, openId));

console.log(JSON.stringify({
  mode: "test",
  checkout: "completed",
  webhookAttachedSubscription: true,
  subscriptionStatusBeforeCleanup: subscription.status,
  protectedPlannerAccess: true,
  billingPortalCreated: true,
  savedTripCrud: "passed",
  planningNoteCrud: "passed",
  cancellationRevokedAccess: true,
  deletionWebhookClearedSubscriptionId: webhookCleared,
  syntheticAccountRemoved: true,
}, null, 2));
process.exit(webhookCleared ? 0 : 2);
