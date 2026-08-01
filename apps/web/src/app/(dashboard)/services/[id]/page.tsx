"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  Clock,
  RefreshCw,
  Star,
  CheckCircle2,
  MapPin,
  User,
  Share2,
  ShoppingCart,
  Loader2,
  Flag,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

export default function ServiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [ordering, setOrdering] = useState(false);

  const { data: listing, isLoading } = trpc.listing.getById.useQuery(
    { id: params.id },
    { enabled: !!params.id }
  );

  const { data: me } = trpc.user.me.useQuery(undefined, { retry: false });

  const { data: listingReviews } = trpc.review.getForListing.useQuery(
    { listingId: params.id },
    { enabled: !!params.id }
  );

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDesc, setReportDesc] = useState("");

  const submitReport = trpc.report.create.useMutation({
    onSuccess: () => {
      setShowReportForm(false);
      setReportReason("");
      setReportDesc("");
    },
  });

  const purchaseListing = trpc.order.purchaseListing.useMutation({
    onSuccess: (order) => {
      router.push(`/orders/${order.id}`);
    },
    onError: () => {
      setOrdering(false);
    },
  });

  const handleOrder = () => {
    if (!me) {
      router.push("/auth/login?redirect=/services/" + params.id);
      return;
    }
    setOrdering(true);
    purchaseListing.mutate({ listingId: params.id });
  };

  if (isLoading) {
    return (
      <div className="page-container space-y-4">
        <div className="skeleton h-5 w-20" />
        <div className="skeleton aspect-video w-full rounded-2xl" />
        <div className="skeleton h-8 w-3/4" />
        <div className="skeleton h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container py-16 text-center">
        <h1 className="font-display text-xl font-semibold">
          Service not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have been removed or doesn&apos;t exist.
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Go back
        </button>
      </div>
    );
  }

  const freelancer = listing.freelancer;
  const profile = freelancer?.freelancerProfile;
  const isOwnListing = me?.id === freelancer?.id;
  const clientFee = Math.round(listing.price * 0.05);
  const total = listing.price + clientFee;

  return (
    <div className="page-container space-y-6 pb-28 sm:pb-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Images */}
      {listing.images && listing.images.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto rounded-2xl scrollbar-none">
          {listing.images.map((src, i) => (
            <div
              key={i}
              className="relative aspect-video w-full max-w-md shrink-0 overflow-hidden rounded-2xl bg-surface-sunken shadow-kitu-sm"
            >
              <Image
                src={src}
                alt={`${listing.title} image ${i + 1}`}
                fill
                className="object-cover"
                priority={i === 0}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-muted to-highlight/10">
          <span className="font-display text-5xl font-bold text-primary/15">
            DK
          </span>
        </div>
      )}

      {listing.category && (
        <Link
          href={`/browse?category=${listing.category.id}`}
          className="chip chip-idle inline-flex !py-1"
        >
          {listing.category.name}
        </Link>
      )}

      <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
        {listing.title}
      </h1>

      {/* Freelancer */}
      {freelancer && (
        <Link
          href={`/u/${freelancer.id}`}
          className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-kitu-xs transition-colors hover:bg-muted/50 pressable"
        >
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-primary/10 ring-1 ring-border/60">
            {freelancer.avatarUrl ? (
              <Image
                src={freelancer.avatarUrl}
                alt=""
                width={44}
                height={44}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-5 w-5 text-primary" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-semibold">
                {freelancer.fullName}
              </span>
              {freelancer.isVerified && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {profile && profile.ratingAvg > 0 && (
                <span className="flex items-center gap-0.5 font-medium">
                  <Star className="h-3 w-3 fill-highlight text-highlight" />
                  {profile.ratingAvg.toFixed(1)} ({profile.reviewCount})
                </span>
              )}
              {freelancer.location && (
                <span className="flex items-center gap-0.5">
                  <MapPin className="h-3 w-3" />
                  {freelancer.location}
                </span>
              )}
            </div>
          </div>
        </Link>
      )}

      {/* Pricing */}
      <div className="kitu-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Starting at
            </p>
            <p className="price-display mt-1 text-3xl">
              {formatKES(listing.price)}
            </p>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Share"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0 text-primary" />
            <span>{listing.deliveryDays} day delivery</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2.5 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4 shrink-0 text-primary" />
            <span>
              {listing.revisionsIncluded} revision
              {listing.revisionsIncluded !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {!isOwnListing && (
          <div className="mt-5 space-y-1.5 border-t border-border/60 pt-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Service price</span>
              <span className="tabular-nums">{formatKES(listing.price)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Service fee (5%)</span>
              <span className="tabular-nums">{formatKES(clientFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border/60 pt-2 font-semibold">
              <span>Total</span>
              <span className="price-display tabular-nums">
                {formatKES(total)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-5 hidden space-y-2 sm:block">
          {isOwnListing ? (
            <Link
              href="/dashboard/listings"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-border text-sm font-semibold hover:bg-muted"
            >
              Manage listing
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={handleOrder}
                disabled={ordering}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow transition-colors hover:bg-primary/92 disabled:opacity-50"
              >
                {ordering ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
                {ordering ? "Creating order…" : `Order now — ${formatKES(total)}`}
              </button>
              {purchaseListing.error && (
                <p className="text-center text-sm text-destructive">
                  {purchaseListing.error.message}
                </p>
              )}
              <button
                type="button"
                className="flex h-11 w-full items-center justify-center rounded-xl border border-border text-sm font-semibold hover:bg-muted"
              >
                Contact seller
              </button>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      <section>
        <h2 className="font-display text-lg font-semibold tracking-tight">
          About this service
        </h2>
        <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </div>
      </section>

      {/* Reviews */}
      {listingReviews && listingReviews.items.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Reviews ({listingReviews.items.length})
          </h2>
          <div className="mt-4 space-y-3">
            {listingReviews.items.map((review) => (
              <div key={review.id} className="kitu-card p-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-muted">
                    {review.reviewer?.avatarUrl ? (
                      <Image
                        src={review.reviewer.avatarUrl}
                        alt=""
                        width={36}
                        height={36}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {review.reviewer?.fullName}
                    </p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < review.rating
                              ? "fill-highlight text-highlight"
                              : "text-border"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {timeAgo(review.createdAt)}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meta + report */}
      <div className="flex items-center justify-between border-t border-border/60 pt-4">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>Listed {timeAgo(listing.createdAt)}</span>
        </div>
        {me && !isOwnListing && (
          <button
            type="button"
            onClick={() => setShowReportForm(!showReportForm)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-destructive"
          >
            <Flag className="h-3 w-3" />
            Report
          </button>
        )}
      </div>

      {showReportForm && (
        <div className="kitu-card space-y-3 border-destructive/20 bg-destructive/5 p-4">
          <h3 className="text-sm font-semibold text-destructive">
            Report this listing
          </h3>
          <p className="text-xs text-muted-foreground">
            If this listing violates our guidelines, let us know.
          </p>
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason (e.g. Misleading description)"
            maxLength={255}
            className="h-11 w-full rounded-xl border bg-card px-3.5 text-sm outline-none focus:ring-2 focus:ring-destructive/40"
          />
          <textarea
            value={reportDesc}
            onChange={(e) => setReportDesc(e.target.value)}
            placeholder="Additional details (optional)…"
            rows={2}
            className="w-full rounded-xl border bg-card p-3 text-sm outline-none focus:ring-2 focus:ring-destructive/40 resize-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowReportForm(false)}
              className="h-10 rounded-xl border px-4 text-sm font-semibold hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                submitReport.mutate({
                  targetType: "service_listing",
                  targetId: params.id,
                  reason: reportReason,
                  description: reportDesc || undefined,
                })
              }
              disabled={submitReport.isPending || reportReason.length < 5}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50"
            >
              {submitReport.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Submit report
            </button>
          </div>
          {submitReport.error && (
            <p className="text-sm text-destructive">
              {submitReport.error.message}
            </p>
          )}
          {submitReport.isSuccess && (
            <p className="text-sm text-primary">Report submitted. Thank you.</p>
          )}
        </div>
      )}

      {/* Sticky mobile order bar */}
      {!isOwnListing && (
        <div className="fixed inset-x-0 bottom-[calc(var(--nav-height)+env(safe-area-inset-bottom))] z-30 border-t border-border/70 bg-background/95 p-3 backdrop-blur-xl sm:hidden">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="price-display text-base">{formatKES(total)}</span>
          </div>
          <button
            type="button"
            onClick={handleOrder}
            disabled={ordering}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow disabled:opacity-50"
          >
            {ordering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            {ordering ? "Creating order…" : "Order now"}
          </button>
        </div>
      )}
    </div>
  );
}
