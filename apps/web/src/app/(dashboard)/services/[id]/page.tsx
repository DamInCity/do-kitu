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

  /* ─── Report state ─── */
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
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 rounded bg-muted" />
          <div className="h-48 rounded-lg bg-muted" />
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="h-4 w-1/2 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-xl font-semibold">Service not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have been removed or doesn&apos;t exist.
        </p>
        <button
          onClick={() => router.back()}
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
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
    <div className="container max-w-3xl space-y-6 py-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Images */}
      {listing.images && listing.images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto rounded-lg">
          {listing.images.map((src, i) => (
            <div
              key={i}
              className="relative aspect-video w-full max-w-md shrink-0 overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={src}
                alt={`${listing.title} image ${i + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Category badge */}
      <div>
        {listing.category && (
          <Link
            href={`/browse?category=${listing.category.id}`}
            className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            {listing.category.name}
          </Link>
        )}
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold leading-tight">{listing.title}</h1>

      {/* Freelancer info row */}
      {freelancer && (
        <Link
          href={`/u/${freelancer.id}`}
          className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/10">
            {freelancer.avatarUrl ? (
              <Image
                src={freelancer.avatarUrl}
                alt={freelancer.fullName}
                width={40}
                height={40}
                className="rounded-full object-cover"
              />
            ) : (
              <User className="h-5 w-5 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-medium truncate">{freelancer.fullName}</span>
              {freelancer.isVerified && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {profile && profile.ratingAvg > 0 && (
                <span className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 text-yellow-500" />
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

      {/* Pricing card */}
      <div className="rounded-lg border bg-card p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-bold text-primary">
            {formatKES(listing.price)}
          </span>
          <button className="text-muted-foreground hover:text-foreground">
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0" />
            <span>{listing.deliveryDays} day delivery</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>{listing.revisionsIncluded} revision{listing.revisionsIncluded !== 1 ? "s" : ""}</span>
          </div>
        </div>

        {/* Fee breakdown */}
        {!isOwnListing && (
          <div className="mt-4 space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Service price</span>
              <span>{formatKES(listing.price)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Service fee (5%)</span>
              <span>{formatKES(clientFee)}</span>
            </div>
            <div className="flex justify-between font-semibold pt-1.5 border-t">
              <span>Total</span>
              <span>{formatKES(total)}</span>
            </div>
          </div>
        )}

        {/* CTA Buttons */}
        {isOwnListing ? (
          <Link
            href="/dashboard/listings"
            className="mt-5 flex h-11 w-full items-center justify-center rounded-md border font-medium hover:bg-accent text-sm"
          >
            Manage Listing
          </Link>
        ) : (
          <>
            <button
              onClick={handleOrder}
              disabled={ordering}
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {ordering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {ordering ? "Creating order…" : `Order Now — ${formatKES(total)}`}
            </button>

            {purchaseListing.error && (
              <p className="mt-2 text-center text-sm text-destructive">
                {purchaseListing.error.message}
              </p>
            )}

            <button className="mt-2 flex h-10 w-full items-center justify-center rounded-md border font-medium hover:bg-accent text-sm">
              Contact Seller
            </button>
          </>
        )}
      </div>

      {/* Description */}
      <div>
        <h2 className="text-lg font-semibold">About this service</h2>
        <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </div>
      </div>

      {/* Reviews for this listing */}
      {listingReviews && listingReviews.items.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold">
            Reviews ({listingReviews.items.length})
          </h2>
          <div className="mt-3 space-y-3">
            {listingReviews.items.map((review) => (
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
                  <div>
                    <p className="text-sm font-medium">
                      {review.reviewer?.fullName}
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
                  <span className="ml-auto text-xs text-muted-foreground">
                    {timeAgo(review.createdAt)}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Meta + Report */}
      <div className="flex items-center justify-between border-t pt-4">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>Listed {timeAgo(listing.createdAt)}</span>
          {listing.updatedAt !== listing.createdAt && (
            <span>Updated {timeAgo(listing.updatedAt)}</span>
          )}
        </div>
        {me && !isOwnListing && (
          <button
            onClick={() => setShowReportForm(!showReportForm)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition"
          >
            <Flag className="h-3 w-3" />
            Report
          </button>
        )}
      </div>

      {/* Report form */}
      {showReportForm && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
          <h3 className="font-semibold text-red-800 text-sm">Report this listing</h3>
          <p className="text-xs text-red-600">
            If this listing violates our guidelines, let us know.
          </p>
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason (e.g. 'Misleading description')"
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
              onClick={() =>
                submitReport.mutate({
                  targetType: "service_listing",
                  targetId: params.id,
                  reason: reportReason,
                  description: reportDesc || undefined,
                })
              }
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
