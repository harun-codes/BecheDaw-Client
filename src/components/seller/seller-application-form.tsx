
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/components/providers/auth-provider";

type ApplicationStatus = "pending" | "approved" | "rejected";

type SellerApplication = {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: ApplicationStatus;
  createdAt: string;
  reviewedAt?: string | null;
};

type ApplicationResponse = {
  success: boolean;
  application: SellerApplication | null;
};

type SubmitResponse = {
  success: boolean;
  message: string;
  applicationId: string;
  status: ApplicationStatus;
};

type SessionUser = {
  role?: string;
  sellerStatus?: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const readDocument = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read document"));
      }
    };

    reader.onerror = () => {
      reject(new Error("Unable to read document"));
    };

    reader.readAsDataURL(file);
  });
};

export default function SellerApplicationForm() {
  const { data } = useAuth();

  const user = data?.user as SessionUser | undefined;

  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [document, setDocument] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const result = await apiRequest<ApplicationResponse>(
        "/seller-applications/me"
      );

      setApplication(result.application);

      if (result.application?.status === "approved") {
        window.location.replace("/dashboard/seller");
      }
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load seller application"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadApplication();
  }, [loadApplication]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    if (
      businessName.trim().length < 2 ||
      businessName.trim().length > 100
    ) {
      setFormError(
        "Business name must contain 2 to 100 characters."
      );
      return;
    }

    if (
      businessDescription.trim().length < 10 ||
      businessDescription.trim().length > 1000
    ) {
      setFormError(
        "Business description must contain 10 to 1000 characters."
      );
      return;
    }

    if (!document) {
      setFormError("Please upload your verification document.");
      return;
    }

    if (
      !["application/pdf", "image/jpeg", "image/png"].includes(
        document.type
      )
    ) {
      setFormError("Only PDF, JPG and PNG files are allowed.");
      return;
    }

    if (
      document.size === 0 ||
      document.size > MAX_FILE_SIZE
    ) {
      setFormError("Document must be smaller than or equal to 2 MB.");
      return;
    }

    setSubmitting(true);

    try {
      const documentData = await readDocument(document);

      const result = await apiRequest<SubmitResponse>(
        "/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            businessName: businessName.trim(),
            businessDescription: businessDescription.trim(),
            nidOrDocument: documentData
          })
        }
      );

      setSuccess(result.message);
      setBusinessName("");
      setBusinessDescription("");
      setDocument(null);

      await loadApplication();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to submit your application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isRejectedSeller =
    user?.role === "seller" &&
    user?.sellerStatus === "rejected";

  const showForm =
    !isRejectedSeller &&
    (
      !application ||
      (
        application.status === "rejected" &&
        user?.role === "user"
      )
    );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7f5]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#103f32]" />
          <p className="mt-4 text-sm text-gray-600">
            Loading your application...
          </p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="min-h-screen bg-[#f5f7f5] px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-sm">
          <p role="alert" className="text-red-600">
            {loadError}
          </p>

          <button
            onClick={loadApplication}
            className="mt-5 rounded-xl bg-[#103f32] px-5 py-3 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f5] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#43836a]">
            Seller Verification
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103f32] sm:text-4xl">
            Become a Seller
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            Submit your business information to become a verified
            seller on Bechedaw.com.
          </p>
        </div>

        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {application && (
          <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">
                Application Status
              </h2>

              <span
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${
                  application.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : application.status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {application.status}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Business Name
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {application.businessName}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Submitted On
                </p>

                <p className="mt-1 text-sm text-gray-800">
                  {new Date(
                    application.createdAt
                  ).toLocaleDateString("en-GB")}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-gray-500">
                  Business Description
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-700">
                  {application.businessDescription}
                </p>
              </div>
            </div>

            {application.status === "pending" && (
              <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                Your application is awaiting administrator review.
                You cannot create product listings until it is approved.
              </div>
            )}

            {application.status === "rejected" && (
              <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-700">
                Your seller application has been rejected.
                {user?.role === "user"
                  ? " You may submit a new application."
                  : " Please contact the administrator."}
              </div>
            )}

            {application.status === "approved" && (
              <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                Your application has been approved.
                Redirecting to your seller dashboard...
              </div>
            )}

            <button
              type="button"
              onClick={loadApplication}
              className="mt-6 rounded-xl border border-[#103f32] px-5 py-3 text-sm font-semibold text-[#103f32] transition hover:bg-[#edf5ef]"
            >
              Refresh Status
            </button>
          </section>
        )}

        {isRejectedSeller && !application && (
          <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
            Your seller account was rejected. Please contact
            the administrator.
          </div>
        )}

        {showForm && (
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-gray-900">
              Business Information
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Complete all required fields for seller verification.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-6"
            >
              <div>
                <label
                  htmlFor="businessName"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Business Name
                </label>

                <input
                  id="businessName"
                  type="text"
                  value={businessName}
                  onChange={(event) =>
                    setBusinessName(event.target.value)
                  }
                  placeholder="Enter your business name"
                  minLength={2}
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none focus:border-[#276b51]"
                />
              </div>

              <div>
                <label
                  htmlFor="businessDescription"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Business Description
                </label>

                <textarea
                  id="businessDescription"
                  value={businessDescription}
                  onChange={(event) =>
                    setBusinessDescription(event.target.value)
                  }
                  placeholder="Describe your business and the products you want to sell"
                  rows={5}
                  minLength={10}
                  maxLength={1000}
                  required
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none focus:border-[#276b51]"
                />

                <p className="mt-2 text-right text-xs text-gray-500">
                  {businessDescription.length}/1000
                </p>
              </div>

              <div>
                <label
                  htmlFor="document"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  NID or Verification Document
                </label>

                <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-6">
                  <input
                    id="document"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    required
                    onChange={(event) =>
                      setDocument(event.target.files?.[0] ?? null)
                    }
                    className="w-full text-sm text-gray-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#103f32] file:px-4 file:py-2.5 file:font-semibold file:text-white"
                  />

                  <p className="mt-3 text-xs text-gray-500">
                    Accepted formats: PDF, JPG, PNG. Maximum size: 2 MB.
                  </p>

                  {document && (
                    <p className="mt-3 break-all text-sm font-medium text-[#276b51]">
                      Selected: {document.name}
                    </p>
                  )}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#103f32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#185944] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Submitting Application..."
                  : "Submit Seller Application"}
              </button>
            </form>
          </section>
        )}

        <div className="mt-6">
          <Link
            href="/"
            className="text-sm font-semibold text-[#276b51] hover:underline"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
