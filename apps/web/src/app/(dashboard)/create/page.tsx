import Link from "next/link";
import { Briefcase, ListChecks, ArrowRight } from "lucide-react";

export default function CreatePage() {
  return (
    <div className="page-container max-w-lg space-y-6">
      <div className="space-y-1">
        <p className="section-label">Create</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          What would you like to create?
        </h1>
        <p className="text-sm text-muted-foreground">
          Post work to hire talent, or list a service to get hired.
        </p>
      </div>

      <div className="grid gap-3">
        <Link
          href="/create/listing"
          className="kitu-card group flex items-center gap-4 p-5 pressable"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-highlight/15">
            <ListChecks className="h-6 w-6 text-highlight" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-semibold">Service listing</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Offer a service with a fixed price and delivery time
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>

        <Link
          href="/create/job"
          className="kitu-card group flex items-center gap-4 p-5 pressable"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
            <Briefcase className="h-6 w-6 text-primary" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-semibold">Job post</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Describe what you need and get proposals from freelancers
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>
      </div>
    </div>
  );
}
