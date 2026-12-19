"use client";

import { useEffect, useState, type FormEvent } from "react";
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

const conditions = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" }
];

function validUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export default function CreateListingPage() {
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([""]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const result = await apiRequest<{
          success: boolean;
          categories: Category[];
        }>("/seller/listing-categories", {
          signal: controller.signal
        });

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error("Unable to load categories");
        }

        setCategories(result.categories);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load categories"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [requestKey]);

  function updateField(
    field: keyof typeof initialForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));

    setFormError("");
  }

  function updateImage(index: number, value: string) {
    setImages((current) =>
      current.map((image, i) =>
        i === index ? value : image
      )
    );

    setFormError("");
  }

  function resetForm() {
    setForm(initialForm);
    setImages([""]);
    setFormError("");
    setSuccess(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    setFormError("");

    const imageUrls = [
      ...new Set(images.map((image) => image.trim()).filter(Boolean))
    ];

    if (
      !imageUrls.length ||
      !imageUrls.every(validUrl)
    ) {
      setFormError("Provide at least one valid product image URL.");
      return;
    }

    if (
      form.title.trim().length < 3 ||
      form.description.trim().length < 20 ||
      form.location.trim().length < 3
    ) {
      setFormError("Please complete all required product information.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        listingId: string;
        message?: string;
      }>("/seller/listings", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          location: form.location.trim(),
          price: Number(form.price),
          images: imageUrls
        })
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to create listing");
      }

      setSuccess(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create listing"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const previewImages = images
    .map((image) => image.trim())
    .filter(validUrl);

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <ErrorState
        message={error}
        retry={() => {
          setLoading(true);
          setRequestKey((value) => value + 1);
        }}
      />
    );
  }

  if (success) {
    return (
      <section className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-14">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8fff2] text-4xl font-bold text-[#075e46]">
          ✓
        </div>

        <h2 className="mt-6 text-3xl font-extrabold text-slate-900">
          Listing Submitted Successfully
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-600">
          Your product has been submitted for admin approval.
          It will appear in the marketplace once approved.
        </p>

        <div className="mt-5 inline-flex rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800">
          Pending Approval
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/seller/listings"
            className={primaryButton}
          >
            View My Listings
          </Link>

          <button
            type="button"
            onClick={resetForm}
            className={secondaryButton}
          >
            Create Another Listing
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-6 text-white shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
          Inventory Management
        </p>

        <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
          Create New Listing
        </h2>

        <p className="mt-3 text-sm leading-7 text-emerald-50/80">
          Add your product details and submit your listing
          for marketplace approval.
        </p>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <h3 className="text-xl font-extrabold text-slate-900">
            Product Information
          </h3>

          <fieldset disabled={submitting} className="space-y-6">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Product Title *
              </span>

              <input
                required
                minLength={3}
                maxLength={150}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Enter product title"
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Product Description *
              </span>

              <textarea
                required
                rows={5}
                minLength={20}
                maxLength={3000}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your product, features and condition..."
                className={fieldClass}
              />

              <span className="mt-2 block text-right text-xs text-slate-500">
                {form.description.length}/3000
              </span>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Category *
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
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Condition *
                </span>

                <select
                  value={form.condition}
                  onChange={(e) => updateField("condition", e.target.value)}
                  className={fieldClass}
                >
                  {conditions.map((condition) => (
                    <option key={condition.value} value={condition.value}>
                      {condition.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Price (BDT) *
                </span>

                <input
                  type="number"
                  required
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="Enter product price"
                  className={fieldClass}
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Location *
                </span>

                <input
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Dhanmondi, Dhaka"
                  className={fieldClass}
                />
              </label>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-slate-900">
                  Product Images *
                </h3>

                <span className="text-xs text-slate-500">
                  Maximum 5 images
                </span>
              </div>

              {images.map((image, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="url"
                    required={index === 0}
                    maxLength={2048}
                    aria-label={`Product image ${index + 1}`}
                    value={image}
                    onChange={(e) => updateImage(index, e.target.value)}
                    placeholder={`Image URL ${index + 1}`}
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
                      className="rounded-xl bg-red-50 px-4 font-bold text-red-600 hover:bg-red-100"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}

              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    setImages((current) => [...current, ""])
                  }
                  className={secondaryButton}
                >
                  + Add Image
                </button>
              )}
            </div>
          </fieldset>

          {formError && (
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={resetForm}
              className={secondaryButton}
            >
              Reset Form
            </button>

            <button
              type="submit"
              disabled={submitting || categories.length === 0}
              className={primaryButton}
            >
              {submitting ? "Submitting..." : "Submit for Approval"}
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h3 className="font-extrabold text-slate-900">
                Live Product Preview
              </h3>
            </div>

            <ProductImage
              key={previewImages[0] || "empty"}
              listing={{
                _id: "preview",
                title: form.title || "Product",
                images: previewImages
              }}
              className="h-56 w-full rounded-none"
            />

            <div className="p-5">
              <span className="rounded-full bg-[#e8fff2] px-3 py-1 text-xs font-bold text-[#075e46]">
                {conditions.find(
                  (item) => item.value === form.condition
                )?.label}
              </span>

              <h3 className="mt-4 break-words text-lg font-extrabold text-slate-900">
                {form.title || "Your Product Title"}
              </h3>

              <p className="mt-2 text-2xl font-extrabold text-[#075e46]">
                ৳{Number(form.price || 0).toLocaleString("en-BD")}
              </p>

              <p className="mt-3 text-sm text-slate-500">
                {form.location || "Product Location"}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {categories.find(
                  (category) => category._id === form.categoryId
                )?.name || "Select a category"}
              </p>

              <p className="mt-4 line-clamp-3 break-words text-sm leading-6 text-slate-600">
                {form.description || "Product description will appear here."}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#cce8da] bg-[#e8fff2] p-6">
            <h3 className="font-extrabold text-[#075e46]">
              Listing Guidelines
            </h3>

            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>✓ Use clear and accurate product photos.</li>
              <li>✓ Provide an honest product description.</li>
              <li>✓ Select the correct category and condition.</li>
              <li>✓ Set a reasonable selling price.</li>
              <li>✓ Wait for admin approval before publication.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}