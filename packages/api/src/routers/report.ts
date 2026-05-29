import { z } from "zod";
import { eq, and, desc, count } from "drizzle-orm";
import { reports } from "@do-kitu/db/schema";
import { protectedProcedure, adminProcedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";

export const reportRouter = router({
  // Submit a report / flag
  create: protectedProcedure
    .input(
      z.object({
        targetType: z.enum(["user", "service_listing", "review", "job_post"]),
        targetId: z.string().uuid(),
        reason: z.string().min(5).max(255),
        description: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user already reported this exact target
      const existing = await ctx.db.query.reports.findFirst({
        where: and(
          eq(reports.reporterId, ctx.userId),
          eq(reports.targetType, input.targetType),
          eq(reports.targetId, input.targetId)
        ),
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already reported this content",
        });
      }

      // Cannot report yourself
      if (input.targetType === "user" && input.targetId === ctx.userId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You cannot report yourself",
        });
      }

      const [report] = await ctx.db
        .insert(reports)
        .values({
          reporterId: ctx.userId,
          targetType: input.targetType,
          targetId: input.targetId,
          reason: input.reason,
          description: input.description ?? null,
        })
        .returning();

      return report;
    }),

  // ─── ADMIN ENDPOINTS ───────────────────────────────────

  // List all pending reports (admin only)
  listPending: adminProcedure
    .input(
      z.object({
        status: z.enum(["pending", "reviewed", "action_taken", "dismissed"]).default("pending"),
        cursor: z.number().int().default(0),
        limit: z.number().int().min(1).max(50).default(20),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      const status = input?.status ?? "pending";
      const cursor = input?.cursor ?? 0;
      const limit = input?.limit ?? 20;

      const items = await ctx.db.query.reports.findMany({
        where: eq(reports.status, status),
        with: {
          reporter: {
            columns: { id: true, fullName: true, avatarUrl: true },
          },
        },
        orderBy: [desc(reports.createdAt)],
        offset: cursor,
        limit: limit + 1,
      });

      const hasMore = items.length > limit;
      if (hasMore) items.pop();

      return {
        items,
        nextCursor: hasMore ? cursor + limit : null,
      };
    }),

  // Get report counts by status (admin dashboard)
  getCounts: adminProcedure.query(async ({ ctx }) => {
    const result = await ctx.db
      .select({
        status: reports.status,
        count: count(reports.id),
      })
      .from(reports)
      .groupBy(reports.status);

    const counts: Record<string, number> = {
      pending: 0,
      reviewed: 0,
      action_taken: 0,
      dismissed: 0,
    };

    for (const row of result) {
      counts[row.status] = row.count;
    }

    return counts;
  }),

  // Update report status (admin only)
  updateStatus: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        status: z.enum(["reviewed", "action_taken", "dismissed"]),
        adminNotes: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const report = await ctx.db.query.reports.findFirst({
        where: eq(reports.id, input.id),
      });
      if (!report)
        throw new TRPCError({ code: "NOT_FOUND", message: "Report not found" });

      const [updated] = await ctx.db
        .update(reports)
        .set({
          status: input.status,
          adminNotes: input.adminNotes ?? report.adminNotes,
          resolvedAt: new Date(),
        })
        .where(eq(reports.id, input.id))
        .returning();

      return updated;
    }),
});
