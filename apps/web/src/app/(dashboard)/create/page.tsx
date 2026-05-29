import Link from "next/link";
import { Briefcase, ListChecks } from "lucide-react";

export default function CreatePage() {
  return (
    <div className="container max-w-lg space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">Create</h1>
        <p className="text-sm text-muted-foreground">
          What would you like to create?
        </p>
      </div>

      <div className="grid gap-3">
        <Link
          href="/create/listing"
          className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ListChecks className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-medium">Service Listing</h3>
            <p className="text-sm text-muted-foreground">
              Offer a service with a fixed price and delivery time
            </p>
          </div>
        </Link>

        <Link
          href="/create/job"
          className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-medium">Job Post</h3>
            <p className="text-sm text-muted-foreground">
              Describe what you need and get proposals from freelancers
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
