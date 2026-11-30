import { bigint, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const newsletterSignups = mysqlTable("newsletterSignups", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  consentedAt: bigint("consentedAt", { mode: "number", unsigned: true }).notNull(),
  consentVersion: varchar("consentVersion", { length: 32 }).notNull(),
  consentText: text("consentText").notNull(),
  source: varchar("source", { length: 64 }).notNull(),
});

export type NewsletterSignup = typeof newsletterSignups.$inferSelect;
