"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  CreditCard,
  ShieldCheck,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Phone,
  Loader2,
  Package,
  User,
  ExternalLink,
  Send,
  RotateCcw,
  Ban,
  Flag,
  Paperclip,
  Star,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

/* ─── Status timeline config ─── */
const orderSteps = [
  { key: "pending_payment", label: "Payment", icon: CreditCard },
  { key: "escrow_funded", label: "Funded", icon: ShieldCheck },
  { key: "in_progress", label: "Working", icon: Clock },
  { key: "delivered", label: "Delivered", icon: Truck },
  { key: "completed", label: "Done", icon: CheckCircle2 },
] as const;

const statusIndex: Record<string, number> = {
  pending_payment: 0,
  escrow_funded: 1,
  in_progress: 2,
  delivered: 3,
  revision_requested: 2,
  completed: 4,
  cancelled: -1,
  disputed: -1,
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  /* ─── Payment state ─── */
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);
  const [polling, setPolling] = useState(false);

  /* ─── Delivery form state ─── */
  const [deliveryMsg, setDeliveryMsg] = useState("");
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);

  /* ─── Revision form state ─── */
  const [revisionReason, setRevisionReason] = useState("");
  const [showRevisionForm, setShowRevisionForm] = useState(false);

  /* ─── Dispute form state ─── */
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [showDisputeForm, setShowDisputeForm] = useState(false);

  /* ─── Review form state ─── */
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  /* ─── Report form state ─── */
  const [reportReason, setReportReason] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [showReportForm, setShowReportForm] = useState(false);

  /* ─── Queries ─── */
  const { data: order, isLoading } = trpc.order.getById.useQuery(
    { id: params.id },
    { enabled: !!params.id }
  );

  const { data: me } = trpc.user.me.useQuery(undefined, { retry: false });

  /* ─── Review queries ─── */
  const { data: canReviewData } = trpc.review.canReview.useQuery(
    { orderId: params.id },
    { enabled: !!params.id }
  );
  const { data: orderReviews } = trpc.review.getForOrder.useQuery(
    { orderId: params.id },
    { enabled: !!params.id }
  );

  /* ─── Mutations ─── */
  const initiatePayment = trpc.order.initiatePayment.useMutation({
    onSuccess: () => setPolling(true),
    onError: () => setPaying(false),
  });

  const startWork = trpc.order.startWork.useMutation({
    onSuccess: () => utils.order.getById.invalidate({ id: params.id }),
  });

  const submitDelivery = trpc.order.submitDelivery.useMutation({
    onSuccess: () => {
      setDeliveryMsg("");
      setShowDeliveryForm(false);
      utils.order.getById.invalidate({ id: params.id });
    },
  });

  const approveDelivery = trpc.order.approveDelivery.useMutation({
    onSuccess: () => utils.order.getById.invalidate({ id: params.id }),
  });

  const requestRevision = trpc.order.requestRevision.useMutation({
    onSuccess: () => {
      setRevisionReason("");
      setShowRevisionForm(false);
      utils.order.getById.invalidate({ id: params.id });
    },
  });

  const cancelOrder = trpc.order.cancelOrder.useMutation({
    onSuccess: () => utils.order.getById.invalidate({ id: params.id }),
  });

  const raiseDispute = trpc.order.raiseDispute.useMutation({
    onSuccess: () => {
      setShowDisputeForm(false);
      utils.order.getById.invalidate({ id: params.id });
    },
  });

  const submitReview = trpc.review.create.useMutation({
    onSuccess: () => {
      setShowReviewForm(false);
      setReviewRating(0);
      setReviewComment("");
      utils.review.canReview.invalidate({ orderId: params.id });
      utils.review.getForOrder.invalidate({ orderId: params.id });
    },
  });

  const submitReport = trpc.report.create.useMutation({
    onSuccess: () => {
      setShowReportForm(false);
      setReportReason("");
      setReportDesc("");
    },
  });

  /* ─── M-Pesa polling ─── */
  const pollPayment = useCallback(async () => {
    if (!polling) return;
    try {
      const result = await utils.order.checkPaymentStatus.fetch({ orderId: params.id });
      if (result.status !== "pending_payment") {
        setPolling(false);
        setPaying(false);
        utils.order.getById.invalidate({ id: params.id });
      }
    } catch {
      setPolling(false);
      setPaying(false);
    }
  }, [polling, params.id, utils.order]);

  useEffect(() => {
    if (!polling) return;
    const interval = setInterval(pollPayment, 4000);
    return () => clearInterval(interval);
  }, [polling, pollPayment]);

  /* ─── Handlers ─── */
  const handlePay = () => {
    const cleaned = phone.replace(/\s+/g, "");
    if (!/^(?:254|0)\d{9,}$/.test(cleaned)) {
      alert("Enter a valid Kenyan phone number (e.g. 0712345678)");
      return;
    }
    const normalised = cleaned.startsWith("0") ? "254" + cleaned.slice(1) : cleaned;
    setPaying(true);
    initiatePayment.mutate({ orderId: params.id, phoneNumber: normalised });
  };

  /* ─── Loading ─── */
  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 rounded bg-muted" />
          <div className="h-40 rounded-lg bg-muted" />
          <div className="h-24 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-xl font-semibold">Order not found</h1>
        <button
          onClick={() => router.back()}
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Go back
        </button>
      </div>
    );
  }

  const isClient = me?.id === order.clientId;
  const isFreelancer = me?.id === order.freelancerId;
  const currentStep = statusIndex[order.status] ?? -1;
  const isCancelled = order.status === "cancelled";
  const isDisputed = order.status === "disputed";
  const isTerminal = ["completed", "cancelled", "refunded"].includes(order.status);
  const title = order.serviceListing?.title ?? order.jobPost?.title ?? "Order";
  const maxRevisions = order.serviceListing?.revisionsIncluded ?? 2;
  const deliveryCount = order.deliveries?.length ?? 0;

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-xs text-muted-foreground">
            Order #{order.id.slice(0, 8)} · Created {timeAgo(order.createdAt)}
          </p>
        </div>
        <span className="text-xl font-bold text-primary">
          {formatKES(order.agreedPrice + order.clientFee)}
        </span>
      </div>

      {/* ─── Status Timeline ─── */}
      {!isCancelled && !isDisputed && (
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold">Order Status</h2>
          <div className="flex items-center justify-between">
            {orderSteps.map((step, i) => {
              const StepIcon = step.icon;
              const isComplete = currentStep > i;
              const isCurrent = currentStep === i;
              return (
                <div key={step.key} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                      isComplete
                        ? "bg-primary text-primary-foreground"
                        : isCurrent
                          ? "bg-primary/20 text-primary ring-2 ring-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <StepIcon className="h-4 w-4" />
                  </div>
                  <span
                    className={`text-[10px] text-center leading-tight ${
                      isCurrent ? "font-semibold text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
          {order.status === "revision_requested" && (
            <p className="mt-2 text-center text-xs text-orange-600 font-medium">
              ⟳ Revision requested — awaiting freelancer redelivery
            </p>
          )}
        </div>
      )}

      {/* Cancelled / Disputed banner */}
      {isCancelled && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-center gap-3">
          <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-medium text-red-700">Order Cancelled</p>
            <p className="text-sm text-red-600">This order has been cancelled.</p>
          </div>
        </div>
      )}
      {isDisputed && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-medium text-orange-700">Order Disputed</p>
            <p className="text-sm text-orange-600">This order is under dispute review. Our team will resolve it shortly.</p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* ACTION SECTIONS — contextual based on role + status */}
      {/* ═══════════════════════════════════════════════════ */}

      {/* ─── M-Pesa Payment (client, pending_payment) ─── */}
      {order.status === "pending_payment" && isClient && (
        <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Pay with M-Pesa</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter your Safaricom number. You&apos;ll receive an STK push to pay{" "}
            <strong>{formatKES(order.agreedPrice + order.clientFee)}</strong>.
          </p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Agreed price</span>
              <span>{formatKES(order.agreedPrice)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Platform fee (5%)</span>
              <span>{formatKES(order.clientFee)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-1.5">
              <span>Total</span>
              <span>{formatKES(order.agreedPrice + order.clientFee)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="h-11 w-full rounded-md border bg-background pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                disabled={paying}
              />
            </div>
            <button
              onClick={handlePay}
              disabled={paying || !phone.trim()}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-5 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {paying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {polling ? "Waiting…" : "Sending…"}
                </>
              ) : (
                "Pay Now"
              )}
            </button>
          </div>
          {polling && (
            <div className="flex items-center gap-2 rounded-md bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-700">
              <Loader2 className="h-4 w-4 animate-spin" />
              Check your phone for the M-Pesa prompt. Waiting for confirmation…
            </div>
          )}
          {initiatePayment.error && (
            <p className="text-sm text-destructive">{initiatePayment.error.message}</p>
          )}
        </div>
      )}

      {/* ─── Start Work (freelancer, escrow_funded) ─── */}
      {order.status === "escrow_funded" && isFreelancer && (
        <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <h2 className="font-semibold text-blue-900">Escrow Funded — Ready to Start</h2>
          </div>
          <p className="text-sm text-blue-700">
            The client has paid. Click below to confirm you&apos;re starting work.
          </p>
          <button
            onClick={() => startWork.mutate({ orderId: params.id })}
            disabled={startWork.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-600 px-5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {startWork.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />}
            Start Working
          </button>
          {startWork.error && <p className="text-sm text-destructive">{startWork.error.message}</p>}
        </div>
      )}

      {/* ─── Submit Delivery (freelancer, in_progress | revision_requested) ─── */}
      {(order.status === "in_progress" || order.status === "revision_requested") && isFreelancer && (
        <div className="rounded-lg border-2 border-indigo-300 bg-indigo-50 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-indigo-600" />
            <h2 className="font-semibold text-indigo-900">
              {order.status === "revision_requested" ? "Submit Revised Delivery" : "Submit Delivery"}
            </h2>
          </div>

          {!showDeliveryForm ? (
            <button
              onClick={() => setShowDeliveryForm(true)}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-indigo-600 px-5 font-medium text-white hover:bg-indigo-700"
            >
              <Send className="h-4 w-4" />
              {order.status === "revision_requested" ? "Submit Revision" : "Deliver Work"}
            </button>
          ) : (
            <div className="space-y-3">
              <textarea
                value={deliveryMsg}
                onChange={(e) => setDeliveryMsg(e.target.value)}
                placeholder="Describe what you're delivering, any instructions for the client…"
                rows={4}
                className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Paperclip className="h-3 w-3" /> File attachments coming soon — describe links/files in the message.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeliveryForm(false)}
                  className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    submitDelivery.mutate({
                      orderId: params.id,
                      message: deliveryMsg,
                    })
                  }
                  disabled={submitDelivery.isPending || deliveryMsg.length < 10}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitDelivery.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Delivery
                </button>
              </div>
              {submitDelivery.error && (
                <p className="text-sm text-destructive">{submitDelivery.error.message}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Client: Approve or Request Revision (delivered state) ─── */}
      {order.status === "delivered" && isClient && (
        <div className="rounded-lg border-2 border-purple-300 bg-purple-50 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-purple-600" />
            <h2 className="font-semibold text-purple-900">Delivery Received</h2>
          </div>
          <p className="text-sm text-purple-700">
            The freelancer has submitted their work. Review it and choose an action.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (confirm("Approve this delivery? The freelancer will be paid.")) {
                  approveDelivery.mutate({ orderId: params.id });
                }
              }}
              disabled={approveDelivery.isPending}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-green-600 px-5 font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {approveDelivery.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Approve & Release Payment
            </button>

            <button
              onClick={() => setShowRevisionForm(!showRevisionForm)}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-orange-300 bg-white px-4 font-medium text-orange-700 hover:bg-orange-50"
            >
              <RotateCcw className="h-4 w-4" />
              Request Revision
            </button>
          </div>

          {approveDelivery.error && (
            <p className="text-sm text-destructive">{approveDelivery.error.message}</p>
          )}

          {showRevisionForm && (
            <div className="space-y-3 border-t pt-3">
              <p className="text-xs text-muted-foreground">
                Revisions used: {Math.max(0, deliveryCount - 1)} / {maxRevisions}
              </p>
              <textarea
                value={revisionReason}
                onChange={(e) => setRevisionReason(e.target.value)}
                placeholder="What needs to be changed? Be specific…"
                rows={3}
                className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowRevisionForm(false)}
                  className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    requestRevision.mutate({
                      orderId: params.id,
                      reason: revisionReason,
                    })
                  }
                  disabled={requestRevision.isPending || revisionReason.length < 10}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-orange-600 px-4 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {requestRevision.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send Revision Request
                </button>
              </div>
              {requestRevision.error && (
                <p className="text-sm text-destructive">{requestRevision.error.message}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Waiting indicators (informational) ─── */}
      {order.status === "escrow_funded" && isClient && (
        <div className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Waiting for the freelancer to start working…
        </div>
      )}
      {order.status === "in_progress" && isClient && (
        <div className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground flex items-center gap-2">
          <Clock className="h-4 w-4" />
          The freelancer is working on your order.
        </div>
      )}
      {order.status === "delivered" && isFreelancer && (
        <div className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Delivery submitted. Waiting for client to review.
          <span className="text-xs">(Auto-completes in 72h)</span>
        </div>
      )}
      {order.status === "revision_requested" && isClient && (
        <div className="rounded-lg border bg-orange-50 p-4 text-sm text-orange-700 flex items-center gap-2">
          <RotateCcw className="h-4 w-4" />
          Revision requested. Waiting for the freelancer to resubmit.
        </div>
      )}

      {/* ─── Completed banner ─── */}
      {order.status === "completed" && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
          <div>
            <p className="font-medium text-green-700">Order Completed ✓</p>
            <p className="text-sm text-green-600">
              {isClient ? "You approved the delivery. Payment has been released." : "The client approved your delivery. Payment is being processed."}
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* REVIEW SECTION (completed orders)                  */}
      {/* ═══════════════════════════════════════════════════ */}
      {order.status === "completed" && (
        <div className="space-y-4">
          {/* Existing reviews for this order */}
          {orderReviews && orderReviews.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Reviews</h3>
              {orderReviews.map((review) => (
                <div key={review.id} className="rounded-lg border p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-muted">
                      {review.reviewer?.avatarUrl ? (
                        <Image
                          src={review.reviewer.avatarUrl}
                          alt={review.reviewer.fullName}
                          width={32}
                          height={32}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {review.reviewer?.fullName}
                        {review.reviewer?.id === me?.id && (
                          <span className="text-xs text-muted-foreground ml-1">(You)</span>
                        )}
                      </p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < review.rating
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(review.createdAt)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Leave a review (if eligible) */}
          {canReviewData?.canReview && (
            <div className="rounded-lg border-2 border-yellow-300 bg-yellow-50 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-600" />
                <h2 className="font-semibold text-yellow-900">Leave a Review</h2>
              </div>
              <p className="text-sm text-yellow-700">
                How was your experience? Rate the {isClient ? "freelancer" : "client"}.
              </p>

              {!showReviewForm ? (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-yellow-600 px-5 font-medium text-white hover:bg-yellow-700"
                >
                  <Star className="h-4 w-4" />
                  Write Review
                </button>
              ) : (
                <div className="space-y-3">
                  {/* Star rating */}
                  <div>
                    <p className="text-sm font-medium text-yellow-800 mb-1.5">Rating</p>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setReviewRating(i + 1)}
                          onMouseEnter={() => setReviewHover(i + 1)}
                          onMouseLeave={() => setReviewHover(0)}
                          className="p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-7 w-7 ${
                              i < (reviewHover || reviewRating)
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-gray-300"
                            }`}
                          />
                        </button>
                      ))}
                      {reviewRating > 0 && (
                        <span className="ml-2 text-sm font-medium text-yellow-700">
                          {reviewRating === 1
                            ? "Poor"
                            : reviewRating === 2
                              ? "Fair"
                              : reviewRating === 3
                                ? "Good"
                                : reviewRating === 4
                                  ? "Very Good"
                                  : "Excellent"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Comment */}
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience (optional)…"
                    rows={3}
                    className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowReviewForm(false);
                        setReviewRating(0);
                        setReviewComment("");
                      }}
                      className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-accent"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() =>
                        submitReview.mutate({
                          orderId: params.id,
                          rating: reviewRating,
                          comment: reviewComment || undefined,
                        })
                      }
                      disabled={submitReview.isPending || reviewRating === 0}
                      className="inline-flex h-9 items-center gap-2 rounded-md bg-yellow-600 px-4 text-sm font-medium text-white hover:bg-yellow-700 disabled:opacity-50"
                    >
                      {submitReview.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      Submit Review
                    </button>
                  </div>
                  {submitReview.error && (
                    <p className="text-sm text-destructive">{submitReview.error.message}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Already reviewed message */}
          {canReviewData && !canReviewData.canReview && canReviewData.reason === "You have already reviewed this order" && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              You&apos;ve already reviewed this order.
            </p>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* DELIVERY HISTORY                                   */}
      {/* ═══════════════════════════════════════════════════ */}
      {order.deliveries && order.deliveries.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold">Delivery History</h3>
          {order.deliveries.map((d, i) => {
            const isRevisionRequest = d.message.startsWith("[Revision Request]");
            return (
              <div
                key={d.id}
                className={`rounded-lg border p-4 text-sm ${
                  isRevisionRequest ? "border-orange-200 bg-orange-50" : "border-indigo-200 bg-indigo-50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-medium ${isRevisionRequest ? "text-orange-700" : "text-indigo-700"}`}>
                    {isRevisionRequest ? "↻ Revision Request" : `📦 Delivery #${order.deliveries!.length - i}`}
                  </span>
                  <span className="text-xs text-muted-foreground">{timeAgo(d.createdAt)}</span>
                </div>
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {isRevisionRequest ? d.message.replace("[Revision Request] ", "") : d.message}
                </p>
                {d.attachments && d.attachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {d.attachments.map((url, j) => (
                      <a
                        key={j}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-xs text-primary hover:underline border"
                      >
                        <Paperclip className="h-3 w-3" /> Attachment {j + 1}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* ORDER DETAILS                                      */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="space-y-4">
        {/* Parties */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground mb-1.5">Client (Buyer)</p>
            <Link
              href={`/u/${order.client?.id}`}
              className="flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <User className="h-4 w-4 text-muted-foreground" />
              {order.client?.fullName}
              {isClient && <span className="text-xs text-muted-foreground">(You)</span>}
            </Link>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground mb-1.5">Freelancer (Seller)</p>
            <Link
              href={`/u/${order.freelancer?.id}`}
              className="flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <User className="h-4 w-4 text-muted-foreground" />
              {order.freelancer?.fullName}
              {isFreelancer && <span className="text-xs text-muted-foreground">(You)</span>}
            </Link>
          </div>
        </div>

        {/* Service / Job link */}
        {order.serviceListing && (
          <Link
            href={`/services/${order.serviceListing.id}`}
            className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted transition"
          >
            <Package className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium line-clamp-1">{order.serviceListing.title}</p>
              <p className="text-xs text-muted-foreground">Service Listing</p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
        {order.jobPost && (
          <Link
            href={`/jobs/${order.jobPost.id}`}
            className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted transition"
          >
            <Package className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium line-clamp-1">{order.jobPost.title}</p>
              <p className="text-xs text-muted-foreground">Job Post</p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}

        {/* Price breakdown */}
        <div className="rounded-lg border p-4 space-y-2 text-sm">
          <h3 className="font-semibold text-base">Price Breakdown</h3>
          <div className="flex justify-between text-muted-foreground">
            <span>Agreed price</span>
            <span>{formatKES(order.agreedPrice)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Client fee (5%)</span>
            <span>{formatKES(order.clientFee)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Freelancer fee (5%)</span>
            <span>-{formatKES(order.freelancerFee)}</span>
          </div>
          <div className="flex justify-between font-semibold border-t pt-2">
            <span>You {isClient ? "pay" : "receive"}</span>
            <span className="text-primary">
              {formatKES(
                isClient
                  ? order.agreedPrice + order.clientFee
                  : order.agreedPrice - order.freelancerFee
              )}
            </span>
          </div>
        </div>

        {/* Timestamps */}
        {order.fundedAt && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4" /> Escrow funded {timeAgo(order.fundedAt)}
          </div>
        )}
        {order.deliveredAt && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Truck className="h-4 w-4" /> Last delivered {timeAgo(order.deliveredAt)}
          </div>
        )}
        {order.completedAt && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4" /> Completed {timeAgo(order.completedAt)}
          </div>
        )}

        {/* Transactions */}
        {order.transactions && order.transactions.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Transaction History</h3>
            {order.transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded border p-3 text-sm">
                <div>
                  <p className="font-medium capitalize">{tx.type.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">
                    {tx.mpesaRef && `M-Pesa: ${tx.mpesaRef} · `}
                    {timeAgo(tx.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatKES(tx.amount)}</p>
                  <p
                    className={`text-xs ${
                      tx.status === "completed"
                        ? "text-green-600"
                        : tx.status === "failed"
                          ? "text-red-600"
                          : "text-yellow-600"
                    }`}
                  >
                    {tx.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/* CANCEL / DISPUTE ACTIONS                           */}
      {/* ═══════════════════════════════════════════════════ */}
      {!isTerminal && !isDisputed && (
        <div className="border-t pt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {/* Cancel — only before work starts */}
            {isClient && ["pending_payment", "escrow_funded"].includes(order.status) && (
              <button
                onClick={() => {
                  if (confirm("Cancel this order? If escrow was funded, a refund will be initiated.")) {
                    cancelOrder.mutate({ orderId: params.id });
                  }
                }}
                disabled={cancelOrder.isPending}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-200 px-3 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Ban className="h-4 w-4" />
                {cancelOrder.isPending ? "Cancelling…" : "Cancel Order"}
              </button>
            )}

            {/* Dispute — active orders */}
            {["escrow_funded", "in_progress", "delivered", "revision_requested"].includes(order.status) && (
              <button
                onClick={() => setShowDisputeForm(!showDisputeForm)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                <Flag className="h-4 w-4" />
                Raise Dispute
              </button>
            )}
          </div>

          {cancelOrder.error && (
            <p className="text-sm text-destructive">{cancelOrder.error.message}</p>
          )}

          {showDisputeForm && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
              <h3 className="font-semibold text-red-800">Raise a Dispute</h3>
              <p className="text-xs text-red-600">
                Disputes are reviewed by our team. Only raise one if you cannot resolve the issue directly.
              </p>
              <input
                type="text"
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Short reason (e.g. 'Work not delivered as described')"
                maxLength={255}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-red-400"
              />
              <textarea
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Provide more detail about the issue…"
                rows={3}
                className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-red-400 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDisputeForm(false)}
                  className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    raiseDispute.mutate({
                      orderId: params.id,
                      reason: disputeReason,
                      description: disputeDesc,
                    })
                  }
                  disabled={
                    raiseDispute.isPending ||
                    disputeReason.length < 5 ||
                    disputeDesc.length < 20
                  }
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {raiseDispute.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Dispute
                </button>
              </div>
              {raiseDispute.error && (
                <p className="text-sm text-destructive">{raiseDispute.error.message}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Meta */}
      <div className="flex items-center justify-between border-t pt-4">
        <span className="text-xs text-muted-foreground">Created {timeAgo(order.createdAt)}</span>
        <button
          onClick={() => setShowReportForm(!showReportForm)}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition"
        >
          <Flag className="h-3 w-3" />
          Report
        </button>
      </div>

      {/* Report form */}
      {showReportForm && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
          <h3 className="font-semibold text-red-800 text-sm">Report this order</h3>
          <p className="text-xs text-red-600">
            If something seems wrong, let us know. Reports are reviewed confidentially.
          </p>
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason (e.g. 'Suspicious activity')"
            maxLength={255}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-red-400"
          />
          <textarea
            value={reportDesc}
            onChange={(e) => setReportDesc(e.target.value)}
            placeholder="Additional details (optional)…"
            rows={2}
            className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-red-400 resize-none"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowReportForm(false)}
              className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Report the other party (user)
                const targetId = isClient ? order.freelancerId : order.clientId;
                submitReport.mutate({
                  targetType: "user",
                  targetId,
                  reason: reportReason,
                  description: reportDesc || undefined,
                });
              }}
              disabled={submitReport.isPending || reportReason.length < 5}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {submitReport.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Report
            </button>
          </div>
          {submitReport.error && (
            <p className="text-sm text-destructive">{submitReport.error.message}</p>
          )}
          {submitReport.isSuccess && (
            <p className="text-sm text-green-600">Report submitted. Thank you.</p>
          )}
        </div>
      )}
    </div>
  );
}
