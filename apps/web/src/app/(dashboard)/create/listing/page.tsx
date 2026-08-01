"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

const fieldClass =
  "flex h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-kitu-xs transition-shadow placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:shadow-kitu-md";

export default function CreateListingPage() {
  const router = useRouter();
  const { data: categories } = trpc.category.list.useQuery();
  const createListing = trpc.listing.create.useMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [revisionsIncluded, setRevisionsIncluded] = useState("1");
  const [images, setImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const imageUrls: string[] = [];
      if (images.length > 0) {
        const supabase = createClient();
        for (const file of images) {
          const fileName = `${Date.now()}-${file.name}`;
          const { data, error: uploadError } = await supabase.storage
            .from("listings")
            .upload(`images/${fileName}`, file);
          if (uploadError) throw uploadError;
          const {
            data: { publicUrl },
          } = supabase.storage.from("listings").getPublicUrl(data.path);
          imageUrls.push(publicUrl);
        }
      }

      await createListing.mutateAsync({
        title,
        description,
        categoryId,
        price: Math.round(parseFloat(price) * 100),
        deliveryDays: parseInt(deliveryDays),
        revisionsIncluded: parseInt(revisionsIncluded),
        images: imageUrls.length > 0 ? imageUrls : undefined,
      });

      router.push(`/dashboard/listings`);
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create listing"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container max-w-lg space-y-6">
      <div className="space-y-1">
        <p className="section-label">New service</p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          List a service
        </h1>
        <p className="text-sm text-muted-foreground">
          Showcase what you offer — set your price and delivery time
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
            Service title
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
            placeholder="e.g. I will design a professional logo"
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
            placeholder="Describe your service in detail…"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label htmlFor="price" className="text-sm font-medium">
              Price (KES)
            </label>
            <input
              id="price"
              type="number"
              required
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={fieldClass}
              placeholder="500"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="deliveryDays" className="text-sm font-medium">
              Delivery (days)
            </label>
            <input
              id="deliveryDays"
              type="number"
              required
              min="1"
              max="90"
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
              className={fieldClass}
              placeholder="3"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="revisions" className="text-sm font-medium">
            Revisions included
          </label>
          <select
            id="revisions"
            value={revisionsIncluded}
            onChange={(e) => setRevisionsIncluded(e.target.value)}
            className={fieldClass}
          >
            {[0, 1, 2, 3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n === 0
                  ? "No revisions"
                  : `${n} revision${n > 1 ? "s" : ""}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Images (up to 5)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || []).slice(0, 5);
              setImages(files);
            }}
            className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-primary/10 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-primary"
          />
          {images.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {images.length} file{images.length !== 1 ? "s" : ""} selected
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-kitu-glow transition-colors hover:bg-primary/92 disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating…
            </>
          ) : (
            "Publish service"
          )}
        </button>
      </form>
    </div>
  );
}
