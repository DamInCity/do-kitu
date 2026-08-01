"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { Loader2 } from "lucide-react";

const fieldClass =
  "flex h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-kitu-xs transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:shadow-kitu-md";

export default function CreateJobPage() {
  const router = useRouter();
  const { data: categories } = trpc.category.list.useQuery();
  const createJob = trpc.job.create.useMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await createJob.mutateAsync({
        title,
        description,
        categoryId,
        budgetMin: Math.round(parseFloat(budgetMin) * 100),
        budgetMax: Math.round(parseFloat(budgetMax) * 100),
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
      });

      router.push("/dashboard/jobs");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container max-w-lg space-y-6">
      <div className="space-y-1">
        <p className="section-label">New job</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Post a job
        </h1>
        <p className="text-sm text-muted-foreground">
          Describe what you need and get proposals from freelancers
        </p>
      </div>

      <form onSubmit={handleSubmit} className="kitu-card space-y-5 p-5 sm:p-6">
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">
            Job title
          </label>
          <input
            id="title"
            type="text"
            required
            minLength={5}
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
            placeholder="e.g. Need a logo designed for my startup"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={fieldClass}
          >
            <option value="">Select a category</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            required
            minLength={20}
            maxLength={5000}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm shadow-kitu-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Describe your requirements in detail…"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label htmlFor="budgetMin" className="text-sm font-medium">
              Min budget (KES)
            </label>
            <input
              id="budgetMin"
              type="number"
              required
              min="1"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              className={fieldClass}
              placeholder="1,000"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="budgetMax" className="text-sm font-medium">
              Max budget (KES)
            </label>
            <input
              id="budgetMax"
              type="number"
              required
              min="1"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className={fieldClass}
              placeholder="5,000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="deadline" className="text-sm font-medium">
            Deadline <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-kitu-glow transition-colors hover:bg-primary/92 disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Posting…
            </>
          ) : (
            "Post job"
          )}
        </button>
      </form>
    </div>
  );
}
