import { z } from "zod";
import { eq } from "drizzle-orm";
import { freelancerProfiles } from "@do-kitu/db/schema";
import { protectedProcedure, router } from "../trpc";

export const freelancerRouter = router({
  // Get or create freelancer profile for current user
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.query.freelancerProfiles.findFirst({
      where: eq(freelancerProfiles.userId, ctx.userId),
    });
    return profile ?? null;
  }),

  // Update freelancer profile (upsert)
  updateProfile: protectedProcedure
    .input(
      z.object({
        headline: z.string().max(255).optional(),
        skills: z.array(z.string()).max(20).optional(),
        hourlyRate: z.number().int().positive().optional(),
        availability: z.enum(["available", "busy", "unavailable"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if profile exists
      const existing = await ctx.db.query.freelancerProfiles.findFirst({
        where: eq(freelancerProfiles.userId, ctx.userId),
      });

      if (existing) {
        const [updated] = await ctx.db
          .update(freelancerProfiles)
          .set({
            ...input,
            updatedAt: new Date(),
          })
          .where(eq(freelancerProfiles.userId, ctx.userId))
          .returning();
        return updated;
      }

      // Create new profile
      const [created] = await ctx.db
        .insert(freelancerProfiles)
        .values({
          userId: ctx.userId,
          ...input,
        })
        .returning();
      return created;
    }),
});
