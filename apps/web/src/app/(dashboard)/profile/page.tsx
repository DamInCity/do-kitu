import { createServerCaller } from "@/lib/trpc/server";
import Link from "next/link";
import { MapPin, Star, Edit, Shield } from "lucide-react";

export default async function ProfilePage() {
  const trpc = await createServerCaller();
  const user = await trpc.user.me();

  if (!user) return null;

  const isFreelancer = user.role === "freelancer" || user.role === "both";

  return (
    <div className="container max-w-lg space-y-6 py-6">
      {/* Profile Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            user.fullName?.charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">{user.fullName}</h1>
            {user.isVerified && (
              <Shield className="h-4 w-4 text-primary" />
            )}
          </div>
          {isFreelancer && user.freelancerProfile?.headline && (
            <p className="text-sm text-muted-foreground">
              {user.freelancerProfile.headline}
            </p>
          )}
          {user.location && (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {user.location}
            </p>
          )}
        </div>
        <Link
          href="/profile/edit"
          className="rounded-full p-2 hover:bg-muted"
        >
          <Edit className="h-4 w-4" />
        </Link>
      </div>

      {/* Bio */}
      {user.bio && (
        <div className="space-y-1">
          <h2 className="text-sm font-semibold">About</h2>
          <p className="text-sm text-muted-foreground">{user.bio}</p>
        </div>
      )}

      {/* Freelancer Stats */}
      {isFreelancer && user.freelancerProfile && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-lg font-bold">
                <Star className="h-4 w-4 text-yellow-500" />
                {user.freelancerProfile.ratingAvg.toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground">Rating</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <div className="text-lg font-bold">
                {user.freelancerProfile.reviewCount}
              </div>
              <p className="text-xs text-muted-foreground">Reviews</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <div className="text-lg font-bold">
                {user.freelancerProfile.completedJobs}
              </div>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>

          {/* Skills */}
          {user.freelancerProfile.skills &&
            user.freelancerProfile.skills.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-sm font-semibold">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {user.freelancerProfile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border bg-muted px-3 py-1 text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
        </>
      )}

      {/* No profile prompt */}
      {!user.bio && (
        <div className="rounded-lg border border-dashed p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Your profile is incomplete.
          </p>
          <Link
            href="/profile/edit"
            className="mt-2 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Complete Profile
          </Link>
        </div>
      )}

      {/* Sign Out */}
      <form action="/auth/signout" method="POST">
        <button
          type="submit"
          className="w-full rounded-md border py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
