"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Trash2,
  Package,
  Star,
  MessageSquare,
  CreditCard,
  AlertTriangle,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { timeAgo } from "@do-kitu/ui/lib/utils";

const typeIcons: Record<string, React.ElementType> = {
  order_created: Package,
  order_completed: Check,
  order_cancelled: AlertTriangle,
  payment_received: CreditCard,
  payment_released: CreditCard,
  review_received: Star,
  new_message: MessageSquare,
  proposal_received: Package,
  proposal_accepted: Check,
  delivery_submitted: Package,
  revision_requested: AlertTriangle,
  dispute_raised: AlertTriangle,
};

export default function NotificationsPage() {
  const utils = trpc.useUtils();
  const [markingAll, setMarkingAll] = useState(false);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = trpc.notification.list.useInfiniteQuery(
    { limit: 20 },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  );

  const markRead = trpc.notification.markRead.useMutation({
    onSuccess: () => {
      utils.notification.list.invalidate();
      utils.notification.unreadCount.invalidate();
    },
  });

  const markAllRead = trpc.notification.markAllRead.useMutation({
    onSuccess: () => {
      setMarkingAll(false);
      utils.notification.list.invalidate();
      utils.notification.unreadCount.invalidate();
    },
  });

  const deleteNotification = trpc.notification.delete.useMutation({
    onSuccess: () => {
      utils.notification.list.invalidate();
      utils.notification.unreadCount.invalidate();
    },
  });

  const allNotifications = data?.pages.flatMap((p) => p.items) ?? [];
  const hasUnread = allNotifications.some((n) => !n.readAt);

  function handleMarkAllRead() {
    setMarkingAll(true);
    markAllRead.mutate();
  }

  function getNotificationLink(notification: (typeof allNotifications)[0]): string | null {
    const d = notification.data as Record<string, string> | null;
    if (!d) return null;
    if (d.orderId) return `/orders/${d.orderId}`;
    if (d.listingId) return `/services/${d.listingId}`;
    if (d.jobId) return `/jobs/${d.jobId}`;
    if (d.conversationId) return `/messages/${d.conversationId}`;
    if (d.profileId) return `/u/${d.profileId}`;
    return null;
  }

  if (isLoading) {
    return (
      <div className="page-container max-w-2xl space-y-4">
        <div className="skeleton h-7 w-40" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <p className="section-label">Inbox</p>
            <h1 className="font-display text-xl font-bold tracking-tight">
              Notifications
            </h1>
          </div>
        </div>
        {hasUnread && (
          <button
            onClick={handleMarkAllRead}
            disabled={markingAll}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
          >
            {markingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4" />
            )}
            Mark all read
          </button>
        )}
      </div>

      {/* Empty state */}
      {allNotifications.length === 0 && (
        <div className="space-y-3 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <BellOff className="h-7 w-7 text-primary/70" strokeWidth={1.75} />
          </div>
          <p className="font-display font-semibold">All quiet for now</p>
          <p className="text-sm text-muted-foreground">
            You&apos;ll hear about orders, messages, and reviews here.
          </p>
        </div>
      )}

      {/* Notification list */}
      <div className="space-y-1.5">
        {allNotifications.map((notification) => {
          const Icon = typeIcons[notification.type] ?? Bell;
          const isUnread = !notification.readAt;
          const link = getNotificationLink(notification);

          const content = (
            <div
              className={`group flex items-start gap-3 rounded-2xl p-3.5 transition ${
                isUnread
                  ? "bg-primary/5 hover:bg-primary/10"
                  : "hover:bg-muted/50"
              }`}
            >
              <div
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isUnread
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm leading-snug ${
                    isUnread ? "font-semibold" : "font-medium"
                  }`}
                >
                  {notification.title}
                </p>
                {notification.body && (
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                    {notification.body}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-muted-foreground/70">
                  {timeAgo(notification.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
                {isUnread && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      markRead.mutate({ id: notification.id });
                    }}
                    className="rounded-full p-1.5 hover:bg-background"
                    title="Mark as read"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    deleteNotification.mutate({ id: notification.id });
                  }}
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-background hover:text-destructive"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );

          if (link) {
            return (
              <Link
                key={notification.id}
                href={link}
                onClick={() => {
                  if (isUnread) markRead.mutate({ id: notification.id });
                }}
              >
                {content}
              </Link>
            );
          }

          return <div key={notification.id}>{content}</div>;
        })}
      </div>

      {/* Load more */}
      {hasNextPage && (
        <div className="flex justify-center pt-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 disabled:opacity-50"
          >
            {isFetchingNextPage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
