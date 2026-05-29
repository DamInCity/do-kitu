import { NextRequest, NextResponse } from "next/server";
import { createDb } from "@do-kitu/db";
import { orders, transactions } from "@do-kitu/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * M-Pesa STK Push Callback
 * Safaricom posts to this URL after the customer completes (or cancels) the payment.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as MpesaCallbackBody;
    const callback = body?.Body?.stkCallback;

    if (!callback) {
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid callback" });
    }

    const { CheckoutRequestID, ResultCode, ResultDesc } = callback;

    console.log("[M-Pesa Callback]", { CheckoutRequestID, ResultCode, ResultDesc });

    const db = createDb(process.env.DATABASE_URL!);

    if (ResultCode === 0) {
      // Payment successful — extract M-Pesa receipt
      const items = callback.CallbackMetadata?.Item ?? [];
      const mpesaReceipt =
        items.find((i) => i.Name === "MpesaReceiptNumber")?.Value?.toString() ?? "";

      // Find the order by checkout ID
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.mpesaCheckoutId, CheckoutRequestID))
        .limit(1);

      if (order) {
        // Update order to escrow_funded
        await db
          .update(orders)
          .set({
            status: "escrow_funded",
            fundedAt: new Date(),
          })
          .where(eq(orders.id, order.id));

        // Update the transaction record
        await db
          .update(transactions)
          .set({
            status: "completed",
            mpesaRef: mpesaReceipt || CheckoutRequestID,
          })
          .where(
            and(
              eq(transactions.orderId, order.id),
              eq(transactions.type, "escrow_in"),
              eq(transactions.status, "pending")
            )
          );
      }
    } else {
      // Payment failed or cancelled
      // Find the pending transaction and mark it failed
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.mpesaCheckoutId, CheckoutRequestID))
        .limit(1);

      if (order) {
        await db
          .update(transactions)
          .set({ status: "failed" })
          .where(
            and(
              eq(transactions.orderId, order.id),
              eq(transactions.type, "escrow_in"),
              eq(transactions.status, "pending")
            )
          );
      }
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("[M-Pesa Callback Error]", error);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Internal error" });
  }
}

// Type definitions for M-Pesa callback body
interface MpesaCallbackBody {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{ Name: string; Value?: string | number }>;
      };
    };
  };
}
