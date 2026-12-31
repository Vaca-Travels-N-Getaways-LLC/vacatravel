import express from "express";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { registerSportsConcertsShowsRedirect, SPORTS_CONCERTS_SHOWS_HTML, SPORTS_CONCERTS_SHOWS_URL } from "./sportsConcertsShows";
import { TRAVEL_INSURANCE_HTML } from "./travelInsurance";
import { withoutSportsNavigation } from "./testUtils/sportsNavigationScope";
import { revertApprovedChanges } from "./testUtils/approvedSiteChanges";

const exactDestination = "https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest";

describe("standalone Sports, Concerts and Shows redirect", () => {
  let server: Server;
  let origin: string;

  beforeAll(async () => {
    const app = express();
    registerSportsConcertsShowsRedirect(app);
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

  it.each(["/sports-concerts-shows", "/sports-concerts-shows/", "/sports-concerts-shows?next=https://example.com"])("serves no-store/noindex standalone HTML at %s", async path => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response.headers.get("location")).toBeNull();
    const html = await response.text();
    expect(html).toBe(SPORTS_CONCERTS_SHOWS_HTML);
    expect(html).toContain("<h1>Sports, Concerts and Shows</h1>");
    expect(html).toContain("<p>You're being redirected to TicketsForClients.com to browse available seats.</p>");
    expect(html).toContain('<meta name="robots" content="noindex, nofollow"');
  });

  it("immediately replaces browser history with the exact fixed partner URL", () => {
    expect(SPORTS_CONCERTS_SHOWS_URL).toBe(exactDestination);
    const script = SPORTS_CONCERTS_SHOWS_HTML.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    expect(script).toBeDefined();
    const replace = vi.fn();
    runInNewContext(script!, { window: { location: { replace } } });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith(exactDestination);
    expect(SPORTS_CONCERTS_SHOWS_HTML).not.toMatch(/setTimeout|http-equiv=["']refresh|location\.assign|location\.href\s*=/i);
  });

  it("keeps a visible accessible fallback link when JavaScript is disabled or blocked", () => {
    const html = SPORTS_CONCERTS_SHOWS_HTML.replace(/<script>[\s\S]*?<\/script>/g, "");
    expect(html).toContain(`href="${exactDestination}"`);
    expect(html).toContain(">Continue to TicketsForClients.com</a>");
    expect(html).toContain("JavaScript is disabled");
    expect(html).not.toMatch(/display:\s*none|visibility:\s*hidden/);
    const script = SPORTS_CONCERTS_SHOWS_HTML.match(/<script>([\s\S]*?)<\/script>/)![1];
    expect(() => runInNewContext(script, { window: { location: { replace: () => { throw new Error("Navigation blocked"); } } } })).not.toThrow();
  });

  it("matches the existing insurance page's responsive layout, typography and brand colors exactly", () => {
    const styles = (html: string) => html.match(/<style>([\s\S]*?)<\/style>/)![1];
    expect(styles(SPORTS_CONCERTS_SHOWS_HTML)).toBe(styles(TRAVEL_INSURANCE_HTML));
    expect(SPORTS_CONCERTS_SHOWS_HTML).toContain('name="viewport" content="width=device-width, initial-scale=1"');
  });

  it.each(["/", "/book-it-yourself", "/member", "/travel-insurance", "/sports-concerts-shows-other", "/api/trpc/subscription.plans"])("leaves %s unchanged without leaking redirect headers", async path => {
    const response = await fetch(`${origin}${path}`);
    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(response.headers.get("cache-control")).toBeNull();
    expect(await response.text()).toBe("unchanged downstream route");
  });

  it("preserves all existing client pages, components, styles, metadata, pricing and insurance redirect", () => {
    const paths = execFileSync("git", ["ls-tree", "-r", "--name-only", "8ccb175e", "client/src", "client/index.html", "server/travelInsurance.ts", "server/products.ts", "server/plannerCheckout.ts"]).toString().trim().split("\n");
    for (const path of paths) {
      const expected = execFileSync("git", ["show", `8ccb175e:${path}`]);
      const actual = Buffer.from(revertApprovedChanges(path, withoutSportsNavigation(path, readFileSync(path, "utf8"))));
      expect(actual.equals(expected), path).toBe(true);
    }
  });
});
