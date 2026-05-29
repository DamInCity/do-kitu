import { z } from "zod";
import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { jobPosts } from "@do-kitu/db/schema";
import { protectedProcedure, publicProcedure, router } from "../trpc";

export const jobRouter = router({
  // Create a new job post
  create: protectedProcedure
    .input(
      z.object({
        categoryId: z.string().uuid(),
        title: z.string().min(5).max(255),
        description: z.string().min(20).max(5000),
        budgetMin: z.number().int().positive(),
        budgetMax: z.number().int().positive(),
        deadline: z.string().datetime().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [job] = await ctx.db
        .insert(jobPosts)
        .values({
          clientId: ctx.userId,
          ...input,
          deadline: input.deadline ? new Date(input.deadline) : null,
        })
        .returning();
      return job;
    }),

  // Update a job post (owner only)
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        title: z.string().min(5).max(255).optional(),
        description: z.string().min(20).max(5000).optional(),
        budgetMin: z.number().int().positive().optional(),
        budgetMax: z.number().int().positive().optional(),
        deadline: z.string().datetime().optional(),
        categoryId: z.string().uuid().optional(),
        status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, deadline, ...data } = input;
      const [updated] = await ctx.db
        .update(jobPosts)
        .set({
          ...data,
          ...(deadline ? { deadline: new Date(deadline) } : {}),
          updatedAt: new Date(),
        })
        .where(
          and(eq(jobPosts.id, id), eq(jobPosts.clientId, ctx.userId))
        )
        .returning();
      return updated;
    }),

  // Delete a job post (owner only)
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(jobPosts)
        .where(
          and(eq(jobPosts.id, input.id), eq(jobPosts.clientId, ctx.userId))
        );
      return { success: true };
    }),

  // Get a single job post by ID (public)
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const job = await ctx.db.query.jobPosts.findFirst({
        where: eq(jobPosts.id, input.id),
        with: {
          client: {
            columns: {
              id: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
              location: true,
            },
          },
          category: true,
          proposals: {
            columns: {
              id: true,
            },
          },
        },
      });
      return job ?? null;
    }),

  // List my jobs (client dashboard)
  myJobs: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.jobPosts.findMany({
      where: eq(jobPosts.clientId, ctx.userId),
      with: {
        category: true,
        proposals: {
          columns: { id: true, status: true },
        },
      },
      orderBy: [desc(jobPosts.createdAt)],
    });
  }),

  // Search / browse jobs (public)
  search: publicProcedure
    .input(
      z.object({
        query: z.string().optional(),
        categoryId: z.string().uuid().optional(),
        minBudget: z.number().int().optional(),
        maxBudget: z.number().int().optional(),
        sortBy: z.enum(["newest", "budget_asc", "budget_desc"]).default("newest"),
        cursor: z.number().int().default(0),
        limit: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(jobPosts.status, "open")];

      if (input.categoryId) {
        conditions.push(eq(jobPosts.categoryId, input.categoryId));
      }
      if (input.minBudget !== undefined) {
        conditions.push(gte(jobPosts.budgetMax, input.minBudget));
      }
      if (input.maxBudget !== undefined) {
        conditions.push(lte(jobPosts.budgetMin, input.maxBudget));
      }

      const where = and(...conditions);

      let orderBy;
      switch (input.sortBy) {
        case "budget_asc":
          orderBy = [asc(jobPosts.budgetMin)];
          break;
        case "budget_desc":
          orderBy = [desc(jobPosts.budgetMax)];
          break;
        default:
          orderBy = [desc(jobPosts.createdAt)];
      }

      const baseQuery = input.query
        ? and(
            where,
            sql`to_tsvector('english', ${jobPosts.title} || ' ' || ${jobPosts.description}) @@ plainto_tsquery('english', ${input.query})`
          )
        : where;

      const items = await ctx.db.query.jobPosts.findMany({
        where: baseQuery,
        with: {
          client: {
            columns: {
              id: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
            },
          },
          category: true,
          proposals: {
            columns: { id: true },
          },
        },
        orderBy,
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
