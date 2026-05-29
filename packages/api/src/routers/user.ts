import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { users, serviceListings } from "@do-kitu/db/schema";
import { publicProcedure, protectedProcedure, router } from "../trpc";

export const userRouter = router({
  // Get current user profile
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.userId),
      with: {
        freelancerProfile: true,
      },
    });
    return user ?? null;
  }),

  // Update current user profile
  update: protectedProcedure
    .input(
      z.object({
        fullName: z.string().min(2).max(255).optional(),
        phone: z.string().max(20).optional(),
        bio: z.string().max(1000).optional(),
        location: z.string().max(255).optional(),
        avatarUrl: z.string().url().optional(),
        role: z.enum(["client", "freelancer", "both"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(users)
        .set({
          ...input,
          updatedAt: new Date(),
        })
        .where(eq(users.id, ctx.userId))
        .returning();
      return updated;
    }),

  // Upload ID document URL for verification
  uploadIdDocument: protectedProcedure
    .input(
      z.object({
        idDocumentUrl: z.string().url(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(users)
        .set({
          idDocumentUrl: input.idDocumentUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, ctx.userId))
        .returning();
      return updated;
    }),

  // Get public profile by ID
  getPublicProfile: publicProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.id, input.userId),
        columns: {
          id: true,
          fullName: true,
          avatarUrl: true,
          role: true,
          isVerified: true,
          bio: true,
          location: true,
          createdAt: true,
        },
        with: {
          freelancerProfile: true,
          reviewsReceived: {
            limit: 10,
            orderBy: (reviews, { desc }) => [desc(reviews.createdAt)],
            with: {
              reviewer: {
                columns: {
                  id: true,
                  fullName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      });

      if (!user) return null;

      // Also fetch their active listings
      const listings = await ctx.db.query.serviceListings.findMany({
        where: eq(serviceListings.freelancerId, input.userId),
        with: { category: true },
        orderBy: [desc(serviceListings.createdAt)],
        limit: 12,
      });

      return { ...user, listings };
    }),
});
