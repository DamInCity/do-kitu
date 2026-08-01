import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { MapPin, Star, Edit, Shield, LogOut } from "lucide-react";

export default async function ProfilePage() {
  const trpc = await createServerCaller();
  const user = await trpc.user.me();

  if (!user) return null;

  const isFreelancer = user.role === "freelancer" || user.role === "both";

  return (
    <div className="page-container max-w-lg space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-18 w-18 h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 font-display text-2xl font-bold text-primary shadow-kitu-xs ring-1 ring-border/60">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            user.fullName?.charAt(0).toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-display text-xl font-bold tracking-tight">
              {user.fullName}
            </h1>
            {user.isVerified && (
              <Shield className="h-4 w-4 shrink-0 text-primary" />
            )}
          </div>
          {isFreelancer && user.freelancerProfile?.headline && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {user.freelancerProfile.headline}
            </p>
          )}
          {user.location && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {user.location}
            </p>
          )}
        </div>
        <Link
          href="/profile/edit"
          className="pressable flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-kitu-xs transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Edit profile"
        >
          <Edit className="h-4 w-4" />
        </Link>
      </div>

      {/* Bio */}
      {user.bio && (
        <section className="space-y-2">
          <h2 className="section-label">About</h2>
          <p className="text-sm leading-relaxed text-foreground/90">
            {user.bio}
          </p>
        </section>
      )}

      {/* Freelancer stats */}
      {isFreelancer && user.freelancerProfile && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="kitu-card p-3.5 text-center">
              <div className="flex items-center justify-center gap-1 font-display text-lg font-bold">
                <Star className="h-4 w-4 fill-highlight text-highlight" />
                {user.freelancerProfile.ratingAvg.toFixed(1)}
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Rating</p>
            </div>
            <div className="kitu-card p-3.5 text-center">
              <div className="font-display text-lg font-bold tabular-nums">
                {user.freelancerProfile.reviewCount}
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Reviews</p>
            </div>
            <div className="kitu-card p-3.5 text-center">
              <div className="font-display text-lg font-bold tabular-nums">
                {user.freelancerProfile.completedJobs}
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Completed
              </p>
            </div>
          </div>

          {user.freelancerProfile.skills &&
            user.freelancerProfile.skills.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="section-label">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {user.freelancerProfile.skills.map((skill) => (
                    <span key={skill} className="chip chip-idle">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}
        </>
      )}

      {!user.bio && (
        <div className="rounded-2xl border border-dashed border-border bg-surface-sunken/50 px-6 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Your profile is incomplete — stand out with a short bio and photo.
          </p>
          <Link
            href="/profile/edit"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-kitu-sm"
          >
            Complete profile
          </Link>
        </div>
      )}

      <form action="/auth/signout" method="POST">
        <button
          type="submit"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </form>
    </div>
  );
}
