
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
  listingCount?: number;
};

type CategoryResponse = {
  success: boolean;
  count: number;
  categories: Category[];
};

type ActionResponse = {
  success: boolean;
  message?: string;
};

type CategoryForm = {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
};

const EMPTY_FORM: CategoryForm = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

const formatDate = (value?: string) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const validImageUrl = (value: string) => {
  if (!value.trim()) return true;

  try {
    const url = new URL(value.trim());

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Category | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<CategoryResponse>(
        "/admin/categories"
      );

      setCategories(result.categories ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

  const statistics = useMemo(() => {
    const active = categories.filter(
      (category) => category.isActive
    ).length;

    const inactive = categories.length - active;

    const used = categories.filter(
      (category) => (category.listingCount ?? 0) > 0
    ).length;

    return {
      total: categories.length,
      active,
      inactive,
      used,
    };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        (category.description ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.isActive) ||
        (statusFilter === "inactive" && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description: category.description ?? "",
      image: category.image ?? "",
      isActive: category.isActive,
    });

    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    const name = form.name.trim();
    const description = form.description.trim();
    const image = form.image.trim();

    if (name.length < 2 || name.length > 80) {
      setFormError(
        "Category name must contain 2 to 80 characters."
      );
      return;
    }

    if (description.length > 1000) {
      setFormError(
        "Description cannot exceed 1000 characters."
      );
      return;
    }

    if (!validImageUrl(image)) {
      setFormError("Please enter a valid image URL.");
      return;
    }

    setSaving(true);
    setFormError("");
    setError("");
    setNotice("");

    const payload = {
      name,
      description,
      image,
      isActive: form.isActive,
    };

    try {
      const result = editingCategory
        ? await apiRequest<ActionResponse>(
            `/admin/categories/${editingCategory._id}`,
            {
              method: "PATCH",
              body: JSON.stringify(payload),
            }
          )
        : await apiRequest<ActionResponse>(
            "/admin/categories",
            {
              method: "POST",
              body: JSON.stringify(payload),
            }
          );

      setNotice(
        result.message ||
          (editingCategory
            ? "Category updated successfully."
            : "Category created successfully.")
      );

      setModalOpen(false);
      setEditingCategory(null);
      setForm(EMPTY_FORM);

      await loadCategories();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (
    category: Category
  ) => {
    if (busyId) return;

    setBusyId(category._id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<ActionResponse>(
        `/admin/categories/${category._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: !category.isActive,
          }),
        }
      );

      setNotice(
        result.message || "Category status updated."
      );

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update category."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;

    if ((deleteTarget.listingCount ?? 0) > 0) {
      setError(
        "Cannot delete a category with attached listings."
      );
      return;
    }

    setDeleting(true);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<ActionResponse>(
        `/admin/categories/${deleteTarget._id}`,
        {
          method: "DELETE",
        }
      );

      setNotice(
        result.message || "Category deleted successfully."
      );

      setDeleteTarget(null);

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete category."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#43836a]">
                Administration
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#103f32]">
                Manage Categories
              </h1>

              <p className="mt-2 text-sm text-gray-600">
                Create, organize and manage marketplace categories.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#064d3a]"
            >
              + Add Category
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={() => void loadCategories()}
                className="ml-3 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-5 flex justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >
              {notice}

              <button
                type="button"
                onClick={() => setNotice("")}
                className="font-bold"
              >
                ×
              </button>
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Categories",
                value: statistics.total,
                color: "text-[#075e46]",
              },
              {
                label: "Active Categories",
                value: statistics.active,
                color: "text-blue-700",
              },
              {
                label: "Inactive Categories",
                value: statistics.inactive,
                color: "text-amber-700",
              },
              {
                label: "Categories In Use",
                value: statistics.used,
                color: "text-violet-700",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-medium text-gray-600">
                  {stat.label}
                </p>

                <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 p-5 sm:p-6">
              <h2 className="text-xl font-bold text-[#103f32]">
                Category Directory
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                View and manage all product categories.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px]">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search categories..."
                  className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                >
                  <option value="all">All Categories</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-64 animate-pulse rounded-2xl bg-gray-100"
                    />
                  ))}
                </div>
              ) : filteredCategories.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="text-4xl text-gray-300">
                    ◇
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-gray-800">
                    {categories.length === 0
                      ? "No Categories Created"
                      : "No Matching Categories"}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    {categories.length === 0
                      ? "Create your first marketplace category."
                      : "Try another search or filter."}
                  </p>

                  {categories.length === 0 && (
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="mt-5 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white"
                    >
                      Create First Category
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <p className="mb-5 text-sm text-gray-600">
                    Showing {filteredCategories.length} of{" "}
                    {categories.length} categories
                  </p>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCategories.map((category) => (
                      <article
                        key={category._id}
                        className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="relative h-40 bg-[#e8fff2]">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-5xl font-bold text-[#075e46]/40">
                              {category.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <span
                            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                              category.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {category.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <div className="p-5">
                          <h3 className="truncate text-lg font-bold text-gray-900">
                            {category.name}
                          </h3>

                          <p className="mt-2 min-h-10 line-clamp-2 text-sm leading-5 text-gray-600">
                            {category.description ||
                              "No description provided."}
                          </p>

                          <div className="mt-4 flex justify-between border-y border-gray-100 py-3">
                            <div>
                              <p className="text-xs text-gray-600">
                                Attached Listings
                              </p>

                              <p className="mt-1 font-bold text-[#103f32]">
                                {category.listingCount ?? 0}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-xs text-gray-600">
                                Created
                              </p>

                              <p className="mt-1 text-sm font-semibold text-gray-700">
                                {formatDate(category.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(category)}
                              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:border-[#075e46] hover:bg-green-50"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={busyId !== null}
                              onClick={() =>
                                void handleToggleStatus(category)
                              }
                              className={`rounded-lg px-3 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                                category.isActive
                                  ? "bg-amber-50 text-amber-800 hover:bg-amber-100"
                                  : "bg-green-50 text-green-800 hover:bg-green-100"
                              }`}
                            >
                              {busyId === category._id
                                ? "Updating..."
                                : category.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>

                            <button
                              type="button"
                              disabled={(category.listingCount ?? 0) > 0}
                              onClick={() => setDeleteTarget(category)}
                              className="col-span-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                            >
                              {(category.listingCount ?? 0) > 0
                                ? "Cannot Delete — Listings Attached"
                                : "Delete Category"}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-modal-title"
              className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gray-200 p-5 sm:p-6">
                <div>
                  <h2
                    id="category-modal-title"
                    className="text-xl font-bold text-[#103f32]"
                  >
                    {editingCategory
                      ? "Edit Category"
                      : "Create New Category"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-600">
                    Enter the category information below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg px-3 py-2 text-xl text-gray-600 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={handleSave}
                className="space-y-5 p-5 sm:p-6"
              >
                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="category-name"
                    className="mb-2 block text-sm font-semibold text-gray-800"
                  >
                    Category Name *
                  </label>

                  <input
                    id="category-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={form.name}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        name: event.target.value,
                      })
                    }
                    placeholder="e.g. Electronics"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category-description"
                    className="mb-2 block text-sm font-semibold text-gray-800"
                  >
                    Description
                  </label>

                  <textarea
                    id="category-description"
                    rows={4}
                    maxLength={1000}
                    value={form.description}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        description: event.target.value,
                      })
                    }
                    placeholder="Describe this category..."
                    className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category-image"
                    className="mb-2 block text-sm font-semibold text-gray-800"
                  >
                    Category Image URL
                  </label>

                  <input
                    id="category-image"
                    type="url"
                    value={form.image}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        image: event.target.value,
                      })
                    }
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 placeholder:text-gray-500 placeholder:opacity-100 outline-none focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                  />

                  {form.image && validImageUrl(form.image) && (
                    <img
                      src={form.image}
                      alt="Category preview"
                      className="mt-3 h-28 w-full rounded-xl border border-gray-200 object-cover"
                    />
                  )}
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <span>
                    <span className="block text-sm font-semibold text-gray-800">
                      Active Category
                    </span>
                    <span className="mt-1 block text-xs text-gray-600">
                      Make this category visible to marketplace users.
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        isActive: event.target.checked,
                      })
                    }
                    className="h-5 w-5 accent-[#075e46]"
                  />
                </label>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#064d3a] disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingCategory
                        ? "Save Changes"
                        : "Create Category"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {deleteTarget && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-600">
                !
              </div>

              <h2
                id="delete-title"
                className="mt-4 text-center text-xl font-bold text-gray-900"
              >
                Delete Category?
              </h2>

              <p className="mt-2 text-center text-sm leading-6 text-gray-600">
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.name}</strong>?
                This action cannot be undone.
              </p>

              <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                Attached Listings:{" "}
                <strong>{deleteTarget.listingCount ?? 0}</strong>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={
                    deleting ||
                    (deleteTarget.listingCount ?? 0) > 0
                  }
                  className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-gray-300"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </RoleGuard>
  );
}
