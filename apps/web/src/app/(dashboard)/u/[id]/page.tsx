"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  MapPin,
  Calendar,
  Briefcase,
  User,
  Clock,
  Flag,
  Loader2,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

export default function PublicProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: profile, isLoading } = trpc.user.getPublicProfile.useQuery(
    { userId: params.id },
    { enabled: !!params.id }
  );

  const { data: reviewSummary } = trpc.review.getSummary.useQuery(
    { userId: params.id },
    { enabled: !!params.id }
  );

  const { data: me } = trpc.user.me.useQuery(undefined, { retry: false });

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

  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="mx-auto h-20 w-20 rounded-full bg-muted" />
          <div className="mx-auto h-5 w-40 rounded bg-muted" />
          <div className="mx-auto h-4 w-60 rounded bg-muted" />
          <div className="h-32 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-xl font-semibold">User not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This profile doesn&apos;t exist or has been removed.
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

  const fp = profile.freelancerProfile;
  const isFreelancer = profile.role === "freelancer" || profile.role === "both";

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Profile header */}
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-primary/10">
          {profile.avatarUrl ? (
            <Image
              src={profile.avatarUrl}
              alt={profile.fullName}
              width={80}
              height={80}
              className="rounded-full object-cover"
            />
          ) : (
            <User className="h-10 w-10 text-primary" />
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <h1 className="text-xl font-bold">{profile.fullName}</h1>
          {profile.isVerified && (
            <CheckCircle2 className="h-5 w-5 text-primary" />
          )}
        </div>

        {fp?.headline && (
          <p className="mt-1 text-sm text-muted-foreground">{fp.headline}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
          {profile.location && (
            <span className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" /> {profile.location}
            </span>
          )}
          <span className="flex items-center gap-0.5">
            <Calendar className="h-3 w-3" /> Joined{" "}
            {new Date(profile.createdAt).toLocaleDateString("en-KE", {
              month: "short",
              year: "numeric",
            })}
          </span>
          {isFreelancer && fp && (
            <>
              {fp.ratingAvg > 0 && (
                <span className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 text-yellow-500" />
                  {fp.ratingAvg.toFixed(1)} ({fp.reviewCount} review
                  {fp.reviewCount !== 1 ? "s" : ""})
                </span>
              )}
              {fp.completedJobs > 0 && (
                <span className="flex items-center gap-0.5">
                  <Briefcase className="h-3 w-3" /> {fp.completedJobs} completed
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Stats row */}
      {isFreelancer && fp && (
        <div className="grid grid-cols-3 divide-x rounded-lg border text-center">
          <div className="py-3">
            <p className="text-lg font-bold">{fp.completedJobs}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div className="py-3">
            <p className="text-lg font-bold">
              {fp.ratingAvg > 0 ? fp.ratingAvg.toFixed(1) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Rating</p>
          </div>
          <div className="py-3">
            <p className="text-lg font-bold">
              {fp.hourlyRate ? formatKES(fp.hourlyRate) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Hourly Rate</p>
          </div>
        </div>
      )}

      {/* Bio */}
      {profile.bio && (
        <div>
          <h2 className="text-lg font-semibold">About</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {profile.bio}
          </p>
        </div>
      )}

      {/* Skills */}
      {isFreelancer && fp?.skills && fp.skills.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold">Skills</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {fp.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex rounded-full border bg-muted px-3 py-1 text-xs font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Services / Listings */}
      {profile.listings && profile.listings.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold">Services</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {profile.listings.map((listing) => (
              <Link
                key={listing.id}
                href={`/services/${listing.id}`}
                className="rounded-lg border p-4 transition-colors hover:bg-muted"
              >
                <h3 className="font-medium line-clamp-2">{listing.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {listing.description}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {listing.category?.name}
                  </span>
                  <span className="font-semibold text-primary">
                    {formatKES(listing.price)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {profile.reviewsReceived && profile.reviewsReceived.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold">Reviews</h2>

          {/* Rating Summary Breakdown */}
          {reviewSummary && reviewSummary.totalCount > 0 && (
            <div className="mt-3 rounded-lg border p-4">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold">{reviewSummary.avgRating.toFixed(1)}</p>
                  <div className="flex items-center justify-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < Math.round(reviewSummary.avgRating)
                            ? "fill-yellow-500 text-yellow-500"
                            : "text-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {reviewSummary.totalCount} review{reviewSummary.totalCount !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex-1 space-y-1">
                  {([5, 4, 3, 2, 1] as const).map((star) => {
                    const starCount = reviewSummary.breakdown[star] ?? 0;
                    const pct = reviewSummary.totalCount > 0
                      ? (starCount / reviewSummary.totalCount) * 100
                      : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="w-3 text-right text-muted-foreground">{star}</span>
                        <Star className="h-3 w-3 text-yellow-500 shrink-0" />
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-yellow-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-6 text-right text-muted-foreground">{starCount}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="mt-3 space-y-3">
            {profile.reviewsReceived.map((review) => (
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

      {/* Report User */}
      {me && me.id !== params.id && (
        <div className="border-t pt-4">
          <button
            onClick={() => setShowReportForm(!showReportForm)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition"
          >
            <Flag className="h-3 w-3" />
            Report this user
          </button>

          {showReportForm && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
              <h3 className="font-semibold text-red-800 text-sm">Report User</h3>
              <p className="text-xs text-red-600">
                If this user is violating our guidelines, let us know.
              </p>
              <input
                type="text"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Reason (e.g. 'Fake profile')"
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
                      targetType: "user",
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
      )}
    </div>
  );
}
