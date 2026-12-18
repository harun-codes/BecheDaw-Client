
"use client";

import { useCallback, useEffect, useState } from "react";

export type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
};

type CategoryResponse = {
  success: boolean;
  count: number;
  categories: Category[];
  message?: string;
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categories`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const result = await response.json().catch(() => null) as
        | CategoryResponse
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Unable to load categories."
        );
      }

      const validCategories = Array.isArray(result.categories)
        ? result.categories.filter(
            (category) =>
              category &&
              typeof category._id === "string" &&
              typeof category.name === "string"
          )
        : [];

      setCategories(validCategories);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

  return {
    categories,
    loading,
    error,
    reload: loadCategories
  };
}
