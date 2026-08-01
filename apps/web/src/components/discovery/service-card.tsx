import Link from "next/link";
import Image from "next/image";
import { Star, CheckCircle2, User, Clock } from "lucide-react";
import { formatKES } from "@do-kitu/ui/lib/utils";
import { cn } from "@do-kitu/ui/lib/utils";

interface ServiceCardProps {
  id: string;
  title: string;
  description?: string | null;
  price: number;
  deliveryDays?: number | null;
  categoryName?: string | null;
  images?: string[] | null;
  freelancer?: {
    fullName: string;
    avatarUrl?: string | null;
    isVerified?: boolean | null;
    freelancerProfile?: {
      ratingAvg: number;
      reviewCount?: number;
    } | null;
  } | null;
  className?: string;
  featured?: boolean;
}

export function ServiceCard({
  id,
  title,
  description,
  price,
  deliveryDays,
  categoryName,
  images,
  freelancer,
  className,
  featured,
}: ServiceCardProps) {
  const cover = images?.[0];
  const rating = freelancer?.freelancerProfile?.ratingAvg;

  return (
    <Link
      href={`/services/${id}`}
      className={cn(
        "kitu-card group flex flex-col overflow-hidden pressable",
        className
      )}
    >
      {/* Media */}
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-sunken">
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-highlight/10">
            <span className="font-display text-3xl font-bold text-primary/20">
              DK
            </span>
          </div>
        )}
        {featured && (
          <span className="badge badge-featured absolute left-3 top-3 bg-card/90 backdrop-blur-sm">
            Featured
          </span>
        )}
        {categoryName && (
          <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-2.5 py-0.5 text-[11px] font-medium text-foreground shadow-kitu-xs backdrop-blur-sm">
            {categoryName}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {/* Freelancer */}
        {freelancer && (
          <div className="mb-2.5 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/10 ring-1 ring-border/60">
              {freelancer.avatarUrl ? (
                <Image
                  src={freelancer.avatarUrl}
                  alt=""
                  width={28}
                  height={28}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-3.5 w-3.5 text-primary" />
              )}
            </div>
            <span className="truncate text-xs font-medium text-muted-foreground">
              {freelancer.fullName}
            </span>
            {freelancer.isVerified && (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
            )}
            {rating != null && rating > 0 && (
              <span className="ml-auto flex items-center gap-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                <Star className="h-3 w-3 fill-highlight text-highlight" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="font-display text-[15px] font-semibold leading-snug tracking-tight line-clamp-2 group-hover:text-primary">
          {title}
        </h3>

        {description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}

        {/* Footer */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/60 pt-3 mt-3">
          <div className="min-w-0">
            {deliveryDays != null && (
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {deliveryDays}d delivery
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              From
            </p>
            <p className="price-display text-base">{formatKES(price)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
