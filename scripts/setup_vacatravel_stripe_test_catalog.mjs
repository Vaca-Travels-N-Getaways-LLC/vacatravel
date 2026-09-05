import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY;
if (!key?.startsWith("sk_test_")) {
  throw new Error("This script only runs with a Stripe test-mode secret key.");
}

const stripe = new Stripe(key);
const productKey = "vaca_planner_test_catalog";

const existingProducts = await stripe.products.search({
  query: `metadata['catalog_key']:'${productKey}'`,
  limit: 10,
});

let product = existingProducts.data.find(item => item.active);
if (!product) {
  product = await stripe.products.create({
    name: "Vaca Travels Book It Yourself Planner (Test)",
    description: "Test-mode mirror of the Vaca Travels subscriber planner.",
    metadata: { catalog_key: productKey, environment: "test" },
  });
}

const definitions = [
  {
    lookupKey: "vaca_planner_monthly_test",
    unitAmount: 9_900,
    interval: "month",
  },
  {
    lookupKey: "vaca_planner_annual_test",
    unitAmount: 25_000,
    interval: "year",
  },
];

const result = { productId: product.id, prices: {} };

for (const definition of definitions) {
  const matches = await stripe.prices.list({
    lookup_keys: [definition.lookupKey],
    active: true,
    limit: 10,
  });

  let price = matches.data.find(
    item =>
      item.product === product.id &&
      item.unit_amount === definition.unitAmount &&
      item.recurring?.interval === definition.interval
  );

  if (!price) {
    price = await stripe.prices.create({
      product: product.id,
      currency: "usd",
      unit_amount: definition.unitAmount,
      recurring: { interval: definition.interval },
      lookup_key: definition.lookupKey,
      metadata: { environment: "test" },
    });
  }

  result.prices[definition.interval] = price.id;
}

console.log(JSON.stringify(result, null, 2));
