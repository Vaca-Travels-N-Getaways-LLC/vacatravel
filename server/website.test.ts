import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { revertApprovedChanges } from "./testUtils/approvedSiteChanges";
import { withoutTicketCard } from "./testUtils/sportsNavigationScope";

function read(path: string) { return readFileSync(path, "utf8"); }
function original(path: string) { return execFileSync("git", ["show", `13c70366:${path}`], { encoding: "utf8" }); }
function jsxCopy(text: string) {
  const file = ts.createSourceFile("page.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const copy: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxText(node) && node.text.trim()) copy.push(node.text.replace(/\s+/g, " ").trim());
    ts.forEachChild(node, visit);
  }
  visit(file);
  return copy;
}
function partners(text: string) { return text.match(/https:\/\/[^"\s]+/g) ?? []; }
function imageSources(text: string) { return [...text.matchAll(/src="([^"]+)"/g)].map(match => match[1]); }

// These tests only inspect local source and git history. They do not render a
// checkout, load an external partner, authenticate, or execute a webhook.
describe("original-site preservation and public booking with optional planner membership", () => {
  it("preserves every existing homepage JSX text and external link; new offer copy stays inside its component", () => {
    const path = "client/src/pages/Home.tsx";
    const unchanged = withoutTicketCard(path, read(path));
    expect(jsxCopy(unchanged).filter(text => text !== "Sports, Concerts &amp; Shows")).toEqual(jsxCopy(original(path)));
    expect(partners(unchanged)).toEqual(partners(original(path)));
    expect(imageSources(read(path))).toEqual(imageSources(original(path)));
    expect(read(path)).toContain("<BlackFridayOffer");
    expect(read(path)).toContain("<HalloweenOffer");
  });

  it("does not alter database schema, persistence helpers, or authentication configuration", () => {
    expect(read("drizzle/schema.ts").replace('\nexport { newsletterSignups } from "./newsletterSchema";\n', "")).toBe(original("drizzle/schema.ts"));
    for (const path of [
      "server/db.ts", "server/_core/env.ts", "server/_core/trpc.ts",
      "server/_core/context.ts", "client/src/_core/hooks/useAuth.ts",
    ]) {
      expect(read(path), path).toBe(original(path));
    }
    // Approved change: GitHub sign-in was added beside the original Manus flow,
    // which must still be intact in the same files.
    const oauth = read("server/_core/oauth.ts");
    expect(oauth).toContain('app.get("/api/oauth/callback"');
    expect(oauth).toContain("sdk.exchangeCodeForToken");
    expect(oauth).toContain("res.cookie(COOKIE_NAME, sessionToken");
    expect(read("server/_core/sdk.ts")).toContain("/webdev.v1.WebDevAuthPublicService/ExchangeToken");
    expect(read("server/_core/sdk.ts")).toContain("/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt");
    expect(read("client/src/const.ts")).toContain("app-auth");
  });

  it("keeps all original application routes without replacing App", () => {
    expect(revertApprovedChanges("client/src/App.tsx", read("client/src/App.tsx"))).toBe(original("client/src/App.tsx"));
  });

  it("retains raw-body Stripe signature verification before webhook events or added trial-use persistence", () => {
    const webhook = read("server/stripeWebhook.ts");
    expect(webhook).toMatch(/app\.post\(\s*["']\/api\/stripe\/webhook["']\s*,\s*express\.raw\(\{\s*type:\s*["']application\/json["']\s*\}\)/);
    expect(webhook).toMatch(/if\s*\(!ENV\.stripeWebhookSecret\)\s*\{\s*return\s+res\.status\(500\)/);
    expect(webhook).toContain('req.headers["stripe-signature"]');
    expect(webhook).toMatch(/const\s+signature\s*=\s*Array\.isArray\(signatureHeader\)\s*\?\s*signatureHeader\[0\]\s*:\s*signatureHeader/);
    expect(webhook).toMatch(/if\s*\(!signature\)\s*return\s+res\.status\(400\)/);
    expect(webhook).toMatch(/webhooks\.constructEvent\(\s*req\.body\s*,\s*signature\s*,\s*ENV\.stripeWebhookSecret\s*\)/);
    expect(webhook).toContain('return res.status(400).json({ error: "Webhook verification failed" })');
    const signatureCheck = webhook.indexOf("webhooks.constructEvent");
    expect(signatureCheck).toBeGreaterThan(webhook.indexOf("express.raw"));
    expect(signatureCheck).toBeLessThan(webhook.indexOf('event.type === "checkout.session.completed"'));
    expect(signatureCheck).toBeLessThan(webhook.indexOf("await updateUserStripeIdentifiers"));
    expect(signatureCheck).toBeLessThan(webhook.indexOf('planner_trial_used: "true"'));
    expect(webhook).toMatch(/session\.metadata\?\.planner_membership\s*===\s*["']true["']\s*&&\s*session\.metadata\?\.intro_trial\s*===\s*["']true["']/);
    expect(webhook).toMatch(/customers\.update\(stripeCustomerId\s*,\s*\{\s*metadata:\s*\{\s*planner_trial_used:\s*["']true["']/);
    expect(webhook).toContain('event.type === "customer.subscription.deleted"');
    expect(webhook).toContain("await clearSubscriptionByStripeId(subscription.id)");
  });

  it("restores the dedicated membership component without moving public expedition booking behind sign-in", () => {
    const page = read("client/src/pages/BookItYourself.tsx");
    expect(page).toMatch(/import\s+MembershipPlans\s+from\s+["']@\/components\/MembershipPlans["']/);
    expect(page).toMatch(/<MembershipPlans\s*\/>/);
    expect(page).toContain('href={EXPEDITIONS_PARTNER_URL}');
    expect(page).toContain('target="_blank" rel="noopener noreferrer"');
    expect(page).toContain("No subscription or sign-in is required to browse and book. Travel purchases are paid directly to the partner.");
    // Owner request: sign-in removed from the website; the planner now points to contact.
    expect(page).toContain("Planner memberships are available by arrangement — contact us to get started.");
    expect(page).not.toContain("Sign in to view saved trips");
    expect(page).not.toContain("SignInOptions");
    // Membership checkout is isolated in the new component, not coupled to the public booking link.
    expect(page).not.toMatch(/createCheckout|confirmCheckout|subscription\.status/);
    expect(read("shared/booking.ts")).toContain("https://www.expeditions.com?insider=g285k-vaca-travels--getaways-llc");
  });

  it("retains original expedition page photos, branding, contact information, and non-membership content", () => {
    const path = "client/src/pages/BookItYourself.tsx";
    const page = read(path);
    const baseline = original(path);
    expect(imageSources(page)).toEqual(imageSources(baseline));
    for (const text of [
      "Vaca Travels & Getaways LLC", "617-528-0206", "+16175280206", "Vtng25@vacatravelgetawaysllc.com",
      "National Geographic–Lindblad Expeditions", "Adventure is yours to", "book.",
      "expedition cruises, compare itineraries, check dates and rates, and reserve directly through our partner booking experience.",
      "Ask us first", "Your trip, your pace", "Three simple steps to", "go farther.",
      "Find your destination", "Compare the journey", "Reserve with confidence", "Prefer a human touch?",
      "You never have to plan alone.", "If expedition choices feel overwhelming, call, text, or email Vaca Travels & Getaways LLC.",
      "Email for guidance", "Text our travel desk", "IA Seller of Travel Registration No. 784922",
    ]) {
      expect(baseline, `Original content: ${text}`).toContain(text);
      expect(page, `Preserved content: ${text}`).toContain(text);
    }
    for (const policy of ["privacy-policy", "subscription-policy", "cancellation-policy", "refund-policy"]) {
      expect(page).toContain(`href="/${policy}"`);
    }
  });

  it("shows full 30-day trials and standard renewals with explicit consent and guarded checkout in the membership component", () => {
    const membership = read("client/src/components/MembershipPlans.tsx");
    expect(membership).toContain('id="membership"');
    expect(membership).toContain("trpc.subscription.plans.useQuery");
    expect(membership).toMatch(/trpc\.subscription\.status\.useQuery\(undefined,\s*\{\s*enabled:\s*isAuthenticated,\s*retry:\s*false\s*\}\)/);
    expect(membership).toContain("trpc.subscription.createCheckout.useMutation");
    expect(membership).toContain("trpc.subscription.confirmCheckout.useMutation");
    expect(membership).toContain("trpc.subscription.createPortal.useMutation");
    // Signed-out visitors are sent to contact email instead of a sign-in page.
    expect(membership).toMatch(/if\s*\(!isAuthenticated\)\s*\{\s*window\.location\.href = MEMBERSHIP_MAILTO;\s*return;/);
    expect(membership).not.toContain("startLogin");
    expect(membership).toMatch(/if\s*\(!acceptedTerms\)\s*\{/);
    expect(membership).toMatch(/checkout\.mutate\(\{\s*priceId,\s*acceptedTerms:\s*true\s*\}/);
    expect(membership).toContain('type="checkbox" checked={acceptedTerms}');
    expect(membership).toMatch(/disabled=\{[^}]*unavailable[^}]*!acceptedTerms/);
    expect(membership).toContain("$99/month or $250/year");
    expect(membership).toContain("30-day free trial automatically renews");
    expect(membership).toContain("unless I cancel before it ends");
    expect(membership).toContain("If I have already used a trial, the standard charge begins at checkout");
    expect(membership).toContain("One introductory trial per eligible account or billing email, across both plans");
    expect(membership).toContain("The Black Friday 50% agency travel promotion does not reduce membership prices");
    expect(membership).toContain("Expedition browsing and booking remain free");
    expect(membership).toContain("Existing saved trips and notes stay private and remain viewable after membership ends");
    expect(membership).toContain("Travel purchases are separate");
    expect(membership).not.toMatch(/\$49\.50|\$125\b|half[- ]price membership/i);
    for (const policy of ["subscription-policy", "cancellation-policy", "refund-policy"]) {
      expect(membership).toContain(`href="/${policy}"`);
    }
  });

  it("uses exactly five focused meta keywords, within the strict 3–8 limit", () => {
    const match = read("client/index.html").match(/<meta name="keywords" content="([^"]+)"/);
    expect(match).not.toBeNull();
    const keywords = match![1].split(",").map(word => word.trim());
    expect(keywords).toHaveLength(5);
    expect(new Set(keywords).size).toBe(5);
    expect(keywords.every(Boolean)).toBe(true);
  });

  it("supplies nonempty alt text for homepage logo and each travel card", () => {
    const home = read("client/src/pages/Home.tsx");
    expect(home).not.toContain('alt=""');
    expect(home).toContain("alt={escape.alt}");
    expect((home.match(/    alt: "/g) ?? [])).toHaveLength(3);
  });
});
