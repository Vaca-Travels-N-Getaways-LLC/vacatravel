import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { EXPEDITIONS_PARTNER_URL } from "./products";
import { plannerRouter } from "./routers/planner";
import { subscriptionRouter } from "./routers/subscription";
import { newsletterRouter } from "./routers/newsletter";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  planner: plannerRouter,
  booking: router({ partner: publicProcedure.query(() => ({ url: EXPEDITIONS_PARTNER_URL })) }),
  subscription: subscriptionRouter,
  newsletter: newsletterRouter,
});

export type AppRouter = typeof appRouter;
