import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { notifications } from "@do-kitu/db/schema";
import { eq, desc, and, isNull, sql } from "drizzle-orm";

export const notificationRouter = router({
  /** Get paginated notifications for the current user */
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().uuid().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { limit, cursor } = input;

      const conditions = [eq(notifications.userId, ctx.userId)];

      if (cursor) {
        const cursorRow = await ctx.db.query.notifications.findFirst({
          where: eq(notifications.id, cursor),
          columns: { createdAt: true },
        });
        if (cursorRow) {
          conditions.push(
            sql`${notifications.createdAt} < ${cursorRow.createdAt}`
          );
        }
      }

      const items = await ctx.db.query.notifications.findMany({
        where: and(...conditions),
        orderBy: [desc(notifications.createdAt)],
        limit: limit + 1,
      });

      let nextCursor: string | undefined;
      if (items.length > limit) {
        const next = items.pop()!;
        nextCursor = next.id;
      }

      return { items, nextCursor };
    }),

  /** Get unread notification count */
  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    const result = await ctx.db
      .select({ count: sql<number>`count(*)::int` })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, ctx.userId),
          isNull(notifications.readAt)
        )
      );

    return result[0]?.count ?? 0;
  }),

  /** Mark a single notification as read */
  markRead: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(notifications)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(notifications.id, input.id),
            eq(notifications.userId, ctx.userId)
          )
        );
      return { success: true };
    }),

  /** Mark all notifications as read */
  markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
    await ctx.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.userId, ctx.userId),
          isNull(notifications.readAt)
        )
      );
    return { success: true };
  }),

  /** Delete a single notification */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, input.id),
            eq(notifications.userId, ctx.userId)
          )
        );
      return { success: true };
    }),
});
