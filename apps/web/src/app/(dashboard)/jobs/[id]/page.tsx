"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  CheckCircle2,
  User,
  Users,
  Share2,
  Clock,
  Send,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatKES, timeAgo, cn } from "@do-kitu/ui/lib/utils";

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isLoading } = trpc.job.getById.useQuery(
    { id: params.id },
    { enabled: !!params.id }
  );
  const { data: me } = trpc.user.me.useQuery(undefined, { retry: false });

  const [showProposalForm, setShowProposalForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [proposedPrice, setProposedPrice] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [formError, setFormError] = useState("");

  const submitProposal = trpc.proposal.create.useMutation({
    onSuccess: () => {
      setShowProposalForm(false);
      setCoverLetter("");
      setProposedPrice("");
      setEstimatedDays("");
      setFormError("");
      utils.job.getById.invalidate({ id: params.id });
    },
    onError: (err) => setFormError(err.message),
  });

  if (isLoading) {
    return (
      <div className="page-container space-y-4">
        <div className="skeleton h-5 w-20" />
        <div className="skeleton h-8 w-3/4" />
        <div className="skeleton h-16 w-full rounded-2xl" />
        <div className="skeleton h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page-container py-16 text-center">
        <h1 className="font-display text-xl font-semibold">
          Opportunity not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This job may have been removed or doesn&apos;t exist.
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Go back
        </button>
      </div>
    );
  }

  const client = job.client;
  const proposalCount = job.proposals?.length ?? 0;
  const isOwner = me?.id === job.clientId;
  const isFreelancer = me?.role === "freelancer" || me?.role === "both";
  const canPropose = job.status === "open" && !isOwner && isFreelancer;

  function handleSubmitProposal(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const priceNum = Math.round(parseFloat(proposedPrice) * 100);
    const daysNum = parseInt(estimatedDays);
    if (!priceNum || priceNum <= 0) {
      setFormError("Enter a valid price");
      return;
    }
    if (!daysNum || daysNum <= 0) {
      setFormError("Enter a valid number of days");
      return;
    }
    submitProposal.mutate({
      jobId: params.id,
      coverLetter,
      proposedPrice: priceNum,
      estimatedDays: daysNum,
    });
  }

  const statusStyles: Record<string, string> = {
    open: "bg-primary/12 text-primary",
    in_progress: "bg-sky-500/12 text-sky-700",
    completed: "bg-muted text-muted-foreground",
    cancelled: "bg-destructive/10 text-destructive",
  };

  const statusLabel: Record<string, string> = {
    open: "Open",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return (
    <div className="page-container space-y-6 pb-28 sm:pb-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Hero header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "badge",
              statusStyles[job.status] ?? statusStyles.open
            )}
          >
            {statusLabel[job.status] ?? job.status}
          </span>
          {job.category && (
            <Link
              href={`/browse?category=${job.category.id}&tab=jobs`}
              className="chip chip-idle !py-1"
            >
              {job.category.name}
            </Link>
          )}
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            Posted {timeAgo(job.createdAt)}
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {job.title}
        </h1>

        {client && (
          <Link
            href={`/u/${client.id}`}
            className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-kitu-xs transition-colors hover:bg-muted/50 pressable"
          >
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-primary/10 ring-1 ring-border/60">
              {client.avatarUrl ? (
                <Image
                  src={client.avatarUrl}
                  alt=""
                  width={44}
                  height={44}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-semibold">{client.fullName}</span>
                {client.isVerified && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                )}
              </div>
              {client.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {client.location}
                </span>
              )}
            </div>
          </Link>
        )}
      </header>

      {/* Budget card */}
      <div className="kitu-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Budget
            </p>
            <p className="price-display mt-1 text-2xl sm:text-3xl">
              {formatKES(job.budgetMin)} – {formatKES(job.budgetMax)}
            </p>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Share"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {job.deadline && (
            <div className="flex items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2.5 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 shrink-0 text-primary" />
              <span>
                Due{" "}
                {new Date(job.deadline).toLocaleDateString("en-KE", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2.5 text-sm text-muted-foreground">
            <Users className="h-4 w-4 shrink-0 text-primary" />
            <span>
              {proposalCount} proposal{proposalCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Desktop CTAs */}
        <div className="mt-5 hidden sm:block">
          {canPropose && !showProposalForm && (
            <button
              type="button"
              onClick={() => setShowProposalForm(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow transition-colors hover:bg-primary/92"
            >
              <Send className="h-4 w-4" /> Submit a proposal
            </button>
          )}
          {isOwner && proposalCount > 0 && (
            <Link
              href={`/dashboard/jobs/${params.id}/proposals`}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow"
            >
              <Users className="h-4 w-4" /> View {proposalCount} proposal
              {proposalCount !== 1 ? "s" : ""}
            </Link>
          )}
          {!me && job.status === "open" && (
            <Link
              href={`/auth/login?redirect=/jobs/${params.id}`}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow"
            >
              Log in to submit a proposal
            </Link>
          )}
        </div>
      </div>

      {/* Proposal form */}
      {showProposalForm && (
        <form
          onSubmit={handleSubmitProposal}
          className="kitu-card space-y-4 p-5 sm:p-6 animate-fade-up"
        >
          <h2 className="font-display text-lg font-semibold">Your proposal</h2>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="coverLetter" className="text-sm font-medium">
              Cover letter
            </label>
            <textarea
              id="coverLetter"
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Why you're a great fit, relevant experience, and your approach…"
              className="flex w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-kitu-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              {coverLetter.length}/2,000
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label htmlFor="proposedPrice" className="text-sm font-medium">
                Your price (KES)
              </label>
              <input
                id="proposedPrice"
                type="number"
                required
                min={1}
                step="1"
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
                placeholder={`${(job.budgetMin / 100).toLocaleString()}`}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm shadow-kitu-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="text-xs text-muted-foreground">
                Budget: {formatKES(job.budgetMin)} – {formatKES(job.budgetMax)}
              </p>
            </div>
            <div className="space-y-2">
              <label htmlFor="estimatedDays" className="text-sm font-medium">
                Delivery (days)
              </label>
              <input
                id="estimatedDays"
                type="number"
                required
                min={1}
                max={365}
                value={estimatedDays}
                onChange={(e) => setEstimatedDays(e.target.value)}
                placeholder="7"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm shadow-kitu-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          {proposedPrice && parseFloat(proposedPrice) > 0 && (
            <div className="rounded-xl bg-surface-sunken p-4 text-sm">
              <p className="font-semibold">Fee breakdown</p>
              <div className="mt-2 space-y-1 text-muted-foreground">
                <p className="flex justify-between">
                  <span>Your price</span>
                  <span className="tabular-nums">
                    {formatKES(Math.round(parseFloat(proposedPrice) * 100))}
                  </span>
                </p>
                <p className="flex justify-between">
                  <span>Platform fee (5%)</span>
                  <span className="tabular-nums">
                    −
                    {formatKES(
                      Math.round(parseFloat(proposedPrice) * 100 * 0.05)
                    )}
                  </span>
                </p>
                <p className="flex justify-between border-t border-border/60 pt-2 font-semibold text-foreground">
                  <span>You receive</span>
                  <span className="price-display tabular-nums">
                    {formatKES(
                      Math.round(parseFloat(proposedPrice) * 100 * 0.95)
                    )}
                  </span>
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitProposal.isPending}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-kitu-sm disabled:opacity-50"
            >
              {submitProposal.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                </>
              ) : (
                "Submit proposal"
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowProposalForm(false)}
              className="flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Description */}
      <section>
        <h2 className="font-display text-lg font-semibold tracking-tight">
          About the opportunity
        </h2>
        <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {job.description}
        </div>
      </section>

      {/* Sticky mobile CTA */}
      {(canPropose || (!me && job.status === "open") || (isOwner && proposalCount > 0)) &&
        !showProposalForm && (
          <div className="fixed inset-x-0 bottom-[calc(var(--nav-height)+env(safe-area-inset-bottom))] z-30 border-t border-border/70 bg-background/95 p-3 backdrop-blur-xl sm:hidden">
            {canPropose && (
              <button
                type="button"
                onClick={() => setShowProposalForm(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-kitu-glow"
              >
                <Send className="h-4 w-4" /> Submit a proposal
              </button>
            )}
            {isOwner && proposalCount > 0 && (
              <Link
                href={`/dashboard/jobs/${params.id}/proposals`}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground"
              >
                View {proposalCount} proposal{proposalCount !== 1 ? "s" : ""}
              </Link>
            )}
            {!me && job.status === "open" && (
              <Link
                href={`/auth/login?redirect=/jobs/${params.id}`}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground"
              >
                Log in to propose
              </Link>
            )}
          </div>
        )}
    </div>
  );
}
