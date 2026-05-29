import { z } from "zod";
import { eq, and, desc, avg, count, sql } from "drizzle-orm";
import {
  reviews,
  orders,
  freelancerProfiles,
  users,
} from "@do-kitu/db/schema";
import { protectedProcedure, publicProcedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";
import { createNotification } from "../lib/notifications";

export const reviewRouter = router({
  // Check if current user can review a specific order
  canReview: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) return { canReview: false, reason: "Order not found" };
      if (order.status !== "completed")
        return { canReview: false, reason: "Order is not completed" };

      const isParticipant =
        order.clientId === ctx.userId || order.freelancerId === ctx.userId;
      if (!isParticipant)
        return { canReview: false, reason: "You are not part of this order" };

      // Check if user already reviewed this order
      const existing = await ctx.db.query.reviews.findFirst({
        where: and(
          eq(reviews.orderId, input.orderId),
          eq(reviews.reviewerId, ctx.userId)
        ),
      });
      if (existing)
        return {
          canReview: false,
          reason: "You have already reviewed this order",
          existingReview: existing,
        };

      // Determine who would be reviewed
      const revieweeId =
        order.clientId === ctx.userId
          ? order.freelancerId
          : order.clientId;

      return { canReview: true, revieweeId };
    }),

  // Submit a review for a completed order
  create: protectedProcedure
    .input(
      z.object({
        orderId: z.string().uuid(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Fetch the order
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order)
        throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
      if (order.status !== "completed") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You can only review completed orders",
        });
      }

      // Ensure the user is a participant
      const isClient = order.clientId === ctx.userId;
      const isFreelancer = order.freelancerId === ctx.userId;
      if (!isClient && !isFreelancer) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not part of this order",
        });
      }

      // The reviewee is the other party
      const revieweeId = isClient ? order.freelancerId : order.clientId;

      // Check for duplicate review
      const existing = await ctx.db.query.reviews.findFirst({
        where: and(
          eq(reviews.orderId, input.orderId),
          eq(reviews.reviewerId, ctx.userId)
        ),
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already reviewed this order",
        });
      }

      // Insert the review
      const [review] = await ctx.db
        .insert(reviews)
        .values({
          orderId: input.orderId,
          reviewerId: ctx.userId,
          revieweeId,
          rating: input.rating,
          comment: input.comment ?? null,
        })
        .returning();

      // Auto-update rating_avg and review_count on the freelancer profile
      // (reviews received by the freelancer)
      await updateFreelancerRating(ctx.db, revieweeId);

      // Notify the reviewee
      await createNotification(ctx.db, {
        userId: revieweeId,
        type: "review_received",
        title: `New ${input.rating}★ review`,
        body: input.comment
          ? input.comment.slice(0, 100) + (input.comment.length > 100 ? "…" : "")
          : "You received a new review",
        data: { orderId: input.orderId },
      });

      return review;
    }),

  // Get reviews for a specific order
  getForOrder: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // Verify caller is a participant
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId && order.freelancerId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return ctx.db.query.reviews.findMany({
        where: eq(reviews.orderId, input.orderId),
        with: {
          reviewer: {
            columns: { id: true, fullName: true, avatarUrl: true },
          },
          reviewee: {
            columns: { id: true, fullName: true, avatarUrl: true },
          },
        },
        orderBy: [desc(reviews.createdAt)],
      });
    }),

  // Get reviews received by a user (public)
  getForUser: publicProcedure
    .input(
      z.object({
        userId: z.string().uuid(),
        cursor: z.number().int().default(0),
        limit: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const items = await ctx.db.query.reviews.findMany({
        where: eq(reviews.revieweeId, input.userId),
        with: {
          reviewer: {
            columns: { id: true, fullName: true, avatarUrl: true },
          },
          order: {
            columns: { id: true, orderType: true },
            with: {
              serviceListing: { columns: { id: true, title: true } },
              jobPost: { columns: { id: true, title: true } },
            },
          },
        },
        orderBy: [desc(reviews.createdAt)],
        offset: input.cursor,
        limit: input.limit + 1,
      });

      const hasMore = items.length > input.limit;
      if (hasMore) items.pop();

      return {
        items,
        nextCursor: hasMore ? input.cursor + input.limit : null,
      };
    }),

  // Get review summary stats for a user (public)
  getSummary: publicProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.db
        .select({
          avgRating: avg(reviews.rating),
          totalCount: count(reviews.id),
          stars5: count(
            sql`CASE WHEN ${reviews.rating} = 5 THEN 1 END`
          ),
          stars4: count(
            sql`CASE WHEN ${reviews.rating} = 4 THEN 1 END`
          ),
          stars3: count(
            sql`CASE WHEN ${reviews.rating} = 3 THEN 1 END`
          ),
          stars2: count(
            sql`CASE WHEN ${reviews.rating} = 2 THEN 1 END`
          ),
          stars1: count(
            sql`CASE WHEN ${reviews.rating} = 1 THEN 1 END`
          ),
        })
        .from(reviews)
        .where(eq(reviews.revieweeId, input.userId));

      const stats = result[0];
      return {
        avgRating: stats?.avgRating ? parseFloat(String(stats.avgRating)) : 0,
        totalCount: stats?.totalCount ?? 0,
        breakdown: {
          5: stats?.stars5 ?? 0,
          4: stats?.stars4 ?? 0,
          3: stats?.stars3 ?? 0,
          2: stats?.stars2 ?? 0,
          1: stats?.stars1 ?? 0,
        },
      };
    }),

  // Get reviews for a specific service listing (public)
  getForListing: publicProcedure
    .input(
      z.object({
        listingId: z.string().uuid(),
        cursor: z.number().int().default(0),
        limit: z.number().int().min(1).max(50).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      // Reviews for orders that originated from this listing
      const items = await ctx.db.query.reviews.findMany({
        where: sql`${reviews.orderId} IN (
          SELECT id FROM orders WHERE service_listing_id = ${input.listingId}
        )`,
        with: {
          reviewer: {
            columns: { id: true, fullName: true, avatarUrl: true },
          },
        },
        orderBy: [desc(reviews.createdAt)],
        offset: input.cursor,
        limit: input.limit + 1,
      });

      const hasMore = items.length > input.limit;
      if (hasMore) items.pop();

      return {
        items,
        nextCursor: hasMore ? input.cursor + input.limit : null,
      };
    }),
});

/**
 * Recalculate and update freelancer profile rating_avg + review_count
 * This acts as our "DB trigger" — called after every review insert.
 */
async function updateFreelancerRating(db: any, userId: string) {
  const result = await db
    .select({
      avgRating: avg(reviews.rating),
      totalCount: count(reviews.id),
    })
    .from(reviews)
    .where(eq(reviews.revieweeId, userId));

  const stats = result[0];
  if (!stats) return;

  const newAvg = stats.avgRating ? parseFloat(String(stats.avgRating)) : 0;
  const newCount = stats.totalCount ?? 0;

  // Only update if this user has a freelancer profile
  const profile = await db.query.freelancerProfiles.findFirst({
    where: eq(freelancerProfiles.userId, userId),
    columns: { id: true },
  });

  if (profile) {
    await db
      .update(freelancerProfiles)
      .set({
        ratingAvg: Math.round(newAvg * 100) / 100, // 2 decimal places
        reviewCount: newCount,
        updatedAt: new Date(),
      })
      .where(eq(freelancerProfiles.userId, userId));
  }
}
