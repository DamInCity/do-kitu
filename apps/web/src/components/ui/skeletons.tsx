interface PageSkeletonProps {
  rows?: number;
  header?: boolean;
}

export function PageSkeleton({ rows = 4, header = true }: PageSkeletonProps) {
  return (
    <div className="page-container space-y-4">
      {header && (
        <div className="space-y-2">
          <div className="skeleton h-7 w-48" />
          <div className="skeleton h-4 w-64" />
        </div>
      )}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="kitu-card space-y-3 p-4">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
          <div className="flex gap-2">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="kitu-card space-y-3 p-4">
      <div className="skeleton aspect-[16/10] w-full rounded-xl" />
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/2" />
      <div className="flex justify-between">
        <div className="skeleton h-4 w-20" />
        <div className="skeleton h-4 w-16" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="page-container space-y-6">
      <div className="flex items-center gap-4">
        <div className="skeleton h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton h-5 w-36" />
          <div className="skeleton h-3 w-48" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-2/3" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="kitu-card overflow-hidden">
      <div className="skeleton aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <div className="skeleton h-7 w-7 rounded-full" />
          <div className="skeleton h-3 w-24" />
        </div>
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex justify-between pt-1">
          <div className="skeleton h-3 w-16" />
          <div className="skeleton h-5 w-20" />
        </div>
      </div>
    </div>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="kitu-card space-y-3 p-4">
      <div className="flex justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="skeleton h-5 w-4/5" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-2/3" />
        </div>
        <div className="skeleton h-8 w-20" />
      </div>
      <div className="flex gap-2 border-t border-border/60 pt-3">
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-3 w-14" />
      </div>
    </div>
  );
}
