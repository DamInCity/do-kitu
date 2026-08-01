import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import {
  Briefcase,
  ListChecks,
  ArrowRight,
  FileText,
  Package,
  Search,
  Sparkles,
  ChevronRight,
} from "lucide-react";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const trpc = await createServerCaller();
  const user = await trpc.user.me();

  if (!user) {
    return null;
  }

  const isFreelancer = user.role === "freelancer" || user.role === "both";
  const isClient = user.role === "client" || user.role === "both";
  const firstName = user.fullName?.split(" ")[0] || "there";

  return (
    <div className="page-container space-y-7">
      {/* Welcome */}
      <div className="animate-fade-up space-y-1">
        <p className="section-label">Your space</p>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {greeting()}, {firstName} 👋
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          {isFreelancer && isClient
            ? "Let's find your next opportunity — or hire great talent."
            : isFreelancer
              ? "Let's find your next opportunity."
              : "Post work and hire Kenya's best freelancers."}
        </p>
      </div>

      {/* Quick search CTA */}
      <Link
        href="/browse"
        className="group flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-kitu-sm transition-all hover:border-primary/25 hover:shadow-kitu-md pressable"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Search className="h-4.5 w-4.5" strokeWidth={1.75} />
        </span>
        <span className="flex-1 text-sm text-muted-foreground group-hover:text-foreground">
          Search services, jobs, skills…
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>

      {/* Primary actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        {isClient && (
          <Link
            href="/create/job"
            className="kitu-card group flex items-center gap-4 p-4 pressable"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Briefcase className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold leading-snug">Post a job</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Describe what you need and get proposals
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        )}

        {isFreelancer && (
          <Link
            href="/create/listing"
            className="kitu-card group flex items-center gap-4 p-4 pressable"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-highlight/15 text-highlight-foreground">
              <ListChecks className="h-5 w-5 text-highlight" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold leading-snug">List a service</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Showcase your skills and set your price
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        )}
      </div>

      {/* Profile completion */}
      {!user.bio && (
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <div className="relative flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div className="flex-1">
              <h3 className="font-semibold">Complete your profile</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a bio, photo, and verify your identity so clients trust you
                faster.
              </p>
              <Link
                href="/profile/edit"
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-kitu-sm transition-colors hover:bg-primary/92"
              >
                Finish profile
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Shortcuts */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Your activity
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {isFreelancer && (
            <Link
              href="/dashboard/proposals"
              className="kitu-card group flex items-center gap-4 p-4 pressable"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700">
                <FileText className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium">Proposals sent</h3>
                <p className="text-xs text-muted-foreground">
                  Track applications you&apos;ve submitted
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
            </Link>
          )}

          <Link
            href="/dashboard/orders"
            className="kitu-card group flex items-center gap-4 p-4 pressable"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-700">
              <Package className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium">Orders</h3>
              <p className="text-xs text-muted-foreground">
                Active work and past deliveries
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
          </Link>
        </div>
      </section>

      {/* My Listings / Jobs */}
      {isFreelancer && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Your services
            </h2>
            <Link
              href="/dashboard/listings"
              className="text-sm font-semibold text-primary hover:text-primary/80"
            >
              View all
            </Link>
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-surface-sunken/50 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              You haven&apos;t listed a service yet.
            </p>
            <Link
              href="/create/listing"
              className="mt-3 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Create your first service
            </Link>
          </div>
        </section>
      )}

      {isClient && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Your jobs
            </h2>
            <Link
              href="/dashboard/jobs"
              className="text-sm font-semibold text-primary hover:text-primary/80"
            >
              View all
            </Link>
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-surface-sunken/50 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              No jobs posted yet.
            </p>
            <Link
              href="/create/job"
              className="mt-3 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Post your first job
            </Link>
          </div>
        </section>
      )}

      {/* Explore CTA */}
      <Link
        href="/browse"
        className="flex items-center justify-between rounded-2xl bg-primary p-5 text-primary-foreground shadow-kitu-glow transition-opacity hover:opacity-95 pressable"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground/70">
            Discover
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            Browse opportunities
          </p>
          <p className="mt-0.5 text-sm text-primary-foreground/80">
            Fresh services and open jobs near you
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </Link>
    </div>
  );
}
