import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Mail } from "lucide-react";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const email = params.email;

  return (
    <div className="auth-ambient flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up space-y-6 text-center">
        <Logo size="lg" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 shadow-kitu-xs">
          <Mail className="h-7 w-7 text-primary" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Check your email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            We&apos;ve sent a verification link
            {email ? (
              <>
                {" "}
                to <span className="font-medium text-foreground">{email}</span>
              </>
            ) : (
              " to your inbox"
            )}
            . Click it to activate your account and get started.
          </p>
        </div>
        <Link
          href="/auth/login"
          className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-5 text-sm font-semibold shadow-kitu-xs transition-colors hover:bg-muted"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}
