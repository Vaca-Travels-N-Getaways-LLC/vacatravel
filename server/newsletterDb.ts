import { desc, eq, lt, sql } from "drizzle-orm";
import { newsletterSignups } from "../drizzle/newsletterSchema";
import { NEWSLETTER_CONSENT_TEXT, NEWSLETTER_CONSENT_VERSION } from "../shared/newsletter";
import { getDb } from "./db";

export async function saveNewsletterSignup(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Newsletter database unavailable");
  await db.insert(newsletterSignups).values({
    email,
    consentedAt: Date.now(),
    consentVersion: NEWSLETTER_CONSENT_VERSION,
    consentText: NEWSLETTER_CONSENT_TEXT,
    source: "homepage-newsletter-popup",
  }).onDuplicateKeyUpdate({ set: { email: sql`${newsletterSignups.email}` } });
}

export async function listNewsletterSignups(limit: number, cursor?: number) {
  const db = await getDb();
  if (!db) throw new Error("Newsletter database unavailable");
  const rows = await db.select().from(newsletterSignups)
    .where(cursor === undefined ? undefined : lt(newsletterSignups.id, cursor))
    .orderBy(desc(newsletterSignups.id)).limit(limit + 1);
  const items = rows.slice(0, limit);
  return {
    items,
    nextCursor: rows.length > limit ? items[items.length - 1].id : null,
  };
}

export async function removeNewsletterSignup(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Newsletter database unavailable");
  await db.delete(newsletterSignups).where(eq(newsletterSignups.id, id));
}
