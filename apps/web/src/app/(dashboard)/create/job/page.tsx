"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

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
    } catch (err: any) {
      setError(err.message || "Failed to create job");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container max-w-lg space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">Post a Job</h1>
        <p className="text-sm text-muted-foreground">
          Describe what you need and get proposals from freelancers
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">
            Job Title
          </label>
          <input
            id="title"
            type="text"
            required
            minLength={5}
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Describe your requirements in detail..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="budgetMin" className="text-sm font-medium">
              Min Budget (KES)
            </label>
            <input
              id="budgetMin"
              type="number"
              required
              min="1"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="1000"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="budgetMax" className="text-sm font-medium">
              Max Budget (KES)
            </label>
            <input
              id="budgetMax"
              type="number"
              required
              min="1"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="5000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="deadline" className="text-sm font-medium">
            Deadline (optional)
          </label>
          <input
            id="deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
}
