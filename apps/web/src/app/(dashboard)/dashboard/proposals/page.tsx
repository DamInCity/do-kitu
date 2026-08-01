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
import { formatKES, timeAgo, cn } from "@do-kitu/ui/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

const statusConfig: Record<
  string,
  { label: string; icon: React.ElementType; className: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-warning/15 text-warning-foreground",
  },
  accepted: {
    label: "Accepted",
    icon: CheckCircle2,
    className: "bg-primary/12 text-primary",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-destructive/10 text-destructive",
  },
  withdrawn: {
    label: "Withdrawn",
    icon: AlertTriangle,
    className: "bg-muted text-muted-foreground",
  },
};

export default function MyProposalsPage() {
  const { data: proposals, isLoading } = trpc.proposal.myProposals.useQuery();

  if (isLoading) {
    return (
      <div className="page-container space-y-4">
        <div className="skeleton h-7 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl space-y-6">
      <div className="space-y-1">
        <p className="section-label">Applications</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Proposals sent
        </h1>
        <p className="text-sm text-muted-foreground">
          Track proposals you&apos;ve submitted to clients
        </p>
      </div>

      {!proposals?.length && (
        <EmptyState
          icon={Briefcase}
          title="No proposals yet"
          description="Browse open jobs and send your first proposal."
          action={
            <Link
              href="/browse?tab=jobs"
              className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Browse jobs
            </Link>
          }
        />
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
              className="kitu-card group block p-4 pressable sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold leading-snug line-clamp-1 group-hover:text-primary">
                    {job?.title ?? "Job"}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    by {job?.client?.fullName ?? "Client"} ·{" "}
                    {timeAgo(proposal.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    status.className
                  )}
                >
                  <StatusIcon className="h-3 w-3" /> {status.label}
                </span>
              </div>

              <p className="mt-2.5 line-clamp-2 text-sm text-muted-foreground">
                {proposal.coverLetter}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-sm">
                <div className="flex items-center gap-4">
                  <span className="price-display">
                    {formatKES(proposal.proposedPrice)}
                  </span>
                  <span className="text-muted-foreground">
                    {proposal.estimatedDays} day
                    {proposal.estimatedDays !== 1 ? "s" : ""}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
