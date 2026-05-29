import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function MyListingsPage() {
  const trpc = await createServerCaller();
  const listings = await trpc.listing.myListings();

  return (
    <div className="container space-y-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">My Services</h1>
        <Link
          href="/create/listing"
          className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            You haven&apos;t created any services yet.
          </p>
          <Link
            href="/create/listing"
            className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Create your first service
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex-1">
                <h3 className="font-medium">{listing.title}</h3>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{listing.category?.name}</span>
                  <span>KES {(listing.price / 100).toLocaleString()}</span>
                  <span>{listing.deliveryDays} days</span>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${
                  listing.status === "active"
                    ? "bg-primary/10 text-primary"
                    : listing.status === "paused"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {listing.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
