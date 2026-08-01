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
import { formatKES, timeAgo, cn } from "@do-kitu/ui/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

const statusConfig: Record<
  string,
  { label: string; icon: React.ElementType; className: string }
> = {
  pending_payment: {
    label: "Awaiting payment",
    icon: CreditCard,
    className: "bg-warning/15 text-warning-foreground",
  },
  escrow_funded: {
    label: "Escrow funded",
    icon: ShieldCheck,
    className: "bg-sky-500/12 text-sky-700",
  },
  in_progress: {
    label: "In progress",
    icon: Clock,
    className: "bg-primary/12 text-primary",
  },
  delivered: {
    label: "Delivered",
    icon: Truck,
    className: "bg-violet-500/12 text-violet-700",
  },
  revision_requested: {
    label: "Revision requested",
    icon: AlertTriangle,
    className: "bg-orange-500/12 text-orange-700",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-primary/12 text-primary",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    className: "bg-destructive/10 text-destructive",
  },
  disputed: {
    label: "Disputed",
    icon: AlertTriangle,
    className: "bg-destructive/10 text-destructive",
  },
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
      <div className="page-container space-y-4">
        <div className="skeleton h-7 w-32" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl space-y-6">
      <div className="space-y-1">
        <p className="section-label">Orders</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Your work
        </h1>
        <p className="text-sm text-muted-foreground">
          Active projects and past deliveries
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-none">
        {(["all", "client", "freelancer"] as RoleFilter[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={cn(
              "chip shrink-0",
              roleFilter === r ? "chip-active" : "chip-idle"
            )}
          >
            {r === "all" ? "All" : r === "client" ? "As buyer" : "As seller"}
          </button>
        ))}
      </div>

      {!orders?.length && (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="When you buy a service or get hired, your orders will show up here."
          action={
            <Link
              href="/browse"
              className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-kitu-sm"
            >
              Explore opportunities
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        {orders?.map((order) => {
          const status =
            statusConfig[order.status] ?? statusConfig.pending_payment;
          const StatusIcon = status.icon;
          const isClient = me?.id === order.clientId;
          const title =
            order.serviceListing?.title ?? order.jobPost?.title ?? "Order";

          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="kitu-card group block p-4 pressable sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold leading-snug line-clamp-1 group-hover:text-primary">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {isClient ? "Buying from" : "Selling to"}{" "}
                    {isClient
                      ? order.freelancer?.fullName
                      : order.client?.fullName}{" "}
                    · {timeAgo(order.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    status.className
                  )}
                >
                  <StatusIcon className="h-3 w-3" /> {status.label}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                <span className="price-display text-base">
                  {formatKES(order.agreedPrice + order.clientFee)}
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
