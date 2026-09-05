import type { TrpcContext } from "../server/_core/context";
import { getUserByOpenId, upsertUser } from "../server/db";
import { SUBSCRIPTION_PLANS } from "../server/products";
import { appRouter } from "../server/routers";

if (!process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
  throw new Error("Controlled checkout tests are restricted to Stripe test mode.");
}

const openId = "planner-e2e-test";
await upsertUser({
  openId,
  name: "Planner E2E Test",
  email: "planner-e2e@vacatravel.invalid",
  loginMethod: "test",
  role: "user",
  lastSignedIn: new Date(),
});
const user = await getUserByOpenId(openId);
if (!user) throw new Error("Unable to create the test account");

const ctx: TrpcContext = {
  user,
  req: {
    protocol: "https",
    headers: { origin: "https://vacatravel-kxsnwsab.manus.space" },
  } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
};

const caller = appRouter.createCaller(ctx);
const checkout = await caller.subscription.createCheckout({
  priceId: SUBSCRIPTION_PLANS.monthly.priceId,
});

console.log(JSON.stringify({
  mode: "test",
  userId: user.id,
  priceId: SUBSCRIPTION_PLANS.monthly.priceId,
  checkoutUrl: checkout.url,
}, null, 2));
