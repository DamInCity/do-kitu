import { NextRequest, NextResponse } from "next/server";
import { createDb } from "@do-kitu/db";
import { orders, transactions } from "@do-kitu/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * DEV ONLY: Simulate M-Pesa payment success for an order.
 * POST /api/mpesa/simulate { orderId: string }
 */
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const { orderId } = (await req.json()) as { orderId: string };
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const db = createDb(process.env.DATABASE_URL!);

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (order.status !== "pending_payment") {
    return NextResponse.json({ error: "Order is not pending payment" }, { status: 400 });
  }

  // Simulate successful payment
  await db
    .update(orders)
    .set({
      status: "escrow_funded",
      fundedAt: new Date(),
    })
    .where(eq(orders.id, orderId));

  // Update the transaction
  const fakeReceipt = `SIM${Date.now().toString(36).toUpperCase()}`;
  await db
    .update(transactions)
    .set({
      status: "completed",
      mpesaRef: fakeReceipt,
    })
    .where(
      and(
        eq(transactions.orderId, orderId),
        eq(transactions.type, "escrow_in"),
        eq(transactions.status, "pending")
      )
    );

  return NextResponse.json({ success: true, status: "escrow_funded", mpesaRef: fakeReceipt });
}
