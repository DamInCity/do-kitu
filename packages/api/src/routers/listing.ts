import { z } from "zod";
import { eq, and, ilike, gte, lte, desc, asc, sql } from "drizzle-orm";
import { serviceListings } from "@do-kitu/db/schema";
import { protectedProcedure, publicProcedure, router } from "../trpc";

export const listingRouter = router({
  // Featured listings for the landing page
  featured: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.query.serviceListings.findMany({
      where: eq(serviceListings.status, "active"),
      with: {
        freelancer: {
          columns: { id: true, fullName: true, avatarUrl: true, isVerified: true },
          with: {
            freelancerProfile: { columns: { ratingAvg: true, reviewCount: true } },
          },
        },
        category: true,
      },
      orderBy: [desc(serviceListings.createdAt)],
      limit: 8,
    });
  }),

  // Create a new service listing
  create: protectedProcedure
    .input(
      z.object({
        categoryId: z.string().uuid(),
        title: z.string().min(5).max(255),
        description: z.string().min(20).max(5000),
        price: z.number().int().positive(), // KES cents
        deliveryDays: z.number().int().positive().max(90),
        revisionsIncluded: z.number().int().min(0).max(10).default(1),
        images: z.array(z.string().url()).max(5).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [listing] = await ctx.db
        .insert(serviceListings)
        .values({
          freelancerId: ctx.userId,
          ...input,
          status: "draft",
        })
        .returning();
      return listing;
    }),

  // Update a listing (owner only)
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        title: z.string().min(5).max(255).optional(),
        description: z.string().min(20).max(5000).optional(),
        price: z.number().int().positive().optional(),
        deliveryDays: z.number().int().positive().max(90).optional(),
        revisionsIncluded: z.number().int().min(0).max(10).optional(),
        images: z.array(z.string().url()).max(5).optional(),
        categoryId: z.string().uuid().optional(),
        status: z.enum(["draft", "active", "paused"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const [updated] = await ctx.db
        .update(serviceListings)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(serviceListings.id, id),
            eq(serviceListings.freelancerId, ctx.userId)
          )
        )
        .returning();
      return updated;
    }),

  // Delete a listing (owner only)
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(serviceListings)
        .where(
          and(
            eq(serviceListings.id, input.id),
            eq(serviceListings.freelancerId, ctx.userId)
          )
        );
      return { success: true };
    }),

  // Get a single listing by ID (public)
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const listing = await ctx.db.query.serviceListings.findFirst({
        where: eq(serviceListings.id, input.id),
        with: {
          freelancer: {
            columns: {
              id: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
              location: true,
            },
            with: {
              freelancerProfile: true,
            },
          },
          category: true,
        },
      });
      return listing ?? null;
    }),

  // List my listings (freelancer dashboard)
  myListings: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.serviceListings.findMany({
      where: eq(serviceListings.freelancerId, ctx.userId),
      with: { category: true },
      orderBy: [desc(serviceListings.createdAt)],
    });
  }),

  // Search / browse listings (public)
  search: publicProcedure
    .input(
      z.object({
        query: z.string().optional(),
        categoryId: z.string().uuid().optional(),
        minPrice: z.number().int().optional(),
        maxPrice: z.number().int().optional(),
        sortBy: z.enum(["newest", "price_asc", "price_desc", "rating"]).default("newest"),
        cursor: z.number().int().default(0),
        limit: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(serviceListings.status, "active")];

      if (input.categoryId) {
        conditions.push(eq(serviceListings.categoryId, input.categoryId));
      }
      if (input.minPrice !== undefined) {
        conditions.push(gte(serviceListings.price, input.minPrice));
      }
      if (input.maxPrice !== undefined) {
        conditions.push(lte(serviceListings.price, input.maxPrice));
      }

      const where = and(...conditions);

      let orderBy;
      switch (input.sortBy) {
        case "price_asc":
          orderBy = [asc(serviceListings.price)];
          break;
        case "price_desc":
          orderBy = [desc(serviceListings.price)];
          break;
        default:
          orderBy = [desc(serviceListings.createdAt)];
      }

      // If query provided, add text search
      const baseQuery = input.query
        ? and(
            where,
            sql`to_tsvector('english', ${serviceListings.title} || ' ' || ${serviceListings.description}) @@ plainto_tsquery('english', ${input.query})`
          )
        : where;

      const items = await ctx.db.query.serviceListings.findMany({
        where: baseQuery,
        with: {
          freelancer: {
            columns: {
              id: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
            },
            with: {
              freelancerProfile: {
                columns: {
                  ratingAvg: true,
                  reviewCount: true,
                },
              },
            },
          },
          category: true,
        },
        orderBy,
        offset: input.cursor,
        limit: input.limit + 1, // fetch one extra for cursor
      });

      const hasMore = items.length > input.limit;
      if (hasMore) items.pop();

      return {
        items,
        nextCursor: hasMore ? input.cursor + input.limit : null,
      };
    }),
});
