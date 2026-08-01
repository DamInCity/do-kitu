import Link from "next/link";
import Image from "next/image";
import { Clock, Users, User, MapPin, CheckCircle2 } from "lucide-react";
import { formatKES, timeAgo } from "@do-kitu/ui/lib/utils";
import { cn } from "@do-kitu/ui/lib/utils";

interface JobCardProps {
  id: string;
  title: string;
  description?: string | null;
  budgetMin: number;
  budgetMax: number;
  createdAt: Date | string;
  categoryName?: string | null;
  proposalCount?: number;
  client?: {
    fullName: string;
    avatarUrl?: string | null;
    isVerified?: boolean | null;
    location?: string | null;
  } | null;
  className?: string;
  badge?: "new" | "featured" | null;
}

export function JobCard({
  id,
  title,
  description,
  budgetMin,
  budgetMax,
  createdAt,
  categoryName,
  proposalCount = 0,
  client,
  className,
  badge,
}: JobCardProps) {
  const isNew =
    badge === "new" ||
    (typeof createdAt !== "undefined" &&
      Date.now() - new Date(createdAt).getTime() < 1000 * 60 * 60 * 24);

  return (
    <Link
      href={`/jobs/${id}`}
      className={cn(
        "kitu-card group block p-4 sm:p-5 pressable",
        className
      )}
    >
      {/* Top meta row */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {isNew && <span className="badge badge-new">New</span>}
        {badge === "featured" && (
          <span className="badge badge-featured">Featured</span>
        )}
        {categoryName && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {categoryName}
          </span>
        )}
        <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" />
          {timeAgo(createdAt)}
        </span>
      </div>

      {/* Title + Budget hierarchy */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold leading-snug tracking-tight line-clamp-2 group-hover:text-primary sm:text-[17px]">
            {title}
          </h3>
          {description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Budget
          </p>
          <p className="price-display mt-0.5 text-sm sm:text-base">
            {formatKES(budgetMin)}
          </p>
          <p className="text-xs font-medium tabular-nums text-muted-foreground">
            – {formatKES(budgetMax)}
          </p>
        </div>
      </div>

      {/* Bottom row */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
        {client && (
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-primary/10">
              {client.avatarUrl ? (
                <Image
                  src={client.avatarUrl}
                  alt=""
                  width={20}
                  height={20}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-3 w-3 text-primary" />
              )}
            </span>
            <span className="truncate font-medium text-foreground/80">
              {client.fullName}
            </span>
            {client.isVerified && (
              <CheckCircle2 className="h-3 w-3 shrink-0 text-primary" />
            )}
          </span>
        )}
        {client?.location && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {client.location}
          </span>
        )}
        <span className="ml-auto flex items-center gap-1">
          <Users className="h-3 w-3" />
          {proposalCount} proposal{proposalCount !== 1 ? "s" : ""}
        </span>
      </div>
    </Link>
  );
}
