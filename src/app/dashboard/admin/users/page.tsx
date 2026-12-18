
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent
} from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  phone?: string | null;
  address?: string | null;
  role: string;
  sellerStatus?: string | null;
  isBanned: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type UserOrder = {
  id: string;
  listingId: string | null;
  sellerId: string | null;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt?: string | null;
};

type UsersResponse = {
  success: boolean;
  count: number;
  users: ManagedUser[];
};

type UserDetailsResponse = {
  success: boolean;
  user: ManagedUser;
  orderCount: number;
  orders: UserOrder[];
};

type ActionResponse = {
  success: boolean;
  message: string;
};

type UserAction = "ban" | "unban" | "promote";

type PendingAction = {
  user: ManagedUser;
  action: UserAction;
};

const formatDate = (date?: string | null) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "N/A";
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2
  }).format(amount);

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case "delivered":
    case "paid":
    case "approved":
      return "bg-green-100 text-green-700";

    case "pending":
    case "unpaid":
      return "bg-yellow-100 text-yellow-700";

    case "shipped":
    case "confirmed":
      return "bg-blue-100 text-blue-700";

    case "cancelled":
    case "refunded":
    case "failed":
    case "rejected":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);

  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] =
    useState<UserDetailsResponse | null>(null);

  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  const loadUsers = useCallback(async (searchTerm: string) => {
    setLoading(true);
    setError("");

    try {
      const query = searchTerm
        ? `?search=${encodeURIComponent(searchTerm)}`
        : "";

      const result = await apiRequest<UsersResponse>(
        `/admin/users${query}`
      );

      setUsers(result.users ?? []);
      setActiveSearch(searchTerm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUsers("");
  }, [loadUsers]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyId) {
        setPendingAction(null);
        setSelectedUser(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [busyId]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    void loadUsers(search.trim());
  };

  const handleClearSearch = () => {
    setSearch("");
    setNotice("");
    void loadUsers("");
  };

  const handleUserDetails = async (userId: string) => {
    setDetailLoading(true);
    setSelectedUser(null);
    setError("");

    try {
      const result = await apiRequest<UserDetailsResponse>(
        `/admin/users/${userId}`
      );

      setSelectedUser(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve user details"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUserAction = (
    user: ManagedUser,
    action: UserAction
  ) => {
    setError("");
    setNotice("");

    setPendingAction({
      user,
      action
    });
  };

  const confirmUserAction = async () => {
    if (!pendingAction) return;

    const { user, action } = pendingAction;

    setBusyId(user.id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<ActionResponse>(
        `/admin/users/${user.id}/${action}`,
        {
          method: "PATCH"
        }
      );

      setNotice(result.message);

      setPendingAction(null);

      if (selectedUser?.user.id === user.id) {
        setSelectedUser(null);
      }

      await loadUsers(activeSearch);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user account"
      );

      setPendingAction(null);
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = useMemo(
    () => users.filter((user) => !user.isBanned).length,
    [users]
  );

  const bannedCount = useMemo(
    () => users.filter((user) => user.isBanned).length,
    [users]
  );

  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] px-4 py-6 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
                Administration
              </p>

              <h1 className="mt-2 text-2xl font-bold text-[#103f32] sm:text-3xl">
                User Management
              </h1>

              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                View, manage and control registered customer accounts.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadUsers(activeSearch)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 11a8.1 8.1 0 0 0-14.9-4M4 4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 14.9 4M20 20v-4h-4" />
              </svg>

              {loading ? "Refreshing..." : "Refresh Data"}
            </button>

          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span className="font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <span className="font-bold">✓</span>
              <p>{notice}</p>
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Users Found"
              value={users.length}
              description="Matching customer accounts"
              icon="users"
              color="blue"
            />

            <StatCard
              title="Active Users"
              value={activeCount}
              description="Accounts currently active"
              icon="active"
              color="green"
            />

            <StatCard
              title="Banned Users"
              value={bannedCount}
              description="Restricted customer accounts"
              icon="ban"
              color="red"
            />

          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="border-b border-gray-200 p-5 sm:p-6">

              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                <div>
                  <h2 className="text-xl font-bold text-[#103f32]">
                    All Registered Users
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Search customers and manage their account permissions.
                  </p>
                </div>

                <form
                  onSubmit={handleSearch}
                  className="flex w-full flex-col gap-2 sm:flex-row xl:max-w-2xl"
                >
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name or email..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-500 placeholder:opacity-100 focus:border-[#075e46] focus:ring-2 focus:ring-[#075e46]/15"
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064b39] disabled:opacity-50"
                  >
                    Search
                  </button>

                  <button
                    type="button"
                    onClick={handleClearSearch}
                    disabled={loading}
                    className="rounded-lg bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:opacity-50"
                  >
                    Clear
                  </button>
                </form>

              </div>
            </div>

            {loading ? (
              <Loading />
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Customer
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Contact
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Account Status
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Joined
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">

                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-gray-50"
                      >

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-[#075e46]">
                              {getInitials(user.name || "User")}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Customer Account
                              </p>
                            </div>

                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-800">
                            {user.email}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {user.phone || "No phone provided"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                              user.isBanned
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {user.isBanned ? "Banned" : "Active"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                void handleUserDetails(user.id)
                              }
                              className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              Details
                            </button>

                            {user.isBanned ? (
                              <button
                                type="button"
                                disabled={busyId === user.id}
                                onClick={() =>
                                  handleUserAction(user, "unban")
                                }
                                className="rounded-md bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                              >
                                Unban
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === user.id}
                                  onClick={() =>
                                    handleUserAction(user, "ban")
                                  }
                                  className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                >
                                  Ban
                                </button>

                                <button
                                  type="button"
                                  disabled={busyId === user.id}
                                  onClick={() =>
                                    handleUserAction(user, "promote")
                                  }
                                  className="rounded-md bg-[#075e46]/10 px-3 py-2 text-xs font-semibold text-[#075e46] transition hover:bg-[#075e46]/20 disabled:opacity-50"
                                >
                                  Promote
                                </button>
                              </>
                            )}

                          </div>
                        </td>

                      </tr>
                    ))}

                    {users.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-16 text-center"
                        >
                          <div className="mx-auto max-w-sm">

                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                              ?
                            </div>

                            <h3 className="font-semibold text-gray-800">
                              No users found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                              No customer accounts match your search.
                            </p>

                          </div>
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>

              </div>
            )}

            <div className="border-t border-gray-200 bg-gray-50 px-5 py-4">
              <p className="text-sm text-gray-500">
                Showing {users.length} customer accounts
              </p>
            </div>

          </div>

        </div>

        {(detailLoading || selectedUser) && (
          <DetailsModal
            userDetails={selectedUser}
            loading={detailLoading}
            onClose={() => setSelectedUser(null)}
          />
        )}

        {pendingAction && (
          <ConfirmationModal
            pendingAction={pendingAction}
            loading={busyId === pendingAction.user.id}
            onCancel={() => setPendingAction(null)}
            onConfirm={() => void confirmUserAction()}
          />
        )}

      </main>
    </RoleGuard>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  color
}: {
  title: string;
  value: number;
  description: string;
  icon: "users" | "active" | "ban";
  color: "blue" | "green" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600"
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}
        >
          {icon === "users" && (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          )}

          {icon === "active" && (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20 6 9 17l-5-5" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          )}

          {icon === "ban" && (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m5 5 14 14" />
            </svg>
          )}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#103f32]">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">
        {description}
      </p>

    </div>
  );
}

function ConfirmationModal({
  pendingAction,
  loading,
  onCancel,
  onConfirm
}: {
  pendingAction: PendingAction;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { user, action } = pendingAction;

  const isBan = action === "ban";
  const isUnban = action === "unban";
  const isPromote = action === "promote";

  const title = isBan
    ? "Ban User Account?"
    : isUnban
      ? "Restore User Account?"
      : "Promote to Seller?";

  const description = isBan
    ? `Are you sure you want to ban ${user.name}? This user will lose access to protected account features until the account is restored.`
    : isUnban
      ? `Are you sure you want to restore ${user.name}'s account? The user will regain access to protected account features.`
      : `Are you sure you want to promote ${user.name} to an approved seller? This will change the user's account role.`;

  const buttonText = isBan
    ? "Yes, Ban User"
    : isUnban
      ? "Yes, Restore Account"
      : "Yes, Promote User";

  const theme = isBan
    ? {
        icon: "bg-red-100 text-red-600",
        button: "bg-red-600 hover:bg-red-700",
        border: "border-red-100"
      }
    : isUnban
      ? {
          icon: "bg-green-100 text-green-600",
          button: "bg-green-600 hover:bg-green-700",
          border: "border-green-100"
        }
      : {
          icon: "bg-blue-100 text-blue-600",
          button: "bg-[#075e46] hover:bg-[#064b39]",
          border: "border-blue-100"
        };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

      <button
        type="button"
        aria-label="Close confirmation modal"
        disabled={loading}
        onClick={onCancel}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        className={`relative z-10 w-full max-w-md overflow-hidden rounded-2xl border bg-white shadow-2xl ${theme.border}`}
      >

        <div className="p-6 sm:p-7">

          <div className="flex flex-col items-center text-center">

            <div
              className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full ${theme.icon}`}
            >
              {isBan && (
                <svg
                  className="h-8 w-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m5 5 14 14" />
                </svg>
              )}

              {isUnban && (
                <svg
                  className="h-8 w-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              )}

              {isPromote && (
                <svg
                  className="h-8 w-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 19V5" />
                  <path d="m5 12 7-7 7 7" />
                  <path d="M5 19h14" />
                </svg>
              )}
            </div>

            <h2
              id="confirmation-title"
              className="text-xl font-bold text-gray-900 sm:text-2xl"
            >
              {title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              {description}
            </p>

          </div>

          <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#075e46]/10 font-bold text-[#075e46]">
                {getInitials(user.name || "User")}
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">
                  {user.name}
                </p>

                <p className="truncate text-sm text-gray-500">
                  {user.email}
                </p>
              </div>

            </div>

          </div>

          {isBan && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
              <strong>Important:</strong> The user will not be able to access protected features while banned.
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">

            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${theme.button}`}
            >
              {loading ? "Processing..." : buttonText}
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

function DetailsModal({
  userDetails,
  loading,
  onClose
}: {
  userDetails: UserDetailsResponse | null;
  loading: boolean;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5">

      <button
        type="button"
        aria-label="Close details modal"
        disabled={loading}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-7">

          <div>
            <h2
              id="user-details-title"
              className="text-xl font-bold text-[#103f32] sm:text-2xl"
            >
              Customer Details
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Account information and purchase history
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            Close
          </button>

        </div>

        {loading ? (
          <Loading />
        ) : userDetails ? (
          <div className="p-5 sm:p-7">

            <div className="mb-7 flex flex-col gap-4 rounded-xl bg-[#f5f7f5] p-5 sm:flex-row sm:items-center">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#075e46] text-xl font-bold text-white">
                {getInitials(userDetails.user.name || "User")}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold text-[#103f32]">
                  {userDetails.user.name}
                </h3>

                <p className="mt-1 break-all text-sm text-gray-600">
                  {userDetails.user.email}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    userDetails.user.isBanned
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {userDetails.user.isBanned
                    ? "Banned Account"
                    : "Active Account"}
                </span>
              </div>

            </div>

            <h3 className="mb-4 text-lg font-bold text-[#103f32]">
              Personal Information
            </h3>

            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <DetailItem
                label="Full Name"
                value={userDetails.user.name}
              />

              <DetailItem
                label="Email Address"
                value={userDetails.user.email}
              />

              <DetailItem
                label="Phone Number"
                value={userDetails.user.phone}
              />

              <DetailItem
                label="Address"
                value={userDetails.user.address}
              />

              <DetailItem
                label="Account Role"
                value={userDetails.user.role}
              />

              <DetailItem
                label="Registration Date"
                value={formatDate(userDetails.user.createdAt)}
              />

            </div>

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>
                <h3 className="text-lg font-bold text-[#103f32]">
                  Order History
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  All purchases made by this customer.
                </p>
              </div>

              <span className="inline-flex w-fit rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-[#075e46]">
                Total Orders: {userDetails.orderCount}
              </span>

            </div>

            {userDetails.orders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">

                <div className="mb-3 text-3xl text-gray-300">
                  <svg
                    className="mx-auto h-10 w-10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                </div>

                <h4 className="font-semibold text-gray-700">
                  No orders yet
                </h4>

                <p className="mt-2 text-sm text-gray-500">
                  This customer has not placed any orders.
                </p>

              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-gray-200">

                <table className="w-full min-w-[650px] text-left text-sm">

                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Order Status</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">

                    {userDetails.orders.map((order) => (
                      <tr key={order.id}>

                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                          #{order.id.slice(-8)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                          {formatMoney(order.amount)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.paymentStatus)}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                          {formatDate(order.createdAt)}
                        </td>

                      </tr>
                    ))}

                  </tbody>
                </table>

              </div>
            )}

          </div>
        ) : null}

      </div>
    </div>
  );
}

function DetailItem({
  label,
  value
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">

      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-gray-800">
        {value || "N/A"}
      </p>

    </div>
  );
}

function Loading() {
  return (
    <div className="flex flex-col items-center justify-center p-12">

      <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#075e46]" />

      <p className="mt-4 text-sm font-medium text-gray-500">
        Loading data...
      </p>

    </div>
  );
}
