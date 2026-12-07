import express from "express";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerSportsConcertsShowsRedirect } from "./sportsConcertsShows";
import { TRAVEL_INSURANCE_HTML } from "./travelInsurance";
import { withoutSportsNavigation } from "./testUtils/sportsNavigationScope";

describe("retired ticket referral", () => {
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

  it.each(["/sports-concerts-shows", "/sports-concerts-shows/", "/sports-concerts-shows?next=https://example.com"])("retires %s without sending visitors to the removed partner", async path => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    expect(response.status).toBe(410);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response.headers.get("location")).toBeNull();
    const html = await response.text();
    expect(html).not.toMatch(/ticketsforclients|VacaTravelsandGetawaysGuest|<script|http-equiv=["']refresh|window\.location/i);
    expect([...html.matchAll(/href="([^"]+)"/g)].map(match => match[1])).toEqual(["/"]);
  });

  it("keeps the retired page responsive and in the existing brand style", async () => {
    const html = await (await fetch(`${origin}/sports-concerts-shows`)).text();
    const styles = (value: string) => value.match(/<style>([\s\S]*?)<\/style>/)![1];
    expect(styles(html)).toBe(styles(TRAVEL_INSURANCE_HTML));
    expect(html).toContain('name="viewport" content="width=device-width, initial-scale=1"');
  });

  it.each(["/", "/book-it-yourself", "/member", "/travel-insurance", "/sports-concerts-shows-other", "/api/trpc/subscription.plans"])("leaves %s unchanged without leaking retired-page headers", async path => {
    const response = await fetch(`${origin}${path}`);
    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(response.headers.get("cache-control")).toBeNull();
    expect(await response.text()).toBe("unchanged downstream route");
  });

  it("preserves all non-ticket client content, styles, metadata, pricing and insurance redirect", () => {
    const paths = execFileSync("git", ["ls-tree", "-r", "--name-only", "8ccb175e", "client/src", "client/index.html", "server/travelInsurance.ts", "server/products.ts", "server/plannerCheckout.ts"]).toString().trim().split("\n");
    for (const path of paths) {
      const expected = execFileSync("git", ["show", `8ccb175e:${path}`]);
      const actual = Buffer.from(withoutSportsNavigation(path, readFileSync(path, "utf8")));
      expect(actual.equals(expected), path).toBe(true);
    }
  });
});
