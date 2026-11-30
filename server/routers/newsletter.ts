import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { listNewsletterSignups, removeNewsletterSignup, saveNewsletterSignup } from "../newsletterDb";

export const newsletterSignupInput = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(""),
});

// Best-effort, per-instance throttling complements the honeypot and unique email
// constraint. Do not trust a caller-supplied forwarded-for header or persist IPs.
export function createNewsletterRateLimiter() {
  const attempts = new Map<string, { count: number; resetsAt: number }>();
  return (key: string, now = Date.now()) => {
    if (attempts.size >= 10_000) {
      attempts.forEach((record, ip) => { if (record.resetsAt <= now) attempts.delete(ip); });
      if (attempts.size >= 10_000 && !attempts.has(key)) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a minute before trying again." });
      }
    }
    const record = attempts.get(key);
    if (!record || record.resetsAt <= now) {
      attempts.set(key, { count: 1, resetsAt: now + 60_000 });
      return;
    }
    if (record.count >= 30) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a minute before trying again." });
    }
    record.count++;
  };
}

const checkRateLimit = createNewsletterRateLimiter();
const storageError = () => new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "We couldn't save your request. Please try again shortly." });

export const newsletterRouter = router({
  subscribe: publicProcedure.input(newsletterSignupInput).mutation(async ({ input, ctx }) => {
    if (input.website.trim()) return { success: true } as const;
    checkRateLimit(ctx.req.ip || ctx.req.socket?.remoteAddress || "unknown");
    try {
      await saveNewsletterSignup(input.email);
    } catch {
      throw storageError();
    }
    // New and duplicate addresses have exactly the same public response.
    return { success: true } as const;
  }),
  list: adminProcedure.input(z.object({
    limit: z.number().int().min(1).max(100).default(50),
    cursor: z.number().int().positive().optional(),
  }).default({ limit: 50 })).query(async ({ input }) => {
    try { return await listNewsletterSignups(input.limit, input.cursor); }
    catch { throw storageError(); }
  }),
  remove: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
    try { await removeNewsletterSignup(input.id); }
    catch { throw storageError(); }
    return { success: true } as const;
  }),
});
