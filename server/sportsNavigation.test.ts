import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it, vi } from "vitest";
import { withoutTicketCard } from "./testUtils/sportsNavigationScope";
import { revertApprovedChanges } from "./testUtils/approvedSiteChanges";

// Only external/authenticated child panels are stubbed: the real page headers,
// footers, link labels and destinations are rendered and asserted below.
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: null, loading: false, isAuthenticated: false, logout: () => {} }) }));
vi.mock("@/components/NewsletterSignup", () => ({ default: () => null }));
vi.mock("@/components/MembershipPlans", () => ({ default: () => null }));
import Home from "../client/src/pages/Home";
import BookItYourself from "../client/src/pages/BookItYourself";

// The existing Vitest setup uses the classic JSX transform for imported pages.
Object.assign(globalThis, { React });

function linksInNavigation(html: string, label: string) {
  const navigation = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)].find(match => match[1].includes(`aria-label="${label}"`));
  expect(navigation, `Missing ${label}`).toBeDefined();
  return [...navigation![2].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(match => ({
    href: match[1],
    label: match[2].replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim(),
  }));
}

for (const [name, Page] of [["Home", Home], ["Book It Yourself", BookItYourself]] as const) {
  describe(`${name} ticket navigation`, () => {
    it("offers the sports redirect immediately after Book it yourself in primary navigation", () => {
      const html = renderToStaticMarkup(React.createElement(Page));
      const links = linksInNavigation(html, "Primary navigation");
      const book = links.findIndex(link => link.label === "Book it yourself");
      expect(book).toBeGreaterThanOrEqual(0);
      expect(links[book + 1]).toEqual({ label: "Sports & Shows", href: "/sports-concerts-shows" });
    });

    it("offers the sports redirect immediately after Book it yourself in footer navigation", () => {
      const html = renderToStaticMarkup(React.createElement(Page));
      const footer = html.slice(html.indexOf("<footer"));
      const links = linksInNavigation(footer, "Footer navigation");
      const book = links.findIndex(link => link.label === "Book it yourself");
      expect(book).toBeGreaterThanOrEqual(0);
      expect(links[book + 1]).toEqual({ label: "Sports, Concerts & Shows", href: "/sports-concerts-shows" });
    });
  });
}

describe("homepage ticket booking card", () => {
  function serviceCards() {
    const html = renderToStaticMarkup(React.createElement(Home));
    const section = html.match(/<section\b[^>]*id="services"[^>]*>([\s\S]*?)<\/section>/)![1];
    return [...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map(match => match[1]);
  }

  it("keeps the four travel services and adds one sports, concerts and shows card after them", () => {
    const cards = serviceCards();
    expect(cards).toHaveLength(5);
    const titles = cards.map(card => card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)![1].replace(/&amp;/g, "&"));
    expect(titles.slice(0, 4)).toEqual(["Flights", "Hotels & resorts", "Cruises", "Car rentals"]);
    expect(titles[4]).toMatch(/Sports.*Concerts.*Shows/);
  });

  it("provides signed-out visitors a visible direct referral link in a safely isolated new tab", () => {
    const card = serviceCards()[4];
    expect(card, "Missing ticket booking card").toBeDefined();
    const link = card.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/)!;
    expect(link, "Missing ticket booking link").not.toBeNull();
    expect(link[1]).toContain('href="https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest"');
    expect(link[1]).toContain('target="_blank"');
    expect(link[1]).toMatch(/rel="(?=[^"]*\bnoopener\b)(?=[^"]*\bnoreferrer\b)[^"]+"/);
    expect(link[2].replace(/<[^>]*>/g, "").trim()).toBe("Browse tickets");
    expect(card).toContain("TicketsForClients.com");
    expect(card).toContain("No Vaca Travels sign-in required.");
  });
});

describe("approved ticket additions scope", () => {
  const original = (path: string) => execFileSync("git", ["show", `5dd89b2:${path}`], { encoding: "utf8" });

  it("leaves the published redirect source byte-for-byte unchanged", () => {
    expect(readFileSync("server/sportsConcertsShows.ts", "utf8")).toBe(original("server/sportsConcertsShows.ts"));
  });

  it.each(["Home", "BookItYourself"])("preserves all main content and existing links in %s", name => {
    const path = `client/src/pages/${name}.tsx`;
    const before = original(path);
    const after = revertApprovedChanges(path, withoutTicketCard(path, readFileSync(path, "utf8")));
    const main = (source: string) => source.match(/      <main id="main-content">[\s\S]*?      <\/main>/)![0];
    expect(main(after)).toBe(main(before));
    // All existing imports, data, business rules and component functions before
    // the page markup are untouched; only header/footer navigation is extended.
    expect(after.slice(0, after.indexOf("      <header"))).toBe(before.slice(0, before.indexOf("      <header")));
    const anchors = (source: string) => source.match(/<a\s[\s\S]*?<\/a>/g) ?? [];
    const addedCount = name === "Home" ? 1 : 4;
    expect(anchors(after).length).toBe(anchors(before).length + addedCount);
    for (const anchor of anchors(before)) expect(after).toContain(anchor);
  });
});
