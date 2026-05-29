import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import {
  Briefcase,
  ListChecks,
  ArrowRight,
  FileText,
  Package,
} from "lucide-react";

export default async function DashboardPage() {
  const trpc = await createServerCaller();
  const user = await trpc.user.me();

  if (!user) {
    return null;
  }

  const isFreelancer = user.role === "freelancer" || user.role === "both";
  const isClient = user.role === "client" || user.role === "both";

  return (
    <div className="container space-y-6 py-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">
          Welcome, {user.fullName?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="text-sm text-muted-foreground">
          {isFreelancer
            ? "Find gigs and manage your services"
            : "Post jobs and find freelancers"}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        {isClient && (
          <Link
            href="/create/job"
            className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Briefcase className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">Post a Job</h3>
              <p className="text-xs text-muted-foreground">
                Describe what you need and get proposals
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}

        {isFreelancer && (
          <Link
            href="/create/listing"
            className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ListChecks className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">Create a Service</h3>
              <p className="text-xs text-muted-foreground">
                List your skills and set your price
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
      </div>

      {/* Profile completion prompt */}
      {!user.bio && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <h3 className="font-medium">Complete your profile</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a bio, profile photo, and verify your identity to stand out.
          </p>
          <Link
            href="/profile/edit"
            className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Complete profile
          </Link>
        </div>
      )}

      {/* Navigation cards for proposals & orders */}
      <div className="grid gap-3 sm:grid-cols-2">
        {isFreelancer && (
          <Link
            href="/dashboard/proposals"
            className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-600">
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">My Proposals</h3>
              <p className="text-xs text-muted-foreground">
                Track proposals you&apos;ve sent
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}

        <Link
          href="/dashboard/orders"
          className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-500/10 text-purple-600">
            <Package className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium">My Orders</h3>
            <p className="text-xs text-muted-foreground">
              View active &amp; past orders
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </div>

      {/* My Listings / Jobs sections */}
      {isFreelancer && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">My Services</h2>
            <Link
              href="/dashboard/listings"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            No services yet.{" "}
            <Link href="/create/listing" className="text-primary hover:underline">
              Create your first service listing
            </Link>
          </div>
        </section>
      )}

      {isClient && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">My Jobs</h2>
            <Link
              href="/dashboard/jobs"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            No jobs posted yet.{" "}
            <Link href="/create/job" className="text-primary hover:underline">
              Post your first job
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
