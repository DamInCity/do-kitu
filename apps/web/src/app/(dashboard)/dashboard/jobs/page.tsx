import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function MyJobsPage() {
  const trpc = await createServerCaller();
  const jobs = await trpc.job.myJobs();

  return (
    <div className="container space-y-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">My Jobs</h1>
        <Link
          href="/create/job"
          className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            You haven&apos;t posted any jobs yet.
          </p>
          <Link
            href="/create/job"
            className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Post your first job
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex-1">
                <h3 className="font-medium">{job.title}</h3>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{job.category?.name}</span>
                  <span>
                    KES {(job.budgetMin / 100).toLocaleString()} –{" "}
                    {(job.budgetMax / 100).toLocaleString()}
                  </span>
                  <span>
                    {job.proposals?.length || 0} proposal
                    {(job.proposals?.length || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${
                  job.status === "open"
                    ? "bg-primary/10 text-primary"
                    : job.status === "in_progress"
                    ? "bg-blue-100 text-blue-700"
                    : job.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {job.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
