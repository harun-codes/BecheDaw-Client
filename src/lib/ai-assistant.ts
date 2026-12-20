export type AICondition =
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

export type AIIntent =
  | "search"
  | "buy"
  | "sell"
  | "payment"
  | "review"
  | "condition"
  | "category"
  | "price";

export interface AIFilters {
  search?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: AICondition;
}

export interface AIProduct {
  _id: string;
  title: string;
  price: number;
  location?: string;
  condition?: string;
  image?: string | null;
  detailsUrl?: string;
}

export interface AIResponse {
  success: true;
  message: string;
  data: {
    filters: AIFilters;
    language: "bn" | "en";
    products: AIProduct[];
    total: number;
    intent?: AIIntent;
    category?: string | null;
  };
}

export class AssistantError extends Error {
  constructor(
    message: string,
    public retryable = true
  ) {
    super(message);
    this.name = "AssistantError";
  }
}

const allowedIntents: AIIntent[] = [
  "search",
  "buy",
  "sell",
  "payment",
  "review",
  "condition",
  "category",
  "price"
];

const allowedConditions: AICondition[] = [
  "new",
  "like-new",
  "used",
  "refurbished"
];

export function isReply(
  value: unknown
): value is AIResponse {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  const result = value as AIResponse;

  const data = result.data;

  if (
    result.success !== true ||
    typeof result.message !== "string" ||
    !result.message.trim() ||
    !data ||
    typeof data !== "object" ||
    !["bn", "en"].includes(data.language)
  ) {
    return false;
  }

  const filters = data.filters;

  if (
    !filters ||
    typeof filters !== "object" ||
    Array.isArray(filters)
  ) {
    return false;
  }

  if (
    data.intent !== undefined &&
    !allowedIntents.includes(data.intent)
  ) {
    return false;
  }

  if (
    data.category !== undefined &&
    data.category !== null &&
    typeof data.category !== "string"
  ) {
    return false;
  }

  if (
    filters.search !== undefined &&
    (
      typeof filters.search !== "string" ||
      !filters.search.trim() ||
      filters.search.length > 100
    )
  ) {
    return false;
  }

  if (
    filters.location !== undefined &&
    (
      typeof filters.location !== "string" ||
      !filters.location.trim() ||
      filters.location.length > 100
    )
  ) {
    return false;
  }

  if (
    filters.condition !== undefined &&
    !allowedConditions.includes(filters.condition)
  ) {
    return false;
  }

  const validPrices = [
    filters.minPrice,
    filters.maxPrice
  ].every(
    (price) =>
      price === undefined ||
      (
        Number.isSafeInteger(price) &&
        price >= 0
      )
  );

  if (!validPrices) {
    return false;
  }

  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    return false;
  }

  if (
    !Array.isArray(data.products) ||
    data.products.length > 6 ||
    !Number.isSafeInteger(data.total) ||
    data.total !== data.products.length
  ) {
    return false;
  }

  if (
    (
      data.intent === "search" ||
      data.intent === undefined ||
      data.products.length > 0
    ) &&
    !filters.search
  ) {
    return false;
  }

  return data.products.every(
    (product) =>
      product &&
      typeof product._id === "string" &&
      /^[a-f\d]{24}$/i.test(product._id) &&
      typeof product.title === "string" &&
      !!product.title.trim() &&
      Number.isFinite(product.price) &&
      product.price >= 0 &&
      (
        product.location === undefined ||
        product.location === null ||
        typeof product.location === "string"
      ) &&
      (
        product.condition === undefined ||
        product.condition === null ||
        typeof product.condition === "string"
      ) &&
      (
        product.image === undefined ||
        product.image === null ||
        typeof product.image === "string"
      ) &&
      (
        product.detailsUrl === undefined ||
        product.detailsUrl ===
          `/api/listings/${product._id}`
      )
  );
}

export async function getAIRecommendations(
  message: string,
  signal?: AbortSignal,
  previousFilters?: AIFilters
): Promise<AIResponse> {
  const text = message.trim();

  if (!text || text.length > 500) {
    throw new AssistantError(
      "Enter a message of 1–500 characters.",
      false
    );
  }

  const base = (
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:5000/api"
  ).replace(/\/+$/, "");

  const response = await fetch(
    `${base}/ai-assistant/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        previousFilters
      }),
      cache: "no-store",
      signal
    }
  );

  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new AssistantError(
      typeof result?.message === "string"
        ? result.message
        : "Request failed. Please try again.",
      response.status === 429 ||
        response.status >= 500
    );
  }

  if (!isReply(result)) {
    throw new AssistantError(
      "Invalid assistant response."
    );
  }

  return result;
}