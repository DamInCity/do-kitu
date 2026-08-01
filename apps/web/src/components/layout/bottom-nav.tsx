"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Search,
  Plus,
  Package,
  User,
} from "lucide-react";
import { cn } from "@do-kitu/ui/lib/utils";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Home" },
  { href: "/browse", icon: Search, label: "Discover" },
  { href: "/create", icon: Plus, label: "Create", special: true },
  { href: "/dashboard/orders", icon: Package, label: "Orders" },
  { href: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/70 glass-chrome safe-bottom"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-nav max-w-lg items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/create" &&
              pathname.startsWith(item.href)) ||
            (item.href === "/dashboard" && pathname === "/dashboard");
          const Icon = item.icon;

          if (item.special) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="pressable flex flex-col items-center gap-0.5 px-2 py-1"
                aria-label={item.label}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-kitu-glow transition-transform active:scale-95">
                  <Icon className="h-5 w-5" strokeWidth={2.25} />
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "pressable flex min-w-[3.5rem] flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-xl transition-colors",
                  isActive && "bg-primary/10"
                )}
              >
                <Icon
                  className="h-[1.35rem] w-[1.35rem]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
