"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import {
  Package,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";

const statusConfig: Record<
  string,
  { label: string; icon: React.ElementType; className: string }
> = {
  pending_payment: { label: "Awaiting Payment", icon: CreditCard, className: "bg-yellow-100 text-yellow-700" },
  escrow_funded: { label: "Escrow Funded", icon: ShieldCheck, className: "bg-blue-100 text-blue-700" },
  in_progress: { label: "In Progress", icon: Clock, className: "bg-indigo-100 text-indigo-700" },
  delivered: { label: "Delivered", icon: Truck, className: "bg-purple-100 text-purple-700" },
  revision_requested: { label: "Revision Requested", icon: AlertTriangle, className: "bg-orange-100 text-orange-700" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", icon: XCircle, className: "bg-red-100 text-red-700" },
  disputed: { label: "Disputed", icon: AlertTriangle, className: "bg-red-100 text-red-700" },
};

type RoleFilter = "all" | "client" | "freelancer";

export default function MyOrdersPage() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const { data: me } = trpc.user.me.useQuery(undefined, { retry: false });
  const { data: orders, isLoading } = trpc.order.myOrders.useQuery({
    role: roleFilter === "all" ? undefined : roleFilter,
  });

  if (isLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 rounded bg-muted" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">My Orders</h1>
        <p className="text-sm text-muted-foreground">
          Manage your active and past orders
        </p>
      </div>

      {/* Role filter */}
      <div className="flex gap-2">
        {(["all", "client", "freelancer"] as RoleFilter[]).map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              roleFilter === r
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {r === "all" ? "All" : r === "client" ? "As Buyer" : "As Seller"}
          </button>
        ))}
      </div>

      {!orders?.length && (
        <div className="space-y-3 py-12 text-center">
          <Package className="mx-auto h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            No orders yet.
          </p>
          <Link
            href="/browse"
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse Services
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {orders?.map((order) => {
          const status = statusConfig[order.status] ?? statusConfig.pending_payment;
          const StatusIcon = status.icon;
          const isClient = me?.id === order.clientId;
          const title = order.serviceListing?.title ?? order.jobPost?.title ?? "Order";

          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-lg border bg-card p-4 transition hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold line-clamp-1">{title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isClient ? "Buying from" : "Selling to"}{" "}
                    {isClient ? order.freelancer?.fullName : order.client?.fullName} ·{" "}
                    {timeAgo(order.createdAt)}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
                >
                  <StatusIcon className="h-3 w-3" /> {status.label}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-semibold text-primary">
                  {formatKES(order.agreedPrice + order.clientFee)}
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
