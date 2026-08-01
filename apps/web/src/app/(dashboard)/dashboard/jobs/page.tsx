import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import { formatKES } from "@do-kitu/ui/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import { Briefcase } from "lucide-react";

export default async function MyJobsPage() {
  const trpc = await createServerCaller();
  const jobs = await trpc.job.myJobs();

  return (
    <div className="page-container space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="section-label">Client</p>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Your jobs
          </h1>
        </div>
        <Link
          href="/create/job"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-kitu-sm"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Share what you need and freelancers will send proposals."
          action={
            <Link
              href="/create/job"
              className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Post your first job
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="kitu-card flex items-center justify-between gap-3 p-4 pressable"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-semibold leading-snug line-clamp-1">
                  {job.title}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{job.category?.name}</span>
                  <span className="price-display text-xs">
                    {formatKES(job.budgetMin)} – {formatKES(job.budgetMax)}
                  </span>
                  <span>
                    {job.proposals?.length || 0} proposal
                    {(job.proposals?.length || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                  job.status === "open"
                    ? "bg-primary/12 text-primary"
                    : job.status === "in_progress"
                      ? "bg-sky-500/12 text-sky-700"
                      : job.status === "completed"
                        ? "bg-muted text-muted-foreground"
                        : "bg-muted text-muted-foreground"
                }`}
              >
                {job.status.replace("_", " ")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
