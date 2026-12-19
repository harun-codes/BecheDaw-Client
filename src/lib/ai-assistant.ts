export interface AIFilters {
  search?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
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
  };
}

export class AssistantError extends Error {
  constructor(
    message: string,
    public retryable = true
  ) {
    super(message);
  }
}

export function isReply(
  value: unknown
): value is AIResponse {
  const result = value as AIResponse | undefined;

  const data = result?.data;
  const filters = data?.filters;

  return (
    result?.success === true &&
    typeof result.message === "string" &&
    !!data &&
    ["bn", "en"].includes(data.language) &&
    !!filters &&
    typeof filters.search === "string" &&
    !!filters.search.trim() &&
    (
      filters.location === undefined ||
      typeof filters.location === "string"
    ) &&
    [
      filters.minPrice,
      filters.maxPrice
    ].every(
      (number) =>
        number === undefined ||
        (
          Number.isSafeInteger(number) &&
          number >= 0
        )
    ) &&
    Array.isArray(data.products) &&
    data.products.length <= 6 &&
    data.products.every(
      (product) =>
        product &&
        typeof product._id === "string" &&
        /^[a-f\d]{24}$/i.test(product._id) &&
        typeof product.title === "string" &&
        Number.isFinite(product.price) &&
        product.price >= 0
    )
  );
}

export async function getAIRecommendations(
  message: string,
  signal?: AbortSignal,
  previousFilters?: AIFilters
): Promise<AIResponse> {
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
        message: message.trim(),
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
        : "Search failed. Please try again.",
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