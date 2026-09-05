import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod";
import {
  createPlanningNote,
  createSavedTrip,
  deletePlanningNote,
  deleteSavedTrip,
  getUserByOpenId,
  listPlanningNotes,
  listSavedTrips,
  updatePlanningNote,
  updateSavedTrip,
} from "../db";
import { ENV } from "../_core/env";
import { protectedProcedure, router } from "../_core/trpc";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").nullable().optional();
export const tripInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  destination: z.string().trim().min(1).max(160),
  startDate: dateSchema,
  endDate: dateSchema,
  status: z.enum(["dreaming", "researching", "booked", "completed"]),
  notes: z.string().trim().max(5_000).nullable().optional(),
});
export const noteInputSchema = z.object({ content: z.string().trim().min(1).max(10_000) });

async function requirePlannerAccess(openId: string) {
  const user = await getUserByOpenId(openId);
  if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });
  if (user.role === "admin") return user;
  if (!user.stripeSubscriptionId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "An active planner subscription is required" });
  }
  if (!ENV.stripeSecretKey) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe is not configured" });
  }

  const subscription = await new Stripe(ENV.stripeSecretKey).subscriptions.retrieve(user.stripeSubscriptionId);
  if (subscription.status !== "active" && subscription.status !== "trialing") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Your planner subscription is not active" });
  }
  return user;
}

export const plannerRouter = router({
  overview: protectedProcedure.query(async ({ ctx }) => {
    const user = await requirePlannerAccess(ctx.user.openId);
    const [trips, notes] = await Promise.all([listSavedTrips(user.id), listPlanningNotes(user.id)]);
    return { trips, notes };
  }),
  createTrip: protectedProcedure.input(tripInputSchema).mutation(async ({ ctx, input }) => {
    const user = await requirePlannerAccess(ctx.user.openId);
    await createSavedTrip({
      userId: user.id,
      title: input.title,
      destination: input.destination,
      startDate: input.startDate ?? null,
      endDate: input.endDate ?? null,
      status: input.status,
      notes: input.notes ?? null,
    });
    return { success: true } as const;
  }),
  updateTrip: protectedProcedure
    .input(tripInputSchema.extend({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const user = await requirePlannerAccess(ctx.user.openId);
      const { id, ...values } = input;
      await updateSavedTrip(user.id, id, {
        ...values,
        startDate: values.startDate ?? null,
        endDate: values.endDate ?? null,
        notes: values.notes ?? null,
      });
      return { success: true } as const;
    }),
  deleteTrip: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const user = await requirePlannerAccess(ctx.user.openId);
      await deleteSavedTrip(user.id, input.id);
      return { success: true } as const;
    }),
  createNote: protectedProcedure.input(noteInputSchema).mutation(async ({ ctx, input }) => {
    const user = await requirePlannerAccess(ctx.user.openId);
    await createPlanningNote({ userId: user.id, content: input.content });
    return { success: true } as const;
  }),
  updateNote: protectedProcedure
    .input(noteInputSchema.extend({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const user = await requirePlannerAccess(ctx.user.openId);
      await updatePlanningNote(user.id, input.id, input.content);
      return { success: true } as const;
    }),
  deleteNote: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const user = await requirePlannerAccess(ctx.user.openId);
      await deletePlanningNote(user.id, input.id);
      return { success: true } as const;
    }),
});
