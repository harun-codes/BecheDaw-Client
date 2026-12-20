import { apiRequest } from "@/lib/api-client";

export type NotificationType =
  | "listing-approved"
  | "listing-rejected"
  | "seller-approved"
  | "seller-rejected"
  | "new-order"
  | "payment-success"
  | "order-status";

export type AppNotification = {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  readAt: string | null;
};

export type NotificationResponse = {
  success: boolean;
  data: {
    items: AppNotification[];
    unreadCount: number;
  };
};

export function getNotifications(
  signal?: AbortSignal
) {
  return apiRequest<NotificationResponse>(
    "/notifications",
    {
      method: "GET",
      cache: "no-store",
      signal
    }
  );
}

export function readNotification(id: string) {
  return apiRequest<{ success: boolean }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    {
      method: "PATCH"
    }
  );
}

export function readAllNotifications() {
  return apiRequest<{ success: boolean }>(
    "/notifications/read-all",
    {
      method: "PATCH"
    }
  );
}