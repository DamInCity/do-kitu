"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Star,
  User,
  MapPin,
  Briefcase,
  Clock,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

export default function JobProposalsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: proposals, isLoading } = trpc.proposal.listForJob.useQuery(
    { jobId: params.id },
    { enabled: !!params.id }
  );

  const acceptProposal = trpc.proposal.accept.useMutation({
    onSuccess: (order) => {
      utils.proposal.listForJob.invalidate({ jobId: params.id });
      router.push(`/orders/${order.id}`);
    },
  });

  const rejectProposal = trpc.proposal.reject.useMutation({
    onSuccess: () => {
      utils.proposal.listForJob.invalidate({ jobId: params.id });
    },
  });

  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 rounded bg-muted" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Job
      </button>

      <div>
        <h1 className="text-xl font-bold">Proposals</h1>
        <p className="text-sm text-muted-foreground">
          {proposals?.length ?? 0} proposal{(proposals?.length ?? 0) !== 1 ? "s" : ""} received
        </p>
      </div>

      {!proposals?.length && (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No proposals yet. Share your job post to attract freelancers.
        </div>
      )}

      <div className="space-y-4">
        {proposals?.map((proposal) => {
          const fl = proposal.freelancer;
          const fp = fl?.freelancerProfile;

          return (
            <div key={proposal.id} className="rounded-lg border bg-card p-5 space-y-4">
              {/* Freelancer header */}
              <div className="flex items-start gap-3">
                <Link
                  href={`/u/${fl?.id}`}
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10"
                >
                  {fl?.avatarUrl ? (
                    <Image
                      src={fl.avatarUrl}
                      alt={fl.fullName}
                      width={48}
                      height={48}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-primary" />
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Link href={`/u/${fl?.id}`} className="font-semibold hover:underline">
                      {fl?.fullName}
                    </Link>
                    {fl?.isVerified && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    )}
                  </div>
                  {fp?.headline && (
                    <p className="text-sm text-muted-foreground">{fp.headline}</p>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {fp && fp.ratingAvg > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 text-yellow-500" />
                        {fp.ratingAvg.toFixed(1)} ({fp.reviewCount})
                      </span>
                    )}
                    {fp && fp.completedJobs > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Briefcase className="h-3 w-3" /> {fp.completedJobs} completed
                      </span>
                    )}
                    {fl?.location && (
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" /> {fl.location}
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-lg font-bold text-primary">
                    {formatKES(proposal.proposedPrice)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    in {proposal.estimatedDays} day{proposal.estimatedDays !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              {/* Cover letter */}
              <div className="whitespace-pre-wrap rounded-md bg-muted/50 p-3 text-sm leading-relaxed">
                {proposal.coverLetter}
              </div>

              {/* Status / Actions */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {timeAgo(proposal.createdAt)}
                </span>

                {proposal.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => rejectProposal.mutate({ id: proposal.id })}
                      disabled={rejectProposal.isPending}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Accept this proposal for ${formatKES(proposal.proposedPrice)}? This will create an order.`)) {
                          acceptProposal.mutate({ id: proposal.id });
                        }
                      }}
                      disabled={acceptProposal.isPending}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Accept
                    </button>
                  </div>
                )}

                {proposal.status === "accepted" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                    <CheckCircle2 className="h-3 w-3" /> Accepted
                  </span>
                )}
                {proposal.status === "rejected" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                    <XCircle className="h-3 w-3" /> Rejected
                  </span>
                )}
                {proposal.status === "withdrawn" && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                    Withdrawn
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
