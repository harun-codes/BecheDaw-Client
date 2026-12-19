"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  LoadingState,
  ErrorState,
  ProductImage,
  primaryButton,
  secondaryButton,
  fieldClass
} from "@/components/buyer/buyer-ui";

type Category = {
  _id: string;
  name: string;
};

const initialForm = {
  title: "",
  description: "",
  categoryId: "",
  condition: "used",
  price: "",
  location: ""
};

type ListingData = {
  _id: string;
  title: string;
  description: string;
  categoryId: string;
  condition: string;
  price: number;
  location: string;
  images: string[];
  status: string;
  adminRemoved?: boolean;
};

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();

  return <EditListingForm key={id} id={id} />;
}

function EditListingForm({ id }: { id: string }) {
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState<string[]>([""]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        const [product, categoryData] = await Promise.all([
          apiRequest<{
            success: boolean;
            listing: ListingData;
          }>(`/seller/listings/${id}`, {
            signal: controller.signal
          }),

          apiRequest<{
            success: boolean;
            categories: Category[];
          }>("/seller/listing-categories", {
            signal: controller.signal
          })
        ]);

        if (controller.signal.aborted) return;

        if (!product.success || !categoryData.success) {
          throw new Error("Unable to load listing");
        }

        const listing = product.listing;

        if (
          listing.adminRemoved ||
          !["active", "approved", "pending", "rejected"].includes(
            listing.status
          )
        ) {
          throw new Error("This listing cannot be edited");
        }

        setForm({
          title: listing.title,
          description: listing.description,
          categoryId: listing.categoryId,
          condition: listing.condition,
          price: String(listing.price),
          location: listing.location
        });

        setImages(
          listing.images?.length ? listing.images : [""]
        );

        setCategories(categoryData.categories);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Unable to load data"
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadData();

    return () => controller.abort();
  }, [id, requestKey]);

  function updateField(
    field: keyof typeof initialForm,
    value: string
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setFormError("");

    const urls = [...new Set(
      images.map((image) => image.trim()).filter(Boolean)
    )];

    if (!urls.length || urls.length > 5) {
      setFormError("Provide 1 to 5 product images.");
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
      }>(`/seller/listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          location: form.location.trim(),
          price: Number(form.price),
          images: urls
        })
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to update listing");
      }

      setSuccess(true);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to update listing"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <ErrorState
        message={error}
        retry={() => {
          setLoading(true);
          setError("");
          setRequestKey((value) => value + 1);
        }}
      />
    );
  }

  if (success) {
    return (
      <section className="rounded-3xl border border-emerald-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8fff2] text-4xl font-bold text-[#075e46]">
          ✓
        </div>

        <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
          Listing Updated Successfully
        </h2>

        <p className="mt-3 text-sm text-slate-600">
          Your updated product is now pending admin approval.
        </p>

        <Link
          href="/dashboard/seller/listings"
          className={`${primaryButton} mt-6`}
        >
          Back to My Listings
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/seller/listings"
        className="text-sm font-bold text-[#075e46] hover:underline"
      >
        ← Back to My Listings
      </Link>

      <section className="rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-7 text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
          Inventory Management
        </p>

        <h2 className="mt-3 text-3xl font-extrabold">
          Edit Listing
        </h2>

        <p className="mt-3 text-sm text-emerald-50/80">
          Update your product information and images.
        </p>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <fieldset disabled={saving} className="space-y-5">

            <label className="block">
              <span className="mb-2 block text-sm font-semibold">
                Product Title
              </span>

              <input
                required
                minLength={3}
                maxLength={150}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold">
                Description
              </span>

              <textarea
                required
                rows={5}
                minLength={20}
                maxLength={3000}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className={fieldClass}
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-semibold">
                  Category
                </span>

                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold">
                  Condition
                </span>

                <select
                  value={form.condition}
                  onChange={(e) => updateField("condition", e.target.value)}
                  className={`${fieldClass} capitalize`}
                >
                  {["new", "like-new", "used", "refurbished"].map((item) => (
                    <option key={item} value={item}>
                      {item.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold">
                  Price (BDT)
                </span>

                <input
                  type="number"
                  required
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  className={fieldClass}
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold">
                  Location
                </span>

                <input
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className={fieldClass}
                />
              </label>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-5">
              <h3 className="font-bold">Product Images</h3>

              {images.map((image, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="url"
                    required={index === 0}
                    maxLength={2048}
                    aria-label={`Product image ${index + 1}`}
                    value={image}
                    onChange={(e) =>
                      setImages((current) =>
                        current.map((item, i) =>
                          i === index ? e.target.value : item
                        )
                      )
                    }
                    className={fieldClass}
                  />

                  {images.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove image ${index + 1}`}
                      onClick={() =>
                        setImages((current) =>
                          current.filter((_, i) => i !== index)
                        )
                      }
                      className="rounded-xl bg-red-50 px-4 font-bold text-red-600"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}

              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() => setImages((current) => [...current, ""])}
                  className={secondaryButton}
                >
                  + Add Image
                </button>
              )}
            </div>

          </fieldset>

          {formError && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Updated listings require admin approval before
            appearing in the public marketplace again.
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Link
              href="/dashboard/seller/listings"
              className={secondaryButton}
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className={primaryButton}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>

        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h3 className="border-b border-slate-100 p-5 font-extrabold">
            Live Product Preview
          </h3>

          <ProductImage
            key={images[0]}
            listing={{
              _id: id,
              title: form.title,
              images
            }}
            className="h-56 w-full rounded-none"
          />

          <div className="space-y-3 p-5">
            <h3 className="break-words text-xl font-extrabold">
              {form.title}
            </h3>

            <p className="text-2xl font-bold text-[#075e46]">
              ৳{Number(form.price || 0).toLocaleString("en-BD")}
            </p>

            <p className="text-sm text-slate-500">
              {form.location}
            </p>

            <p className="break-words text-sm leading-7 text-slate-600">
              {form.description}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}