import { NextRequest, NextResponse } from "next/server";
import { eq, and, lt } from "drizzle-orm";
import { createDb } from "@do-kitu/db";
import {
  orders,
  transactions,
  freelancerProfiles,
} from "@do-kitu/db/schema";

// This endpoint is called by Vercel Cron to auto-complete orders
// that have been in "delivered" status for 72+ hours without client action.
//
// vercel.json cron config:
// { "crons": [{ "path": "/api/cron/auto-complete", "schedule": "0 */6 * * *" }] }

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = createDb(process.env.DATABASE_URL!);
  const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000);

  const staleOrders = await db.query.orders.findMany({
    where: and(eq(orders.status, "delivered"), lt(orders.deliveredAt, cutoff)),
  });

  let completed = 0;
  const errors: string[] = [];

  for (const order of staleOrders) {
    try {
      // Mark completed
      await db
        .update(orders)
        .set({ status: "completed", completedAt: new Date() })
        .where(eq(orders.id, order.id));

      const freelancerPayout = order.agreedPrice - order.freelancerFee;

      // Create financial transactions
      await db.insert(transactions).values([
        {
          orderId: order.id,
          userId: order.freelancerId,
          type: "escrow_release" as const,
          amount: order.agreedPrice + order.clientFee,
          status: "completed" as const,
        },
        {
          orderId: order.id,
          userId: order.freelancerId,
          type: "payout" as const,
          amount: freelancerPayout,
          status: "pending" as const,
        },
        {
          orderId: order.id,
          userId: order.freelancerId,
          type: "platform_fee" as const,
          amount: order.platformTotal,
          status: "completed" as const,
        },
      ]);

      // Increment freelancer completed jobs count
      const profile = await db.query.freelancerProfiles.findFirst({
        where: eq(freelancerProfiles.userId, order.freelancerId),
        columns: { completedJobs: true },
      });
      if (profile) {
        await db
          .update(freelancerProfiles)
          .set({ completedJobs: profile.completedJobs + 1 })
          .where(eq(freelancerProfiles.userId, order.freelancerId));
      }

      completed++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`Order ${order.id}: ${msg}`);
      console.error(`[Auto-complete Error] Order ${order.id}:`, err);
    }
  }

  console.log(
    `[Auto-complete Cron] ${completed}/${staleOrders.length} orders auto-completed`
  );

  return NextResponse.json({
    ok: true,
    found: staleOrders.length,
    completed,
    errors: errors.length > 0 ? errors : undefined,
  });
}
