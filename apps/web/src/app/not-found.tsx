import Link from "next/link";
import { Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="auth-ambient flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <Logo size="md" />
      <div className="mt-10 mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 shadow-kitu-xs">
        <Compass className="h-7 w-7 text-primary" strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        This path doesn&apos;t exist
      </h1>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        The page you&apos;re looking for may have moved — or never lived here.
      </p>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-kitu-sm"
        >
          Go home
        </Link>
        <Link
          href="/browse"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-6 text-sm font-semibold shadow-kitu-xs"
        >
          Explore opportunities
        </Link>
      </div>
    </div>
  );
}
