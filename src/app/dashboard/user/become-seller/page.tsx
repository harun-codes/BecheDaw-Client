
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent
} from "react";

import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  LoadingState,
  ErrorState,
  formatDate,
  primaryButton,
  secondaryButton,
  fieldClass
} from "@/components/buyer/buyer-ui";

type Application = {
  _id: string;
  businessName: string;
  businessDescription?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reviewNote?: string;
  createdAt?: string;
  reviewedAt?: string;
};

type ApplicationResponse = {
  success: boolean;
  application: Application | null;
  message?: string;
};

type SubmitResponse = {
  success: boolean;
  message?: string;
};

const benefits = [
  {
    icon: "01",
    title: "Create Product Listings",
    description:
      "Publish your products after seller and listing approval."
  },
  {
    icon: "02",
    title: "Manage Your Business",
    description:
      "Manage your listings, sales and marketplace activities."
  },
  {
    icon: "03",
    title: "Build Your Reputation",
    description:
      "Earn customer trust through responsible selling and genuine reviews."
  }
];

const allowedFileTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png"
];

const maxFileSize = 2 * 1024 * 1024;

function readDocument(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read document"));
      }
    };

    reader.onerror = () =>
      reject(new Error("Unable to read document"));

    reader.readAsDataURL(file);
  });
}

export default function BecomeSellerPage() {
  const [application, setApplication] =
    useState<Application | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [documentFile, setDocumentFile] =
    useState<File | null>(null);

  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplication() {
      try {
        const result = await apiRequest<ApplicationResponse>(
          "/seller-applications/me",
          {
            method: "GET",
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error(
            result.message || "Unable to load application"
          );
        }

        setApplication(result.application);
        setError("");

        if (result.application?.status === "approved") {
          window.location.replace("/dashboard/seller");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve application"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadApplication();

    return () => controller.abort();
  }, [requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  function handleDocument(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setFormError("");
    setDocumentFile(null);

    if (!file) return;

    if (!allowedFileTypes.includes(file.type)) {
      setFormError("Please upload a PDF, JPG or PNG document.");
      event.target.value = "";
      return;
    }

    if (file.size > maxFileSize) {
      setFormError("Document size cannot exceed 2 MB.");
      event.target.value = "";
      return;
    }

    setDocumentFile(file);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting || application) return;

    setFormError("");
    setFeedback("");

    const name = businessName.trim();
    const details = description.trim();

    if (name.length < 3 || name.length > 100) {
      setFormError(
        "Business name must contain 3 to 100 characters."
      );
      return;
    }

    if (details.length < 20 || details.length > 1000) {
      setFormError(
        "Business description must contain 20 to 1000 characters."
      );
      return;
    }

    if (!documentFile) {
      setFormError("Please upload your verification document.");
      return;
    }

    if (!agreed) {
      setFormError("Please accept the marketplace terms.");
      return;
    }

    setSubmitting(true);

    try {
      const nidOrDocument = await readDocument(documentFile);

      const result = await apiRequest<SubmitResponse>(
        "/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            businessName: name,
            businessDescription: details,
            nidOrDocument
          })
        }
      );

      if (!result.success) {
        throw new Error(
          result.message || "Unable to submit application"
        );
      }

      setFeedback(
        result.message || "Application submitted successfully."
      );

      setBusinessName("");
      setDescription("");
      setDocumentFile(null);
      setAgreed(false);

      refresh();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to submit application"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-6 text-white shadow-lg sm:p-9">

        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/15" />

        <div className="relative">

          <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-emerald-100">
            Grow With Bechedaw
          </span>

          <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
            Become a Seller
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/90 sm:text-base">
            Turn your unused products into opportunities.
            Apply to become a verified marketplace seller
            and start building your business.
          </p>

        </div>

      </section>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : application ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
                Application Tracking
              </p>

              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
                Seller Application Status
              </h3>
            </div>

            <button
              type="button"
              onClick={refresh}
              className={secondaryButton}
            >
              Refresh Status
            </button>

          </div>

          <div className={`mt-6 rounded-2xl border p-6 ${
            application.status === "approved"
              ? "border-emerald-200 bg-emerald-50"
              : application.status === "rejected"
                ? "border-red-200 bg-red-50"
                : "border-amber-200 bg-amber-50"
          }`}>

            <span className={`inline-flex rounded-full px-4 py-2 text-xs font-bold capitalize ${
              application.status === "approved"
                ? "bg-emerald-100 text-emerald-800"
                : application.status === "rejected"
                  ? "bg-red-100 text-red-800"
                  : "bg-amber-100 text-amber-800"
            }`}>
              {application.status}
            </span>

            <h4 className="mt-4 text-xl font-extrabold text-slate-900">
              {application.status === "approved"
                ? "Your Application Is Approved"
                : application.status === "rejected"
                  ? "Your Application Was Rejected"
                  : "Your Application Is Under Review"}
            </h4>

            <p className="mt-3 text-sm leading-7 text-slate-700">
              {application.status === "approved"
                ? "Your seller application has been approved. Open your seller dashboard to get started."
                : application.status === "rejected"
                  ? "Your seller application was not approved. You can continue using your buyer account and contact support for assistance."
                  : "Our administration team will review your business information and verification document. You can continue using your buyer account while your application is pending."}
            </p>

            {application.status === "rejected" &&
              (application.rejectionReason || application.reviewNote) && (
                <div className="mt-4 rounded-xl bg-white p-4 text-sm text-red-800">
                  <p className="font-bold">Review Feedback</p>

                  <p className="mt-2 break-words">
                    {application.rejectionReason ||
                      application.reviewNote}
                  </p>
                </div>
              )}

          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            {[
              {
                label: "Business Name",
                value: application.businessName
              },
              {
                label: "Submitted On",
                value: formatDate(application.createdAt)
              },
              {
                label: "Reviewed On",
                value: formatDate(application.reviewedAt)
              },
              {
                label: "Application Status",
                value: application.status
              }
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-[#f7faf8] p-4"
              >
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 break-words font-bold capitalize text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}

          </div>

          <div className="mt-6 flex flex-wrap gap-3">

            {application.status === "approved" ? (
              <Link
                href="/dashboard/seller"
                className={primaryButton}
              >
                Go to Seller Dashboard
              </Link>
            ) : (
              <Link
                href="/dashboard/user"
                className={primaryButton}
              >
                Back to Dashboard
              </Link>
            )}

            {application.status === "rejected" && (
              <Link
                href="/contact"
                className={secondaryButton}
              >
                Contact Support
              </Link>
            )}

          </div>

        </section>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_0.75fr]">

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            <h3 className="text-xl font-extrabold text-slate-900">
              Seller Application Form
            </h3>

            <p className="mt-2 text-sm leading-7 text-slate-600">
              Provide your business details and a valid
              verification document for admin approval.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-6"
            >

              <div>
                <label
                  htmlFor="business-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Business Name <span className="text-red-600">*</span>
                </label>

                <input
                  id="business-name"
                  type="text"
                  required
                  minLength={3}
                  maxLength={100}
                  value={businessName}
                  onChange={(event) =>
                    setBusinessName(event.target.value)
                  }
                  placeholder="Enter your business name"
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="business-description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Business Description <span className="text-red-600">*</span>
                </label>

                <textarea
                  id="business-description"
                  required
                  minLength={20}
                  maxLength={1000}
                  rows={5}
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Tell us about your business and the products you plan to sell..."
                  className={`${fieldClass} resize-y`}
                />

                <p className="mt-2 text-right text-xs text-slate-500">
                  {description.length}/1000
                </p>
              </div>

              <div>
                <label
                  htmlFor="verification-document"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  NID / Verification Document <span className="text-red-600">*</span>
                </label>

                <label
                  htmlFor="verification-document"
                  className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-[#b8dccc] bg-[#f7faf8] px-4 py-8 text-center transition hover:border-[#075e46] hover:bg-[#e8fff2]"
                >

                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                      aria-hidden="true"
                    >
                      <path d="M12 16V4" />
                      <path d="m7 9 5-5 5 5" />
                      <path d="M4 16v4h16v-4" />
                    </svg>

                  </span>

                  <span className="mt-4 max-w-full break-all text-sm font-bold text-[#075e46]">
                    {documentFile
                      ? documentFile.name
                      : "Choose Verification Document"}
                  </span>

                  <span className="mt-2 text-xs text-slate-600">
                    PDF, JPG or PNG · Maximum 2 MB
                  </span>

                  {documentFile && (
                    <span className="mt-2 text-xs font-semibold text-[#075e46]">
                      {(documentFile.size / 1024).toFixed(0)} KB selected
                    </span>
                  )}

                </label>

                <input
                  id="verification-document"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleDocument}
                  className="sr-only"
                />

                <p className="mt-3 text-xs leading-6 text-slate-500">
                  Your document is submitted for seller
                  verification. Do not upload unnecessary
                  sensitive information.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-xl bg-[#f7faf8] p-4">

                <input
                  type="checkbox"
                  required
                  checked={agreed}
                  onChange={(event) =>
                    setAgreed(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-[#075e46]"
                />

                <span className="text-sm leading-6 text-slate-700">
                  I confirm that my information is accurate
                  and agree to the{" "}

                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#075e46] hover:underline"
                  >
                    Marketplace Terms & Conditions
                  </Link>.
                </span>

              </label>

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
                disabled={submitting || !agreed}
                className={`${primaryButton} w-full`}
              >
                {submitting
                  ? "Submitting Application..."
                  : "Submit Seller Application"}
              </button>

            </form>

          </section>

          <aside className="space-y-5">

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h3 className="text-lg font-extrabold text-slate-900">
                Why Become a Seller?
              </h3>

              <div className="mt-6 space-y-6">

                {benefits.map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">

                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-sm font-extrabold text-[#075e46]">
                      {benefit.icon}
                    </span>

                    <div>
                      <h4 className="font-bold text-slate-900">
                        {benefit.title}
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {benefit.description}
                      </p>
                    </div>

                  </div>
                ))}

              </div>

            </section>

            <section className="rounded-2xl border border-[#cce8da] bg-[#e8fff2] p-6">

              <h3 className="font-extrabold text-[#075e46]">
                Approval Process
              </h3>

              <div className="mt-5 space-y-4">

                {[
                  "Submit your application",
                  "Admin reviews your information",
                  "Receive an approval decision",
                  "Access your seller dashboard"
                ].map((step, index) => (
                  <div key={step} className="flex items-center gap-3">

                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#075e46]">
                      {index + 1}
                    </span>

                    <p className="text-sm font-medium text-slate-700">
                      {step}
                    </p>

                  </div>
                ))}

              </div>

            </section>

          </aside>

        </div>
      )}

    </div>
  );
}
