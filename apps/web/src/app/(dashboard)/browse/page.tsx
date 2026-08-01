"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import {
  Search,
  SlidersHorizontal,
  X,
  Briefcase,
  Sparkles,
} from "lucide-react";
import { ServiceCard } from "@/components/discovery/service-card";
import { JobCard } from "@/components/discovery/job-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ServiceCardSkeleton,
  JobCardSkeleton,
} from "@/components/ui/skeletons";
import { cn } from "@do-kitu/ui/lib/utils";
import Link from "next/link";

function BrowseContent() {
  const searchParams = useSearchParams();

  const initialTab = searchParams.get("tab") === "jobs" ? "jobs" : "services";
  const initialCategory = searchParams.get("category") || "";
  const initialQuery = searchParams.get("q") || "";

  const [tab, setTab] = useState<"services" | "jobs">(
    initialTab as "services" | "jobs"
  );
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<string>("newest");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 280);
    return () => clearTimeout(t);
  }, [query]);

  const { data: categories } = trpc.category.list.useQuery();
  const { data: listings, isLoading: listingsLoading } =
    trpc.listing.search.useQuery(
      {
        query: debouncedQuery || undefined,
        categoryId: categoryId || undefined,
        sortBy: sortBy as "newest" | "price_asc" | "price_desc" | "rating",
      },
      { enabled: tab === "services" }
    );
  const { data: jobs, isLoading: jobsLoading } = trpc.job.search.useQuery(
    {
      query: debouncedQuery || undefined,
      categoryId: categoryId || undefined,
      sortBy:
        sortBy === "price_asc"
          ? "budget_asc"
          : sortBy === "price_desc"
            ? "budget_desc"
            : "newest",
    },
    { enabled: tab === "jobs" }
  );

  function handleTabChange(newTab: "services" | "jobs") {
    setTab(newTab);
    setSortBy("newest");
  }

  const activeCategory = categories?.find((c) => c.id === categoryId);
  const hasFilters = !!categoryId || !!debouncedQuery;

  return (
    <div className="page-container space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-label">Discover</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          {tab === "services"
            ? "Opportunities waiting for you"
            : "Work that needs doing"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {tab === "services"
            ? "Browse services from verified Kenyan freelancers"
            : "Browse open jobs and submit your proposal"}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            tab === "services"
              ? "Search services, skills, freelancers…"
              : "Search jobs, skills, keywords…"
          }
          className="flex h-12 w-full rounded-2xl border border-border/80 bg-card pl-11 pr-10 text-sm shadow-kitu-sm transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:shadow-kitu-md"
          aria-label="Search"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-2xl bg-muted/80 p-1">
        {(
          [
            { id: "services" as const, label: "Services", icon: Sparkles },
            { id: "jobs" as const, label: "Jobs", icon: Briefcase },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleTabChange(id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-all",
              tab === id
                ? "bg-card text-foreground shadow-kitu-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            type="button"
            onClick={() => setCategoryId("")}
            className={cn("chip", !categoryId ? "chip-active" : "chip-idle")}
          >
            All
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setCategoryId(categoryId === cat.id ? "" : cat.id)
              }
              className={cn(
                "chip",
                categoryId === cat.id ? "chip-active" : "chip-idle"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="sort-by">
          Sort by
        </label>
        <div className="relative shrink-0">
          <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <select
            id="sort-by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 appearance-none rounded-full border border-border bg-card py-1.5 pl-8 pr-7 text-xs font-medium shadow-kitu-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">
              {tab === "services" ? "Price: Low" : "Budget: Low"}
            </option>
            <option value="price_desc">
              {tab === "services" ? "Price: High" : "Budget: High"}
            </option>
            {tab === "services" && (
              <option value="rating">Top rated</option>
            )}
          </select>
        </div>
      </div>

      {/* Active filter chips */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {debouncedQuery && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="chip chip-active"
            >
              “{debouncedQuery}”
              <X className="h-3 w-3" />
            </button>
          )}
          {activeCategory && (
            <button
              type="button"
              onClick={() => setCategoryId("")}
              className="chip chip-active"
            >
              {activeCategory.name}
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Services grid */}
      {tab === "services" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {listingsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <ServiceCardSkeleton key={i} />
            ))
          ) : listings?.items.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="Nothing perfect yet"
                description="Try a different keyword or clear filters — great freelancers are on Do Kitu every day."
                action={
                  hasFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCategoryId("");
                      }}
                      className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                    >
                      Clear filters
                    </button>
                  ) : (
                    <Link
                      href="/create/listing"
                      className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                    >
                      List a service
                    </Link>
                  )
                }
              />
            </div>
          ) : (
            listings?.items.map((listing) => (
              <ServiceCard
                key={listing.id}
                id={listing.id}
                title={listing.title}
                description={listing.description}
                price={listing.price}
                deliveryDays={listing.deliveryDays}
                categoryName={listing.category?.name}
                images={listing.images}
                freelancer={listing.freelancer}
              />
            ))
          )}
        </div>
      )}

      {/* Jobs list */}
      {tab === "jobs" && (
        <div className="grid gap-3">
          {jobsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <JobCardSkeleton key={i} />
            ))
          ) : jobs?.items.length === 0 ? (
            <EmptyState
              title="Nothing perfect yet"
              description="No open jobs match right now. Broaden your search or check back soon."
              action={
                hasFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategoryId("");
                    }}
                    className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                  >
                    Clear filters
                  </button>
                ) : (
                  <Link
                    href="/create/job"
                    className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                  >
                    Post a job
                  </Link>
                )
              }
            />
          ) : (
            jobs?.items.map((job) => (
              <JobCard
                key={job.id}
                id={job.id}
                title={job.title}
                description={job.description}
                budgetMin={job.budgetMin}
                budgetMax={job.budgetMax}
                createdAt={job.createdAt}
                categoryName={job.category?.name}
                proposalCount={job.proposals?.length || 0}
                client={job.client}
              />
            ))
          )}
        </div>
      )}

      {/* Load more */}
      {((tab === "services" && listings?.nextCursor) ||
        (tab === "jobs" && jobs?.nextCursor)) && (
        <div className="py-2 text-center">
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-6 text-sm font-semibold shadow-kitu-xs transition-colors hover:bg-muted"
          >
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
        <div className="page-container space-y-4">
          <div className="skeleton h-7 w-48" />
          <div className="skeleton h-12 w-full rounded-2xl" />
          <div className="skeleton h-11 w-full rounded-2xl" />
          <div className="grid gap-3 sm:grid-cols-2">
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
          </div>
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
