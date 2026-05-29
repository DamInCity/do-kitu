"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trpc } from "@/lib/trpc/client";
import {
  Search,
  Star,
  MapPin,
  Clock,
  Users,
  SlidersHorizontal,
  CheckCircle2,
  User,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

function BrowseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTab = searchParams.get("tab") === "jobs" ? "jobs" : "services";
  const initialCategory = searchParams.get("category") || "";

  const [tab, setTab] = useState<"services" | "jobs">(initialTab as "services" | "jobs");
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<string>("newest");

  const { data: categories } = trpc.category.list.useQuery();
  const { data: listings, isLoading: listingsLoading } =
    trpc.listing.search.useQuery(
      {
        query: query || undefined,
        categoryId: categoryId || undefined,
        sortBy: sortBy as "newest" | "price_asc" | "price_desc" | "rating",
      },
      { enabled: tab === "services" }
    );
  const { data: jobs, isLoading: jobsLoading } = trpc.job.search.useQuery(
    {
      query: query || undefined,
      categoryId: categoryId || undefined,
      sortBy: sortBy === "price_asc" ? "budget_asc" : sortBy === "price_desc" ? "budget_desc" : "newest",
    },
    { enabled: tab === "jobs" }
  );

  function handleTabChange(newTab: "services" | "jobs") {
    setTab(newTab);
    setSortBy("newest");
  }

  return (
    <div className="container space-y-4 py-6">
      <h1 className="text-xl font-bold">Browse</h1>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tab === "services" ? "Search services..." : "Search jobs..."}
          className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        <button
          onClick={() => handleTabChange("services")}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
            tab === "services"
              ? "bg-background shadow-sm"
              : "text-muted-foreground"
          }`}
        >
          Services
        </button>
        <button
          onClick={() => handleTabChange("jobs")}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
            tab === "jobs"
              ? "bg-background shadow-sm"
              : "text-muted-foreground"
          }`}
        >
          Jobs
        </button>
      </div>

      {/* Category filter + Sort */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategoryId("")}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
              !categoryId ? "border-primary bg-primary/10 text-primary" : "hover:bg-muted"
            }`}
          >
            All
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                categoryId === cat.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "hover:bg-muted"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="shrink-0 rounded-md border bg-background px-2 py-1.5 text-xs"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">{tab === "services" ? "Price: Low" : "Budget: Low"}</option>
          <option value="price_desc">{tab === "services" ? "Price: High" : "Budget: High"}</option>
          {tab === "services" && <option value="rating">Top Rated</option>}
        </select>
      </div>

      {/* Services grid */}
      {tab === "services" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {listingsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-lg border p-4">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="mt-2 h-3 w-full rounded bg-muted" />
                <div className="mt-3 h-3 w-1/2 rounded bg-muted" />
              </div>
            ))
          ) : listings?.items.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
              No services found. Try adjusting your filters.
            </div>
          ) : (
            listings?.items.map((listing) => (
              <Link
                key={listing.id}
                href={`/services/${listing.id}`}
                className="group rounded-lg border p-4 transition-colors hover:border-primary/30 hover:bg-muted/50"
              >
                {/* Freelancer row */}
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/10">
                    {listing.freelancer?.avatarUrl ? (
                      <Image
                        src={listing.freelancer.avatarUrl}
                        alt={listing.freelancer.fullName}
                        width={28}
                        height={28}
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                  <span className="truncate text-xs font-medium">
                    {listing.freelancer?.fullName}
                  </span>
                  {listing.freelancer?.isVerified && (
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-primary" />
                  )}
                  {listing.freelancer?.freelancerProfile &&
                    listing.freelancer.freelancerProfile.ratingAvg > 0 && (
                      <span className="ml-auto flex items-center gap-0.5 text-xs text-muted-foreground">
                        <Star className="h-3 w-3 text-yellow-500" />
                        {listing.freelancer.freelancerProfile.ratingAvg.toFixed(1)}
                      </span>
                    )}
                </div>

                {/* Title */}
                <h3 className="mt-2 font-medium leading-snug line-clamp-2 group-hover:text-primary">
                  {listing.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {listing.description}
                </p>

                {/* Bottom row */}
                <div className="mt-3 flex items-center justify-between border-t pt-2">
                  <span className="text-xs text-muted-foreground">
                    {listing.category?.name}
                  </span>
                  <span className="text-sm font-bold text-primary">
                    {formatKES(listing.price)}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Jobs grid */}
      {tab === "jobs" && (
        <div className="grid gap-3">
          {jobsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-lg border p-4">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="mt-2 h-3 w-full rounded bg-muted" />
                <div className="mt-3 h-3 w-1/2 rounded bg-muted" />
              </div>
            ))
          ) : jobs?.items.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No jobs found. Try adjusting your filters.
            </div>
          ) : (
            jobs?.items.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="group rounded-lg border p-4 transition-colors hover:border-primary/30 hover:bg-muted/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium leading-snug line-clamp-2 group-hover:text-primary">
                      {job.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {job.description}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-primary">
                      {formatKES(job.budgetMin)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      – {formatKES(job.budgetMax)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3 border-t pt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" /> {job.client?.fullName}
                  </span>
                  <span>{job.category?.name}</span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {job.proposals?.length || 0} proposals
                  </span>
                  <span className="ml-auto flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {timeAgo(job.createdAt)}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Load more */}
      {((tab === "services" && listings?.nextCursor) ||
        (tab === "jobs" && jobs?.nextCursor)) && (
        <div className="py-4 text-center">
          <button className="rounded-md border px-6 py-2 text-sm font-medium hover:bg-muted">
            Load more
          </button>
        </div>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="container py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-24 rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
          </div>
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
