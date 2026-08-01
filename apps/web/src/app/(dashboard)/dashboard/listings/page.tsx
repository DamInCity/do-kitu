import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { Plus, ListChecks } from "lucide-react";
import { formatKES } from "@do-kitu/ui/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

export default async function MyListingsPage() {
  const trpc = await createServerCaller();
  const listings = await trpc.listing.myListings();

  return (
    <div className="page-container space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="section-label">Freelancer</p>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Your services
          </h1>
        </div>
        <Link
          href="/create/listing"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-kitu-sm"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No services yet"
          description="List what you offer so clients can find and hire you."
          action={
            <Link
              href="/create/listing"
              className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Create your first service
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3">
          {listings.map((listing) => (
            <Link
              key={listing.id}
              href={`/services/${listing.id}`}
              className="kitu-card flex items-center justify-between gap-3 p-4 pressable"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-semibold leading-snug line-clamp-1">
                  {listing.title}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{listing.category?.name}</span>
                  <span className="price-display text-xs">
                    {formatKES(listing.price)}
                  </span>
                  <span>{listing.deliveryDays} days</span>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                  listing.status === "active"
                    ? "bg-primary/12 text-primary"
                    : listing.status === "paused"
                      ? "bg-warning/15 text-warning-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {listing.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
