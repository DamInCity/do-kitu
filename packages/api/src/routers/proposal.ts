import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { proposals, jobPosts, orders, serviceListings } from "@do-kitu/db/schema";
import { protectedProcedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";
import { createNotification } from "../lib/notifications";

export const proposalRouter = router({
  // Submit a proposal to a job
  create: protectedProcedure
    .input(
      z.object({
        jobId: z.string().uuid(),
        coverLetter: z.string().min(20).max(2000),
        proposedPrice: z.number().int().positive(), // KES cents
        estimatedDays: z.number().int().positive().max(365),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify the job exists and is open
      const job = await ctx.db.query.jobPosts.findFirst({
        where: eq(jobPosts.id, input.jobId),
      });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
      if (job.status !== "open") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This job is no longer accepting proposals" });
      }
      // Can't propose to your own job
      if (job.clientId === ctx.userId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot submit a proposal to your own job" });
      }
      // Check for duplicate proposal
      const existing = await ctx.db.query.proposals.findFirst({
        where: and(
          eq(proposals.jobId, input.jobId),
          eq(proposals.freelancerId, ctx.userId)
        ),
      });
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "You have already submitted a proposal for this job" });
      }

      const [proposal] = await ctx.db
        .insert(proposals)
        .values({
          jobId: input.jobId,
          freelancerId: ctx.userId,
          coverLetter: input.coverLetter,
          proposedPrice: input.proposedPrice,
          estimatedDays: input.estimatedDays,
          status: "pending",
        })
        .returning();

      // Notify the job owner about the new proposal
      await createNotification(ctx.db, {
        userId: job.clientId,
        type: "proposal_received",
        title: "New proposal received",
        body: `Someone submitted a proposal for "${job.title}"`,
        data: { jobId: job.id, proposalId: proposal.id },
      });

      return proposal;
    }),

  // Withdraw a proposal (freelancer only)
  withdraw: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const proposal = await ctx.db.query.proposals.findFirst({
        where: and(
          eq(proposals.id, input.id),
          eq(proposals.freelancerId, ctx.userId)
        ),
      });
      if (!proposal) throw new TRPCError({ code: "NOT_FOUND" });
      if (proposal.status !== "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Only pending proposals can be withdrawn" });
      }

      const [updated] = await ctx.db
        .update(proposals)
        .set({ status: "withdrawn" })
        .where(eq(proposals.id, input.id))
        .returning();

      return updated;
    }),

  // Accept a proposal (client only) → creates an order
  accept: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const proposal = await ctx.db.query.proposals.findFirst({
        where: eq(proposals.id, input.id),
        with: { job: true },
      });
      if (!proposal) throw new TRPCError({ code: "NOT_FOUND" });
      if (!proposal.job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
      if (proposal.job.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the job owner can accept proposals" });
      }
      if (proposal.status !== "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This proposal is no longer pending" });
      }

      const agreedPrice = proposal.proposedPrice;
      const clientFee = Math.round(agreedPrice * 0.05);
      const freelancerFee = Math.round(agreedPrice * 0.05);
      const platformTotal = clientFee + freelancerFee;

      // Accept the proposal
      await ctx.db
        .update(proposals)
        .set({ status: "accepted" })
        .where(eq(proposals.id, input.id));

      // Reject all other pending proposals for this job
      const allPending = await ctx.db.query.proposals.findMany({
        where: and(
          eq(proposals.jobId, proposal.jobId),
          eq(proposals.status, "pending")
        ),
      });
      for (const p of allPending) {
        if (p.id !== input.id) {
          await ctx.db
            .update(proposals)
            .set({ status: "rejected" })
            .where(eq(proposals.id, p.id));
        }
      }

      // Update job status
      await ctx.db
        .update(jobPosts)
        .set({ status: "in_progress", updatedAt: new Date() })
        .where(eq(jobPosts.id, proposal.jobId));

      // Create order
      const [order] = await ctx.db
        .insert(orders)
        .values({
          orderType: "job_contract",
          jobPostId: proposal.jobId,
          clientId: ctx.userId,
          freelancerId: proposal.freelancerId,
          agreedPrice,
          clientFee,
          freelancerFee,
          platformTotal,
          status: "pending_payment",
        })
        .returning();

      // Notify the freelancer that their proposal was accepted
      await createNotification(ctx.db, {
        userId: proposal.freelancerId,
        type: "proposal_accepted",
        title: "Proposal accepted! 🎉",
        body: `Your proposal for "${proposal.job!.title}" was accepted`,
        data: { orderId: order.id, jobId: proposal.jobId },
      });

      return order;
    }),

  // Reject a proposal (client only)
  reject: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const proposal = await ctx.db.query.proposals.findFirst({
        where: eq(proposals.id, input.id),
        with: { job: true },
      });
      if (!proposal) throw new TRPCError({ code: "NOT_FOUND" });
      if (!proposal.job || proposal.job.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      if (proposal.status !== "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This proposal is no longer pending" });
      }

      const [updated] = await ctx.db
        .update(proposals)
        .set({ status: "rejected" })
        .where(eq(proposals.id, input.id))
        .returning();

      // Notify the freelancer that their proposal was rejected
      await createNotification(ctx.db, {
        userId: updated.freelancerId,
        type: "proposal_rejected",
        title: "Proposal not selected",
        body: `Your proposal for "${proposal.job!.title}" was not selected`,
        data: { jobId: proposal.jobId },
      });

      return updated;
    }),

  // List proposals for a job (client view)
  listForJob: protectedProcedure
    .input(z.object({ jobId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // Verify the caller owns this job
      const job = await ctx.db.query.jobPosts.findFirst({
        where: eq(jobPosts.id, input.jobId),
      });
      if (!job || job.clientId !== ctx.userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only view proposals for your own jobs" });
      }

      return ctx.db.query.proposals.findMany({
        where: eq(proposals.jobId, input.jobId),
        with: {
          freelancer: {
            columns: { id: true, fullName: true, avatarUrl: true, isVerified: true, location: true },
            with: {
              freelancerProfile: {
                columns: { headline: true, ratingAvg: true, reviewCount: true, completedJobs: true, skills: true },
              },
            },
          },
        },
        orderBy: [desc(proposals.createdAt)],
      });
    }),

  // My proposals (freelancer view)
  myProposals: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.proposals.findMany({
      where: eq(proposals.freelancerId, ctx.userId),
      with: {
        job: {
          columns: { id: true, title: true, budgetMin: true, budgetMax: true, status: true },
          with: {
            client: {
              columns: { id: true, fullName: true, avatarUrl: true },
            },
          },
        },
      },
      orderBy: [desc(proposals.createdAt)],
    });
  }),
});
