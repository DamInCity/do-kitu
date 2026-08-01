"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/brand/logo";
import { ArrowRight, Loader2, Briefcase, Sparkles } from "lucide-react";
import { cn } from "@do-kitu/ui/lib/utils";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") || "client";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"client" | "freelancer" | "both">(
    defaultRole as "client" | "freelancer" | "both"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/auth/verify?email=" + encodeURIComponent(email));
  }

  return (
    <div className="auth-ambient flex min-h-dvh items-center justify-center p-4 py-10">
      <div className="w-full max-w-sm animate-fade-up space-y-7">
        <div className="text-center">
          <Logo size="lg" />
          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
            Join Do Kitu
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Kenya&apos;s marketplace for freelancers and clients
          </p>
        </div>

        <form
          onSubmit={handleSignUp}
          className="space-y-4 rounded-2xl border border-border/80 bg-card p-5 shadow-kitu-md sm:p-6"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="fullName" className="text-sm font-medium">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm shadow-kitu-xs transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="John Kamau"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm shadow-kitu-xs transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm shadow-kitu-xs transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="At least 8 characters"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">I want to</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("client")}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                  role === "client"
                    ? "border-primary/40 bg-primary/8 shadow-kitu-xs ring-1 ring-primary/20"
                    : "border-border hover:bg-muted"
                )}
              >
                <Briefcase
                  className={cn(
                    "h-4 w-4",
                    role === "client" ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span className="text-sm font-semibold">Hire</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  Find freelancers
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRole("freelancer")}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                  role === "freelancer"
                    ? "border-primary/40 bg-primary/8 shadow-kitu-xs ring-1 ring-primary/20"
                    : "border-border hover:bg-muted"
                )}
              >
                <Sparkles
                  className={cn(
                    "h-4 w-4",
                    role === "freelancer"
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                />
                <span className="text-sm font-semibold">Work</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  Offer services
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-kitu-sm transition-all hover:bg-primary/92 hover:shadow-kitu-glow disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account…
              </>
            ) : (
              <>
                Create free account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <div className="skeleton h-8 w-32" />
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
