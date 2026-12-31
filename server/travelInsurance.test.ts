import express from "express";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  registerTravelInsuranceRedirect,
  TRAVEL_INSURANCE_HTML,
  TRAVEL_INSURANCE_URL,
} from "./travelInsurance";
import { revertApprovedChanges } from "./testUtils/approvedSiteChanges";

describe("temporary travel insurance redirect", () => {
  let server: Server;
  let origin: string;
  beforeAll(async () => {
    const app = express();
    registerTravelInsuranceRedirect(app);
    app.use((_req, res) => res.status(404).send("unchanged downstream route"));
    server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("No local test port");
    origin = `http://127.0.0.1:${address.port}`;
  });
  afterAll(async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });

  it.each(["/travel-insurance", "/travel-insurance/", "/travel-insurance?next=https://example.com"])("serves non-cacheable noindex HTML at %s without a permanent redirect", async path => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("location")).toBeNull();
    expect(await response.text()).toBe(TRAVEL_INSURANCE_HTML);
  });

  it("sends browser navigation to the exact fixed HTTPS referral URL", () => {
    expect(TRAVEL_INSURANCE_URL).toBe("https://tmetravelinsurance.com/?referrer=vacatravels");
    const script = TRAVEL_INSURANCE_HTML.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    expect(script).toBeDefined();
    const replace = vi.fn();
    runInNewContext(script!, { window: { location: { replace } } });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith(TRAVEL_INSURANCE_URL);
    expect(TRAVEL_INSURANCE_HTML).not.toMatch(/http-equiv=["']refresh|location\.assign|location\.href\s*=/i);
  });

  it("renders a visible accessible fallback even if JavaScript is disabled", () => {
    const htmlWithoutScripts = TRAVEL_INSURANCE_HTML.replace(/<script>[\s\S]*?<\/script>/g, "");
    expect(htmlWithoutScripts).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(htmlWithoutScripts).toContain(`href="${TRAVEL_INSURANCE_URL}"`);
    expect(htmlWithoutScripts).toContain(">Continue to TME Travel Insurance</a>");
    expect(htmlWithoutScripts).toContain("JavaScript is disabled");
    expect(htmlWithoutScripts).toContain('href="/"');
    expect(htmlWithoutScripts).not.toMatch(/display:\s*none|visibility:\s*hidden/);
  });

  it("keeps the fallback available when automatic navigation throws", () => {
    const script = TRAVEL_INSURANCE_HTML.match(/<script>([\s\S]*?)<\/script>/)![1];
    expect(() => runInNewContext(script, { window: { location: { replace: () => { throw new Error("Navigation blocked"); } } } })).not.toThrow();
    expect(TRAVEL_INSURANCE_HTML).toContain(`href="${TRAVEL_INSURANCE_URL}"`);
  });

  it.each(["/", "/book-it-yourself", "/member", "/travel-insurance-other", "/api/trpc/subscription.plans"])("leaves %s to existing middleware without adding noindex", async path => {
    const response = await fetch(`${origin}${path}`);
    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(await response.text()).toBe("unchanged downstream route");
  });

  it("preserves original app routing, metadata, persistence, billing, and existing server middleware", () => {
    const paths = [
      "client/src/App.tsx", "client/index.html", "drizzle/schema.ts",
      "server/db.ts", "server/membership.ts", "server/plannerCheckout.ts",
      "server/products.ts", "server/routers.ts", "server/stripeWebhook.ts",
      "server/_core/index.ts",
    ];
    for (const path of paths) {
      const expected = execFileSync("git", ["show", `1b49252a:${path}`]);
      let actual = readFileSync(path);
      actual = Buffer.from(revertApprovedChanges(path, actual.toString()));
      if (path === "drizzle/schema.ts") actual = Buffer.from(actual.toString()
        .replace('\nexport { newsletterSignups } from "./newsletterSchema";\n', ""));
      if (path === "server/routers.ts") actual = Buffer.from(actual.toString()
        .replace('import { newsletterRouter } from "./routers/newsletter";\n', "")
        .replace("  newsletter: newsletterRouter,\n", ""));
      if (path === "server/_core/index.ts") actual = Buffer.from(actual.toString()
        .replace('import { registerTravelInsuranceRedirect } from "../travelInsurance";\n', "")
        .replace("  registerTravelInsuranceRedirect(app);\n", "")
        .replace('import { registerSportsConcertsShowsRedirect } from "../sportsConcertsShows";\n', "")
        .replace("  registerSportsConcertsShowsRedirect(app);\n", ""));
      expect(actual.equals(expected), path).toBe(true);
    }
  });
});
