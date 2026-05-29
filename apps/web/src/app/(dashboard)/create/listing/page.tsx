"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { createClient } from "@/lib/supabase/client";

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
      // Upload images first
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

      const listing = await createListing.mutateAsync({
        title,
        description,
        categoryId,
        price: Math.round(parseFloat(price) * 100), // convert KES to cents
        deliveryDays: parseInt(deliveryDays),
        revisionsIncluded: parseInt(revisionsIncluded),
        images: imageUrls.length > 0 ? imageUrls : undefined,
      });

      router.push(`/dashboard/listings`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to create listing");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container max-w-lg space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">Create a Service</h1>
        <p className="text-sm text-muted-foreground">
          List a service you can offer to clients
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
            Service Title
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
            placeholder="Describe your service in detail..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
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
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="3"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="revisions" className="text-sm font-medium">
            Revisions Included
          </label>
          <select
            id="revisions"
            value={revisionsIncluded}
            onChange={(e) => setRevisionsIncluded(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {[0, 1, 2, 3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? "No revisions" : `${n} revision${n > 1 ? "s" : ""}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Images (up to 5)
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || []).slice(0, 5);
              setImages(files);
            }}
            className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium"
          />
          {images.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {images.length} file(s) selected
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create Service Listing"}
        </button>
      </form>
    </div>
  );
}
