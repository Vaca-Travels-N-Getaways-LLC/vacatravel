import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it, vi } from "vitest";

// Render real pages for signed-out visitors, without external/authenticated panels.
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: null, loading: false, isAuthenticated: false, logout: () => {} }) }));
vi.mock("@/components/NewsletterSignup", () => ({ default: () => null }));
vi.mock("@/components/MembershipPlans", () => ({ default: () => null }));
import Home from "../client/src/pages/Home";
import BookItYourself from "../client/src/pages/BookItYourself";

Object.assign(globalThis, { React });

function navigationLinks(html: string, label: string) {
  const nav = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)].find(match => match[1].includes(`aria-label="${label}"`));
  expect(nav, `Missing ${label}`).toBeDefined();
  return [...nav![2].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(match => ({
    href: match[1],
    label: match[2].replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim(),
  }));
}

for (const [name, Page] of [["Home", Home], ["Book It Yourself", BookItYourself]] as const) {
  describe(`${name} after ticket-link removal`, () => {
    it("removes ticket links from primary and footer navigation while keeping Book it yourself", () => {
      const html = renderToStaticMarkup(React.createElement(Page));
      for (const label of ["Primary navigation", "Footer navigation"]) {
        const links = navigationLinks(html, label);
        expect(links).toContainEqual({ label: "Book it yourself", href: "/book-it-yourself" });
        expect(links.some(link => /sports-concerts-shows|ticketsforclients/i.test(link.href))).toBe(false);
      }
      expect(html).not.toMatch(/TicketsForClients|sports-ticket-card|sports-concerts-shows|Sports &amp; Shows/);
    });

    it("preserves original main content and every original non-ticket anchor", () => {
      const path = `client/src/pages/${name === "Home" ? "Home" : "BookItYourself"}.tsx`;
      const before = execFileSync("git", ["show", `5dd89b2:${path}`], { encoding: "utf8" });
      const after = readFileSync(path, "utf8");
      const main = (source: string) => source.match(/      <main id="main-content">[\s\S]*?      <\/main>/)![0];
      expect(main(after)).toBe(main(before));
      expect(after.slice(0, after.indexOf("      <header"))).toBe(before.slice(0, before.indexOf("      <header")));
      const anchors = (source: string) => source.match(/<a\s[\s\S]*?<\/a>/g) ?? [];
      const retainedBookLinks = name === "Home" ? 0 : 2;
      expect(anchors(after)).toHaveLength(anchors(before).length + retainedBookLinks);
      for (const anchor of anchors(before)) expect(after).toContain(anchor);
    });
  });
}

describe("homepage services after ticket removal", () => {
  it("keeps only the original four travel-service cards in their original order", () => {
    const html = renderToStaticMarkup(React.createElement(Home));
    const section = html.match(/<section\b[^>]*id="services"[^>]*>([\s\S]*?)<\/section>/)![1];
    const cards = [...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map(match => match[1]);
    expect(cards).toHaveLength(4);
    expect(cards.map(card => card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)![1].replace(/&amp;/g, "&")))
      .toEqual(["Flights", "Hotels & resorts", "Cruises", "Car rentals"]);
    expect(section).not.toMatch(/ticketsforclients|Browse tickets|sports-ticket-card/i);
  });
});
