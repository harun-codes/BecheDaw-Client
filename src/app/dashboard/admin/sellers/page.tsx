"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

type Seller = {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  role: string;
  sellerStatus: string;
  isBanned: boolean;
  createdAt?: string;
};

type Application = {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  applicantName?: string;
  applicantEmail?: string;
  applicantProfileImage?: string;
  hasDocument?: boolean;
  createdAt?: string;
};

type SellersResponse = {
  success: boolean;
  count: number;
  sellers: Seller[];
};

type ApplicationsResponse = {
  success: boolean;
  count: number;
  applications: Application[];
};

type SellerDetailsResponse = {
  success: boolean;
  seller: Seller;
  statistics: {
    listingCount: number;
    salesCount: number;
  };
};

type ConfirmationDialog = {
  title: string;
  message: string;
  confirmText: string;
  tone: "danger" | "warning" | "success";
  onConfirm: () => Promise<void>;
};

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleDateString();
};

const statusStyle = (status: string) => {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "suspended":
      return "bg-orange-100 text-orange-700";
    case "banned":
      return "bg-red-200 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function AdminSellersPage() {
  const [view, setView] = useState<"sellers" | "applications">("sellers");

  const [sellers, setSellers] = useState<Seller[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  const [sellerFilter, setSellerFilter] = useState("all");
  const [applicationFilter, setApplicationFilter] = useState("pending");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [documentLoading, setDocumentLoading] = useState<string | null>(null);

  const [selectedSeller, setSelectedSeller] =
    useState<SellerDetailsResponse | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);

  const [confirmation, setConfirmation] =
    useState<ConfirmationDialog | null>(null);
  const [confirmationError, setConfirmationError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirmation || confirming) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmation(null);
        setConfirmationError("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [confirmation, confirming]);

  const loadSellers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<SellersResponse>(
        "/admin/sellers?status=all",
      );

      setSellers(result.sellers ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load sellers");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<ApplicationsResponse>(
        `/admin/seller-applications?status=${applicationFilter}`,
      );

      setApplications(result.applications ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load seller applications",
      );
    } finally {
      setLoading(false);
    }
  }, [applicationFilter]);

  useEffect(() => {
    if (view === "sellers") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadSellers();
    } else {
      void loadApplications();
    }
  }, [view, loadSellers, loadApplications]);

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const matchesStatus =
        sellerFilter === "all" || seller.sellerStatus === sellerFilter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        (seller.name ?? "").toLowerCase().includes(searchText) ||
        (seller.email ?? "").toLowerCase().includes(searchText) ||
        (seller.businessName ?? "").toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [sellers, sellerFilter, search]);

  const filteredApplications = useMemo(() => {
    const searchText = search.toLowerCase();

    return applications.filter((application) => {
      return (
        (application.applicantName ?? "").toLowerCase().includes(searchText) ||
        (application.applicantEmail ?? "").toLowerCase().includes(searchText) ||
        application.businessName.toLowerCase().includes(searchText)
      );
    });
  }, [applications, search]);

  const approvedCount = sellers.filter(
    (seller) => seller.sellerStatus === "approved" && !seller.isBanned,
  ).length;

  const pendingCount = sellers.filter(
    (seller) => seller.sellerStatus === "pending",
  ).length;

  const suspendedCount = sellers.filter(
    (seller) =>
      seller.sellerStatus === "suspended" ||
      seller.sellerStatus === "banned" ||
      seller.isBanned,
  ).length;

  const updateSellerStatus = async (
    seller: Seller,
    status: "active" | "suspended" | "banned",
  ) => {
    setBusyId(seller._id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<{ message: string }>(
        `/admin/sellers/${seller._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );

      setNotice(result.message || "Seller status updated successfully.");

      await loadSellers();
    } finally {
      setBusyId(null);
    }
  };

  const handleSellerStatus = (
    seller: Seller,
    status: "active" | "suspended" | "banned",
  ) => {
    const config: Omit<ConfirmationDialog, "onConfirm"> =
      status === "banned"
        ? {
            title: "Ban Seller Account?",
            message: `Are you sure you want to ban ${seller.name}? This will restrict the seller's access to the platform. You can reactivate the account later.`,
            confirmText: "Yes, Ban Seller",
            tone: "danger",
          }
        : status === "suspended"
          ? {
              title: "Suspend Seller Account?",
              message: `Are you sure you want to suspend ${seller.name}? The seller's access will remain restricted until the account is reactivated.`,
              confirmText: "Yes, Suspend",
              tone: "warning",
            }
          : {
              title: "Activate Seller Account?",
              message: `Are you sure you want to reactivate ${seller.name}? This will restore the seller's approved account status.`,
              confirmText: "Yes, Activate",
              tone: "success",
            };

    setConfirmationError("");
    setConfirmation({
      ...config,
      onConfirm: () => updateSellerStatus(seller, status),
    });
  };

  const reviewApplication = async (
    application: Application,
    status: "approved" | "rejected",
  ) => {
    setBusyId(application._id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<{ message: string }>(
        `/admin/seller-applications/${application._id}/review`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );

      setNotice(result.message || `Application ${status} successfully.`);

      await loadApplications();
      await loadSellers();
    } finally {
      setBusyId(null);
    }
  };

  const handleApplicationReview = (
    application: Application,
    status: "approved" | "rejected",
  ) => {
    const config: Omit<ConfirmationDialog, "onConfirm"> =
      status === "approved"
        ? {
            title: "Approve Seller Application?",
            message: `Are you sure you want to approve the seller application for ${application.businessName}?`,
            confirmText: "Yes, Approve",
            tone: "success",
          }
        : {
            title: "Reject Seller Application?",
            message: `Are you sure you want to reject the seller application for ${application.businessName}? This will mark the application as rejected.`,
            confirmText: "Yes, Reject",
            tone: "danger",
          };

    setConfirmationError("");
    setConfirmation({
      ...config,
      onConfirm: () => reviewApplication(application, status),
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmation || confirming) return;

    const currentConfirmation = confirmation;

    setConfirming(true);
    setConfirmationError("");

    try {
      await currentConfirmation.onConfirm();
      setConfirmation(null);
    } catch (err) {
      setConfirmationError(
        err instanceof Error
          ? err.message
          : "The action could not be completed. Please try again.",
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleDocumentView = async (application: Application) => {
    setDocumentLoading(application._id);

    const previewWindow = window.open("", "_blank");

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication required. Please sign in again.");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/seller-applications/${application._id}/document`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        },
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(result?.message ?? "Unable to retrieve document");
      }

      const blob = await response.blob();
      const documentUrl = URL.createObjectURL(blob);

      if (previewWindow) {
        previewWindow.location.href = documentUrl;
      } else {
        const link = document.createElement("a");
        link.href = documentUrl;
        link.download = `seller-document-${application._id}`;
        link.click();
      }

      window.setTimeout(() => {
        URL.revokeObjectURL(documentUrl);
      }, 60000);
    } catch (err) {
      previewWindow?.close();

      setError(err instanceof Error ? err.message : "Document preview failed");
    } finally {
      setDocumentLoading(null);
    }
  };

  const handleSellerDetails = async (sellerId: string) => {
    setDetailLoading(true);
    setSelectedSeller(null);
    setError("");

    try {
      const result = await apiRequest<SellerDetailsResponse>(
        `/admin/sellers/${sellerId}`,
      );

      setSelectedSeller(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve seller details",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] p-5 md:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
                Administration
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#103f32]">
                Seller Management
              </h1>

              <p className="mt-2 text-gray-600">
                Manage sellers, applications and seller account status.
              </p>
            </div>

            <button
              onClick={() => {
                if (view === "sellers") {
                  void loadSellers();
                } else {
                  void loadApplications();
                }
              }}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Refresh Data
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
              {notice}
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Sellers" value={sellers.length} />

            <StatCard title="Approved Sellers" value={approvedCount} />

            <StatCard title="Pending Sellers" value={pendingCount} />

            <StatCard title="Suspended / Banned" value={suspendedCount} />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-wrap gap-2 border-b border-gray-200 p-4">
              <button
                onClick={() => {
                  setView("sellers");
                  setSearch("");
                  setNotice("");
                }}
                className={`rounded-lg px-5 py-3 font-semibold ${
                  view === "sellers"
                    ? "bg-[#103f32] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Seller Accounts
              </button>

              <button
                onClick={() => {
                  setView("applications");
                  setSearch("");
                  setNotice("");
                }}
                className={`rounded-lg px-5 py-3 font-semibold ${
                  view === "applications"
                    ? "bg-[#103f32] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Seller Applications
              </button>
            </div>

            <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#103f32]">
                  {view === "sellers"
                    ? "All Seller Accounts"
                    : "Seller Applications"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {view === "sellers"
                    ? "View and manage registered sellers."
                    : "Review business information and uploaded documents."}
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or business..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#43836a] md:max-w-sm"
              />
            </div>

            {view === "sellers" ? (
              <>
                <div className="flex flex-wrap gap-2 px-5 pb-5">
                  {[
                    "all",
                    "pending",
                    "approved",
                    "rejected",
                    "suspended",
                    "banned",
                  ].map((status) => (
                    <button
                      key={status}
                      onClick={() => setSellerFilter(status)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                        sellerFilter === status
                          ? "bg-[#103f32] text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <Loading />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="px-5 py-4">Seller</th>
                          <th className="px-5 py-4">Business</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Joined</th>
                          <th className="px-5 py-4">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {filteredSellers.map((seller) => (
                          <tr key={seller._id} className="hover:bg-gray-50">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-gray-900">
                                {seller.name}
                              </p>
                              <p className="text-gray-500">{seller.email}</p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="font-medium text-gray-800">
                                {seller.businessName || "Not provided"}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                                  seller.sellerStatus,
                                )}`}
                              >
                                {seller.sellerStatus}
                              </span>
                            </td>

                            <td className="px-5 py-4 text-gray-600">
                              {formatDate(seller.createdAt)}
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() =>
                                    void handleSellerDetails(seller._id)
                                  }
                                  className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                >
                                  Details
                                </button>

                                {seller.sellerStatus === "approved" &&
                                  !seller.isBanned && (
                                    <>
                                      <button
                                        disabled={busyId === seller._id}
                                        onClick={() =>
                                          void handleSellerStatus(
                                            seller,
                                            "suspended",
                                          )
                                        }
                                        className="rounded-md bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700 disabled:opacity-50"
                                      >
                                        Suspend
                                      </button>

                                      <button
                                        disabled={busyId === seller._id}
                                        onClick={() =>
                                          void handleSellerStatus(
                                            seller,
                                            "banned",
                                          )
                                        }
                                        className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                                      >
                                        Ban
                                      </button>
                                    </>
                                  )}

                                {(seller.sellerStatus === "suspended" ||
                                  seller.sellerStatus === "banned" ||
                                  seller.isBanned) && (
                                  <button
                                    disabled={busyId === seller._id}
                                    onClick={() =>
                                      void handleSellerStatus(seller, "active")
                                    }
                                    className="rounded-md bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 disabled:opacity-50"
                                  >
                                    Activate
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}

                        {filteredSellers.length === 0 && (
                          <EmptyRow colSpan={5} />
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 px-5 pb-5">
                  {(["pending", "approved", "rejected"] as const).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => setApplicationFilter(status)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                          applicationFilter === status
                            ? "bg-[#103f32] text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {status}
                      </button>
                    ),
                  )}
                </div>

                {loading ? (
                  <Loading />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="px-5 py-4">Applicant</th>
                          <th className="px-5 py-4">Business</th>
                          <th className="px-5 py-4">Submitted</th>
                          <th className="px-5 py-4">Document</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {filteredApplications.map((application) => (
                          <tr
                            key={application._id}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-5 py-4">
                              <p className="font-semibold text-gray-900">
                                {application.applicantName || "Unknown"}
                              </p>

                              <p className="text-gray-500">
                                {application.applicantEmail || "N/A"}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="font-semibold text-gray-800">
                                {application.businessName}
                              </p>

                              <p className="max-w-xs truncate text-gray-500">
                                {application.businessDescription}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-gray-600">
                              {formatDate(application.createdAt)}
                            </td>

                            <td className="px-5 py-4">
                              {application.hasDocument ? (
                                <button
                                  disabled={documentLoading === application._id}
                                  onClick={() =>
                                    void handleDocumentView(application)
                                  }
                                  className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 disabled:opacity-50"
                                >
                                  {documentLoading === application._id
                                    ? "Opening..."
                                    : "View Document"}
                                </button>
                              ) : (
                                <span className="text-gray-400">
                                  No document
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                                  application.status,
                                )}`}
                              >
                                {application.status}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              {application.status === "pending" ? (
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    disabled={busyId === application._id}
                                    onClick={() =>
                                      void handleApplicationReview(
                                        application,
                                        "approved",
                                      )
                                    }
                                    className="rounded-md bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 disabled:opacity-50"
                                  >
                                    Approve
                                  </button>

                                  <button
                                    disabled={busyId === application._id}
                                    onClick={() =>
                                      void handleApplicationReview(
                                        application,
                                        "rejected",
                                      )
                                    }
                                    className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-gray-400">Reviewed</span>
                              )}
                            </td>
                          </tr>
                        ))}

                        {filteredApplications.length === 0 && (
                          <EmptyRow colSpan={6} />
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>

          {detailLoading && <Loading />}

          {selectedSeller && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-[#103f32]">
                    Seller Details
                  </h2>

                  <button
                    onClick={() => setSelectedSeller(null)}
                    className="rounded-lg bg-gray-100 px-3 py-2 text-gray-700 hover:bg-gray-200"
                  >
                    Close
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="Seller Name"
                    value={selectedSeller.seller.name}
                  />

                  <DetailItem
                    label="Email"
                    value={selectedSeller.seller.email}
                  />

                  <DetailItem
                    label="Business Name"
                    value={selectedSeller.seller.businessName}
                  />

                  <DetailItem
                    label="Phone"
                    value={selectedSeller.seller.phone}
                  />

                  <DetailItem
                    label="Address"
                    value={selectedSeller.seller.address}
                  />

                  <DetailItem
                    label="Seller Status"
                    value={selectedSeller.seller.sellerStatus}
                  />
                </div>

                <div className="mt-6 rounded-lg bg-[#f5f7f5] p-5">
                  <h3 className="mb-4 font-bold text-[#103f32]">
                    Seller Statistics
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Listings</p>
                      <p className="text-2xl font-bold text-[#103f32]">
                        {selectedSeller.statistics.listingCount}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Total Sales</p>
                      <p className="text-2xl font-bold text-[#103f32]">
                        {selectedSeller.statistics.salesCount}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Business Description
                  </p>

                  <p className="rounded-lg bg-gray-50 p-4 text-gray-700">
                    {selectedSeller.seller.businessDescription ||
                      "No business description available."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {confirmation && (
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
              onClick={(event) => {
                if (event.target === event.currentTarget && !confirming) {
                  setConfirmation(null);
                  setConfirmationError("");
                }
              }}
              role="presentation"
            >
              <div
                className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirmation-title"
                aria-describedby="confirmation-message"
              >
                <div className="p-6 sm:p-7">
                  <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
                      confirmation.tone === "danger"
                        ? "bg-red-100 text-red-600"
                        : confirmation.tone === "warning"
                          ? "bg-orange-100 text-orange-600"
                          : "bg-green-100 text-green-700"
                    }`}
                    aria-hidden="true"
                  >
                    {confirmation.tone === "success" ? "✓" : "!"}
                  </div>

                  <h2
                    id="confirmation-title"
                    className="text-xl font-bold text-gray-900"
                  >
                    {confirmation.title}
                  </h2>

                  <p
                    id="confirmation-message"
                    className="mt-3 text-sm leading-6 text-gray-600"
                  >
                    {confirmation.message}
                  </p>

                  {confirmationError && (
                    <div
                      className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                      role="alert"
                    >
                      {confirmationError}
                    </div>
                  )}

                  <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={confirming}
                      onClick={() => {
                        setConfirmation(null);
                        setConfirmationError("");
                      }}
                      className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      disabled={confirming}
                      onClick={() => void handleConfirmAction()}
                      className={`rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        confirmation.tone === "danger"
                          ? "bg-red-600 hover:bg-red-700"
                          : confirmation.tone === "warning"
                            ? "bg-orange-500 hover:bg-orange-600"
                            : "bg-[#103f32] hover:bg-[#0b3026]"
                      }`}
                    >
                      {confirming ? "Processing..." : confirmation.confirmText}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </RoleGuard>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-[#103f32]">{value}</p>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
      <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
      <p className="mt-2 break-words font-semibold text-gray-800">
        {value || "N/A"}
      </p>
    </div>
  );
}

function Loading() {
  return <div className="p-12 text-center text-gray-500">Loading data...</div>;
}

function EmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-12 text-center text-gray-500">
        No records found.
      </td>
    </tr>
  );
}