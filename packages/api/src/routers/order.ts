import { z } from "zod";
import { eq, and, or, desc, lt } from "drizzle-orm";
import {
  orders,
  serviceListings,
  transactions,
  orderDeliveries,
  disputes,
  freelancerProfiles,
} from "@do-kitu/db/schema";
import { protectedProcedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";
import { createNotification } from "../lib/notifications";

export const orderRouter = router({
  // Purchase a service listing directly (Fiverr flow)
  purchaseListing: protectedProcedure
    .input(z.object({ listingId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const listing = await ctx.db.query.serviceListings.findFirst({
        where: eq(serviceListings.id, input.listingId),
      });
      if (!listing) throw new TRPCError({ code: "NOT_FOUND", message: "Service listing not found" });
      if (listing.status !== "active") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This service is not currently available" });
      }
      if (listing.freelancerId === ctx.userId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot purchase your own service" });
      }

      const agreedPrice = listing.price;
      const clientFee = Math.round(agreedPrice * 0.05);
      const freelancerFee = Math.round(agreedPrice * 0.05);
      const platformTotal = clientFee + freelancerFee;

      const [order] = await ctx.db
        .insert(orders)
        .values({
          orderType: "gig_purchase",
          serviceListingId: input.listingId,
          clientId: ctx.userId,
          freelancerId: listing.freelancerId,
          agreedPrice,
          clientFee,
          freelancerFee,
          platformTotal,
          status: "pending_payment",
        })
        .returning();

      // Notify the freelancer about the new order
      await createNotification(ctx.db, {
        userId: listing.freelancerId,
        type: "order_created",
        title: "New order received!",
        body: `Someone ordered your service "${listing.title}"`,
        data: { orderId: order.id, listingId: listing.id },
      });

      return order;
    }),

  // Get order by ID (participants only)
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.id),
        with: {
          serviceListing: { columns: { id: true, title: true, deliveryDays: true, revisionsIncluded: true } },
          jobPost: { columns: { id: true, title: true } },
          client: { columns: { id: true, fullName: true, avatarUrl: true, isVerified: true } },
          freelancer: { columns: { id: true, fullName: true, avatarUrl: true, isVerified: true } },
          transactions: true,
          deliveries: { orderBy: (d, { desc }) => [desc(d.createdAt)] },
        },
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId && order.freelancerId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return order;
    }),

  // List my orders (both client and freelancer)
  myOrders: protectedProcedure
    .input(
      z.object({
        role: z.enum(["client", "freelancer"]).optional(),
        status: z.string().optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];

      if (input?.role === "client") {
        conditions.push(eq(orders.clientId, ctx.userId));
      } else if (input?.role === "freelancer") {
        conditions.push(eq(orders.freelancerId, ctx.userId));
      } else {
        conditions.push(
          or(
            eq(orders.clientId, ctx.userId),
            eq(orders.freelancerId, ctx.userId)
          )!
        );
      }

      const where = conditions.length === 1 ? conditions[0] : and(...conditions);

      return ctx.db.query.orders.findMany({
        where,
        with: {
          serviceListing: { columns: { id: true, title: true } },
          jobPost: { columns: { id: true, title: true } },
          client: { columns: { id: true, fullName: true, avatarUrl: true } },
          freelancer: { columns: { id: true, fullName: true, avatarUrl: true } },
        },
        orderBy: [desc(orders.createdAt)],
      });
    }),

  // Initiate M-Pesa payment for an order
  initiatePayment: protectedProcedure
    .input(
      z.object({
        orderId: z.string().uuid(),
        phoneNumber: z.string().regex(/^254\d{9}$/, "Phone must be in format 254XXXXXXXXX"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the client can pay for this order" });
      }
      if (order.status !== "pending_payment") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This order is not awaiting payment" });
      }

      // Total the client pays = agreed price + client fee
      const totalAmount = order.agreedPrice + order.clientFee;
      const amountKES = Math.round(totalAmount / 100); // Convert cents to whole KES

      // Call M-Pesa STK Push
      const mpesaResult = await stkPush({
        phoneNumber: input.phoneNumber,
        amount: amountKES,
        accountReference: order.id.slice(0, 12).toUpperCase(),
        transactionDesc: `Do Kitu Order Payment`,
      });

      if (!mpesaResult.success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: mpesaResult.error || "Failed to initiate M-Pesa payment",
        });
      }

      // Store the checkout request ID
      await ctx.db
        .update(orders)
        .set({ mpesaCheckoutId: mpesaResult.checkoutRequestId })
        .where(eq(orders.id, input.orderId));

      // Log the pending transaction
      await ctx.db.insert(transactions).values({
        orderId: input.orderId,
        userId: ctx.userId,
        type: "escrow_in",
        amount: totalAmount,
        mpesaRef: mpesaResult.checkoutRequestId,
        status: "pending",
      });

      return {
        success: true,
        checkoutRequestId: mpesaResult.checkoutRequestId,
        message: "Check your phone for the M-Pesa prompt",
      };
    }),

  // Check payment status (poll from client)
  checkPaymentStatus: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
        columns: { id: true, status: true, clientId: true, mpesaCheckoutId: true },
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return { status: order.status, funded: order.status !== "pending_payment" };
    }),

  // ─── PHASE 4: ORDER LIFECYCLE ─────────────────────────

  // Freelancer starts work (escrow_funded → in_progress)
  startWork: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.freelancerId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the freelancer can start work" });
      }
      if (order.status !== "escrow_funded") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Order must be escrow-funded to start work" });
      }

      const [updated] = await ctx.db
        .update(orders)
        .set({ status: "in_progress" })
        .where(eq(orders.id, input.orderId))
        .returning();

      // Notify the client that work has started
      await createNotification(ctx.db, {
        userId: order.clientId,
        type: "work_started",
        title: "Work has started on your order",
        body: "The freelancer has begun working on your order",
        data: { orderId: order.id },
      });

      return updated;
    }),

  // Freelancer submits delivery (in_progress | revision_requested → delivered)
  submitDelivery: protectedProcedure
    .input(
      z.object({
        orderId: z.string().uuid(),
        message: z.string().min(10, "Delivery message must be at least 10 characters"),
        attachments: z.array(z.string().url()).max(10).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.freelancerId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the freelancer can submit deliveries" });
      }
      if (order.status !== "in_progress" && order.status !== "revision_requested") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Order must be in progress to submit a delivery" });
      }

      // Insert delivery record
      const [delivery] = await ctx.db
        .insert(orderDeliveries)
        .values({
          orderId: input.orderId,
          message: input.message,
          attachments: input.attachments ?? null,
        })
        .returning();

      // Update order status to delivered
      await ctx.db
        .update(orders)
        .set({ status: "delivered", deliveredAt: new Date() })
        .where(eq(orders.id, input.orderId));

      // Notify the client about the delivery
      await createNotification(ctx.db, {
        userId: order.clientId,
        type: "delivery_submitted",
        title: "Delivery submitted!",
        body: "The freelancer has submitted a delivery for your order. Please review it.",
        data: { orderId: order.id },
      });

      return delivery;
    }),

  // Client approves delivery → completed + escrow release + payout
  approveDelivery: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the client can approve deliveries" });
      }
      if (order.status !== "delivered") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Order must be in delivered state to approve" });
      }

      // Complete the order
      await ctx.db
        .update(orders)
        .set({ status: "completed", completedAt: new Date() })
        .where(eq(orders.id, input.orderId));

      // Create escrow release + payout + platform fee transactions
      const freelancerPayout = order.agreedPrice - order.freelancerFee;

      await ctx.db.insert(transactions).values([
        {
          orderId: input.orderId,
          userId: order.freelancerId,
          type: "escrow_release" as const,
          amount: order.agreedPrice + order.clientFee,
          status: "completed" as const,
        },
        {
          orderId: input.orderId,
          userId: order.freelancerId,
          type: "payout" as const,
          amount: freelancerPayout,
          status: "pending" as const,
        },
        {
          orderId: input.orderId,
          userId: order.freelancerId,
          type: "platform_fee" as const,
          amount: order.platformTotal,
          status: "completed" as const,
        },
      ]);

      // Update freelancer profile stats
      await ctx.db
        .update(freelancerProfiles)
        .set({
          completedJobs: (
            await ctx.db.query.freelancerProfiles.findFirst({
              where: eq(freelancerProfiles.userId, order.freelancerId),
              columns: { completedJobs: true },
            })
          )!.completedJobs + 1,
        })
        .where(eq(freelancerProfiles.userId, order.freelancerId));

      // Initiate B2C payout (or simulate in dev)
      try {
        await initiateB2CPayout({
          freelancerId: order.freelancerId,
          amountCents: freelancerPayout,
          orderId: input.orderId,
        });
      } catch (err) {
        console.error("[B2C Payout Error]", err);
        // Payout failure doesn't block order completion — admin can retry
      }

      // Notify the freelancer that the order is completed and payment is coming
      await createNotification(ctx.db, {
        userId: order.freelancerId,
        type: "order_completed",
        title: "Order completed! 🎉",
        body: "Your delivery was approved. Payment is being processed.",
        data: { orderId: order.id },
      });

      return { success: true };
    }),

  // Client requests revision (delivered → revision_requested)
  requestRevision: protectedProcedure
    .input(
      z.object({
        orderId: z.string().uuid(),
        reason: z.string().min(10, "Please describe what needs revision"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
        with: {
          serviceListing: { columns: { revisionsIncluded: true } },
          deliveries: { columns: { id: true } },
        },
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the client can request revisions" });
      }
      if (order.status !== "delivered") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Order must be in delivered state to request revision" });
      }

      // Enforce max revisions (deliveries count - 1 = revisions used)
      const maxRevisions = order.serviceListing?.revisionsIncluded ?? 2;
      const deliveryCount = order.deliveries?.length ?? 0;
      // First delivery is initial, subsequent are revisions
      if (deliveryCount > maxRevisions) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Maximum ${maxRevisions} revision${maxRevisions !== 1 ? "s" : ""} allowed. You've used all revisions.`,
        });
      }

      await ctx.db
        .update(orders)
        .set({ status: "revision_requested" })
        .where(eq(orders.id, input.orderId));

      // Store the revision request as a delivery record (from client side)
      await ctx.db.insert(orderDeliveries).values({
        orderId: input.orderId,
        message: `[Revision Request] ${input.reason}`,
      });

      // Notify the freelancer about the revision request
      await createNotification(ctx.db, {
        userId: order.freelancerId,
        type: "revision_requested",
        title: "Revision requested",
        body: input.reason,
        data: { orderId: order.id },
      });

      return { success: true };
    }),

  // Cancel order (client only, before in_progress)
  cancelOrder: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the client can cancel the order" });
      }
      if (!["pending_payment", "escrow_funded"].includes(order.status)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Orders can only be cancelled before work starts. Use disputes for active orders.",
        });
      }

      await ctx.db
        .update(orders)
        .set({ status: "cancelled" })
        .where(eq(orders.id, input.orderId));

      // Notify the freelancer about the cancellation
      await createNotification(ctx.db, {
        userId: order.freelancerId,
        type: "order_cancelled",
        title: "Order cancelled",
        body: "The client has cancelled the order",
        data: { orderId: order.id },
      });

      // If escrow was funded, create refund transaction
      if (order.status === "escrow_funded") {
        await ctx.db.insert(transactions).values({
          orderId: input.orderId,
          userId: order.clientId,
          type: "refund",
          amount: order.agreedPrice + order.clientFee,
          status: "pending",
        });
      }

      return { success: true };
    }),

  // Raise dispute (either party, active orders only)
  raiseDispute: protectedProcedure
    .input(
      z.object({
        orderId: z.string().uuid(),
        reason: z.string().max(255),
        description: z.string().min(20, "Please provide more detail"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const order = await ctx.db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (order.clientId !== ctx.userId && order.freelancerId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      if (["completed", "cancelled", "refunded", "disputed"].includes(order.status)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot dispute a closed order" });
      }

      // Create dispute
      const [dispute] = await ctx.db
        .insert(disputes)
        .values({
          orderId: input.orderId,
          raisedBy: ctx.userId,
          reason: input.reason,
          description: input.description,
        })
        .returning();

      // Move order to disputed
      await ctx.db
        .update(orders)
        .set({ status: "disputed" })
        .where(eq(orders.id, input.orderId));

      // Notify the other party about the dispute
      const otherPartyId =
        ctx.userId === order.clientId ? order.freelancerId : order.clientId;
      await createNotification(ctx.db, {
        userId: otherPartyId,
        type: "dispute_raised",
        title: "Dispute raised on your order",
        body: input.reason,
        data: { orderId: order.id },
      });

      return dispute;
    }),

  // Auto-complete orders delivered 72h+ ago (called by cron)
  autoCompleteDelivered: protectedProcedure
    .mutation(async ({ ctx }) => {
      const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000);

      const staleOrders = await ctx.db.query.orders.findMany({
        where: and(
          eq(orders.status, "delivered"),
          lt(orders.deliveredAt, cutoff)
        ),
      });

      let completed = 0;
      for (const order of staleOrders) {
        await ctx.db
          .update(orders)
          .set({ status: "completed", completedAt: new Date() })
          .where(eq(orders.id, order.id));

        const freelancerPayout = order.agreedPrice - order.freelancerFee;

        await ctx.db.insert(transactions).values([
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

        // Update freelancer stats
        const profile = await ctx.db.query.freelancerProfiles.findFirst({
          where: eq(freelancerProfiles.userId, order.freelancerId),
          columns: { completedJobs: true },
        });
        if (profile) {
          await ctx.db
            .update(freelancerProfiles)
            .set({ completedJobs: profile.completedJobs + 1 })
            .where(eq(freelancerProfiles.userId, order.freelancerId));
        }

        try {
          await initiateB2CPayout({
            freelancerId: order.freelancerId,
            amountCents: freelancerPayout,
            orderId: order.id,
          });
        } catch (err) {
          console.error("[Auto-complete B2C Payout Error]", order.id, err);
        }

        completed++;
      }

      return { completed, total: staleOrders.length };
    }),
});

// ==========================================
// M-Pesa Daraja API Helper
// ==========================================

interface StkPushParams {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
}

interface StkPushResult {
  success: boolean;
  checkoutRequestId?: string;
  error?: string;
}

async function getAccessToken(): Promise<string> {
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const env = process.env.MPESA_ENV || "sandbox";

  if (!consumerKey || !consumerSecret) {
    throw new Error("M-Pesa credentials not configured");
  }

  const baseUrl =
    env === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

  const res = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` } }
  );

  if (!res.ok) throw new Error("Failed to get M-Pesa access token");

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function stkPush(params: StkPushParams): Promise<StkPushResult> {
  const env = process.env.MPESA_ENV || "sandbox";
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;

  // In development without M-Pesa creds, simulate success
  if (!shortcode || !passkey || env === "sandbox") {
    if (!process.env.MPESA_CONSUMER_KEY) {
      console.log("[M-Pesa Dev Mode] Simulating STK Push for", params.phoneNumber, "amount:", params.amount);
      return {
        success: true,
        checkoutRequestId: `DEV_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      };
    }
  }

  try {
    const accessToken = await getAccessToken();

    const baseUrl =
      env === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke";

    const timestamp = new Date()
      .toISOString()
      .replace(/[-:T]/g, "")
      .slice(0, 14);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    const res = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: params.amount,
        PartyA: params.phoneNumber,
        PartyB: shortcode,
        PhoneNumber: params.phoneNumber,
        CallBackURL: `${callbackUrl}/api/mpesa/callback`,
        AccountReference: params.accountReference,
        TransactionDesc: params.transactionDesc,
      }),
    });

    const data = (await res.json()) as {
      ResponseCode?: string;
      CheckoutRequestID?: string;
      errorMessage?: string;
    };

    if (data.ResponseCode === "0") {
      return { success: true, checkoutRequestId: data.CheckoutRequestID };
    }

    return { success: false, error: data.errorMessage || "STK Push failed" };
  } catch (error) {
    console.error("[M-Pesa STK Push Error]", error);
    return { success: false, error: "M-Pesa service unavailable" };
  }
}

// ==========================================
// M-Pesa B2C Payout Helper
// ==========================================

interface B2CPayoutParams {
  freelancerId: string;
  amountCents: number;
  orderId: string;
}

async function initiateB2CPayout(params: B2CPayoutParams): Promise<void> {
  const env = process.env.MPESA_ENV || "sandbox";
  const shortcode = process.env.MPESA_B2C_SHORTCODE;
  const securityCredential = process.env.MPESA_B2C_SECURITY_CREDENTIAL;
  const initiatorName = process.env.MPESA_B2C_INITIATOR_NAME;

  // Dev mode — just log
  if (!shortcode || !securityCredential || !initiatorName) {
    console.log(
      `[B2C Dev Mode] Would pay freelancer ${params.freelancerId} KES ${Math.round(params.amountCents / 100)} for order ${params.orderId}`
    );
    return;
  }

  try {
    const accessToken = await getAccessToken();
    const baseUrl =
      env === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke";

    const amountKES = Math.round(params.amountCents / 100);

    console.log(
      `[B2C Payout] Initiating KES ${amountKES} payout for order ${params.orderId}`
    );

    const res = await fetch(`${baseUrl}/mpesa/b2c/v3/paymentrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        OriginatorConversationID: `dokitu_${params.orderId.slice(0, 8)}_${Date.now()}`,
        InitiatorName: initiatorName,
        SecurityCredential: securityCredential,
        CommandID: "BusinessPayment",
        Amount: amountKES,
        PartyA: shortcode,
        PartyB: "254000000000", // TODO: lookup freelancer phone from DB
        Remarks: `Do Kitu payout for order ${params.orderId.slice(0, 8)}`,
        QueueTimeOutURL: `${process.env.MPESA_CALLBACK_URL}/api/mpesa/b2c/timeout`,
        ResultURL: `${process.env.MPESA_CALLBACK_URL}/api/mpesa/b2c/result`,
        Occasion: "OrderPayout",
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[B2C Payout API Error]", errText);
    }
  } catch (error) {
    console.error("[B2C Payout Error]", error);
    throw error;
  }
}
