import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { describe, expect, it } from "vitest";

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

describe("original-site preservation and public booking", () => {
  it("preserves every existing homepage visible text and external link", () => {
    const path = "client/src/pages/Home.tsx";
    expect(jsxCopy(read(path))).toEqual(jsxCopy(original(path)));
    expect(partners(read(path))).toEqual(partners(original(path)));
  });
  it("does not alter database schema, persistence helpers, webhook or auth configuration", () => {
    for (const path of ["drizzle/schema.ts", "server/db.ts", "server/stripeWebhook.ts", "server/_core/env.ts", "client/src/const.ts"]) {
      expect(read(path)).toBe(original(path));
    }
  });
  it("keeps all original application routes", () => {
    expect(read("client/src/App.tsx")).toBe(original("client/src/App.tsx"));
  });
  it("removes paid offers and checkout prompts from the expedition page", () => {
    const page = read("client/src/pages/BookItYourself.tsx");
    expect(page).not.toMatch(/createCheckout|confirmCheckout|subscription\.status|\$99|\$250|Sign in to subscribe|Subscribe securely|Choose a membership|id="membership"/);
    expect(page).toContain('href={EXPEDITIONS_PARTNER_URL}');
    expect(page).toContain('target="_blank" rel="noopener noreferrer"');
    expect(page).toContain('No subscription or sign-in is required');
    expect(page).toContain('Sign in to save trips');
    expect(page).toContain('/manus-storage/expedition-hero_a68201ff.jpg');
  });
  it("uses exactly five focused meta keywords, within the strict 3–8 limit", () => {
    const match = read("client/index.html").match(/<meta name="keywords" content="([^"]+)"/);
    expect(match).not.toBeNull();
    const keywords = match![1].split(',').map(word => word.trim());
    expect(keywords).toHaveLength(5);
    expect(new Set(keywords).size).toBe(5);
    expect(keywords.every(Boolean)).toBe(true);
  });
  it("supplies nonempty alt text for homepage logo and each travel card", () => {
    const home = read("client/src/pages/Home.tsx");
    expect(home).not.toContain('alt=""');
    expect(home).toContain('alt={escape.alt}');
    expect((home.match(/    alt: "/g) ?? [])).toHaveLength(3);
  });
});
