"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Briefcase,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "bg-yellow-100 text-yellow-700" },
  accepted: { label: "Accepted", icon: CheckCircle2, className: "bg-green-100 text-green-700" },
  rejected: { label: "Rejected", icon: XCircle, className: "bg-red-100 text-red-700" },
  withdrawn: { label: "Withdrawn", icon: AlertTriangle, className: "bg-gray-100 text-gray-700" },
};

export default function MyProposalsPage() {
  const { data: proposals, isLoading } = trpc.proposal.myProposals.useQuery();

  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 rounded bg-muted" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">My Proposals</h1>
        <p className="text-sm text-muted-foreground">
          Track proposals you&apos;ve sent to clients
        </p>
      </div>

      {!proposals?.length && (
        <div className="space-y-3 py-12 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            You haven&apos;t submitted any proposals yet.
          </p>
          <Link
            href="/browse?tab=jobs"
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse Jobs
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {proposals?.map((proposal) => {
          const job = proposal.job;
          const status = statusConfig[proposal.status] ?? statusConfig.pending;
          const StatusIcon = status.icon;

          return (
            <Link
              key={proposal.id}
              href={`/jobs/${proposal.jobId}`}
              className="block rounded-lg border bg-card p-4 transition hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold line-clamp-1">{job?.title ?? "Job"}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    by {job?.client?.fullName ?? "Client"} · {timeAgo(proposal.createdAt)}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
                >
                  <StatusIcon className="h-3 w-3" /> {status.label}
                </span>
              </div>

              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                {proposal.coverLetter}
              </p>

              <div className="mt-3 flex items-center justify-between text-sm">
                <div className="flex gap-4">
                  <span className="font-semibold text-primary">
                    {formatKES(proposal.proposedPrice)}
                  </span>
                  <span className="text-muted-foreground">
                    {proposal.estimatedDays} day{proposal.estimatedDays !== 1 ? "s" : ""}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
