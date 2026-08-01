"use client";

import Link from "next/link";
import { Bell, MessageSquare } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { Logo } from "@/components/brand/logo";

export function TopBar() {
  const { data: unreadCount } = trpc.notification.unreadCount.useQuery(
    undefined,
    { refetchInterval: 30_000 }
  );

  return (
    <header className="sticky top-0 z-40 glass-chrome border-b">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Logo href="/dashboard" size="md" />

        <div className="flex items-center gap-0.5">
          <Link
            href="/messages"
            className="pressable flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Messages"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
          </Link>
          <Link
            href="/notifications"
            className="pressable relative flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={
              unreadCount && unreadCount > 0
                ? `${unreadCount} notifications`
                : "Notifications"
            }
          >
            <Bell className="h-5 w-5" strokeWidth={1.75} />
            {!!unreadCount && unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-highlight px-1 text-[10px] font-bold text-highlight-foreground shadow-kitu-xs">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
