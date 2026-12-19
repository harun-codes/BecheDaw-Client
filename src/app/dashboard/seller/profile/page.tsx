"use client";

import {
  useEffect,
  useState,
  type FormEvent
} from "react";

import { apiRequest } from "@/lib/api-client";

type SellerProfile = {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  role: string;
  sellerStatus: string;
  createdAt?: string;
  updatedAt?: string;
};

type ProfileResponse = {
  success: boolean;
  message?: string;
  profile?: SellerProfile;
};

type ProfileForm = {
  name: string;
  businessName: string;
  businessDescription: string;
  phone: string;
  address: string;
  profileImage: string;
};

type ToastMessage = {
  type: "success" | "error";
  message: string;
};

const emptyForm: ProfileForm = {
  name: "",
  businessName: "",
  businessDescription: "",
  phone: "",
  address: "",
  profileImage: ""
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

function getFormData(profile: SellerProfile): ProfileForm {
  return {
    name: profile.name || "",
    businessName: profile.businessName || "",
    businessDescription:
      profile.businessDescription || "",
    phone: profile.phone || "",
    address: profile.address || "",
    profileImage: profile.profileImage || ""
  };
}

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function isValidImageUrl(value: string) {
  if (!value) return true;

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

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "S"
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-56 rounded-xl bg-slate-200" />

      <div className="h-48 rounded-2xl bg-slate-200" />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-96 rounded-2xl bg-slate-200" />

        <div className="space-y-6 xl:col-span-2">
          <div className="h-72 rounded-2xl bg-slate-200" />

          <div className="h-80 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

function InformationItem({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1.5 break-words text-sm font-semibold leading-6 text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function SellerProfilePage() {
  const [profile, setProfile] =
    useState<SellerProfile | null>(null);

  const [form, setForm] =
    useState<ProfileForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");

  const [requestKey, setRequestKey] = useState(0);

  const [failedImage, setFailedImage] = useState("");

  const [toast, setToast] =
    useState<ToastMessage | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response =
          await apiRequest<ProfileResponse>(
            "/seller/profile"
          );

        if (!response.success || !response.profile) {
          throw new Error(
            response.message ||
              "Unable to load seller profile."
          );
        }

        if (active) {
          setProfile(response.profile);
          setForm(getFormData(response.profile));
          setError("");
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load seller profile.";

          setError(message);

          setToast({
            type: "error",
            message
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [requestKey]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  function updateField(
    field: keyof ProfileForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));

    setError("");
  }

  function startEditing() {
    if (!profile) return;

    setForm(getFormData(profile));
    setEditing(true);
    setError("");
    setToast(null);
  }

  function cancelEditing() {
    if (!profile || saving) return;

    setForm(getFormData(profile));
    setEditing(false);
    setFailedImage("");
    setError("");
  }

  function refreshProfile() {
    if (saving || editing) return;

    setLoading(true);
    setError("");
    setRequestKey((previous) => previous + 1);
  }

  function validateForm() {
    const name = form.name.trim();

    const businessName = form.businessName.trim();

    const description =
      form.businessDescription.trim();

    const phone = form.phone.trim();

    const address = form.address.trim();

    const image = form.profileImage.trim();

    if (name.length < 2 || name.length > 100) {
      return "Name must contain 2 to 100 characters.";
    }

    if (
      businessName.length < 2 ||
      businessName.length > 150
    ) {
      return "Business name must contain 2 to 150 characters.";
    }

    if (description.length > 1500) {
      return "Business description cannot exceed 1500 characters.";
    }

    if (
      phone &&
      (
        !/^\+?[0-9\s()-]{7,20}$/.test(phone) ||
        phone.replace(/\D/g, "").length < 7 ||
        phone.replace(/\D/g, "").length > 15
      )
    ) {
      return "Please enter a valid phone number.";
    }

    if (address.length > 500) {
      return "Address cannot exceed 500 characters.";
    }

    if (
      image.length > 2048 ||
      !isValidImageUrl(image)
    ) {
      return "Please enter a valid profile image URL.";
    }

    return "";
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!editing || saving) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      setToast({
        type: "error",
        message: validationError
      });

      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload: ProfileForm = {
        name: form.name.trim(),
        businessName: form.businessName.trim(),
        businessDescription:
          form.businessDescription.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        profileImage: form.profileImage.trim()
      };

      const response =
        await apiRequest<ProfileResponse>(
          "/seller/profile",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
          }
        );

      if (!response.success || !response.profile) {
        throw new Error(
          response.message ||
            "Unable to update profile."
        );
      }

      setProfile(response.profile);
      setForm(getFormData(response.profile));
      setEditing(false);

      setToast({
        type: "success",
        message:
          response.message ||
          "Profile updated successfully."
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update profile.";

      setError(message);

      setToast({
        type: "error",
        message
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-3xl font-bold text-rose-600">
          !
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Unable to load profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {error || "Please try again."}
        </p>

        <button
          type="button"
          onClick={refreshProfile}
          className={`${primaryButton} mt-6`}
        >
          Try Again
        </button>
      </div>
    );
  }

  const imageUrl = form.profileImage.trim();

  const showImage =
    imageUrl &&
    isValidImageUrl(imageUrl) &&
    failedImage !== imageUrl;

  const profileFields = [
    profile.name,
    profile.email,
    profile.businessName,
    profile.businessDescription,
    profile.phone,
    profile.address,
    profile.profileImage
  ];

  const completedFields = profileFields.filter(
    (field) => field?.trim()
  ).length;

  const completion = Math.round(
    (completedFields / profileFields.length) * 100
  );

  const hasChanges = (
    Object.keys(form) as Array<keyof ProfileForm>
  ).some(
    (key) => form[key] !== profile[key]
  );

  return (
    <div className="min-w-0 space-y-6">
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed top-5 right-5 z-[100] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-2xl border px-5 py-4 shadow-xl sm:max-w-sm ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span className="text-lg font-bold">
            {toast.type === "success" ? "✓" : "!"}
          </span>

          <p className="flex-1 text-sm font-semibold">
            {toast.message}
          </p>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-xl"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
            Seller Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage your personal details and business
            information.
          </p>
        </div>

        {!editing && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={refreshProfile}
              className={secondaryButton}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
                <path d="M3 21v-5h5" />
              </svg>

              Refresh
            </button>

            <button
              type="button"
              onClick={startEditing}
              className={primaryButton}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>

              Edit Profile
            </button>
          </div>
        )}
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064936] via-[#075e46] to-[#0d8060] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-10 -bottom-32 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white text-3xl font-bold text-[#075e46] shadow-lg">
              {showImage ? (
                <img
                  src={imageUrl}
                  alt={form.name || "Seller profile"}
                  onError={() => setFailedImage(imageUrl)}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(form.name)
              )}
            </div>

            <div className="absolute right-0 bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-emerald-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-white"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
                {form.name || "Seller"}
              </h2>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-emerald-50">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Approved Seller
              </span>
            </div>

            <p className="mt-2 break-words text-base font-medium text-emerald-100">
              {form.businessName || "Business name not added"}
            </p>

            <p className="mt-2 break-all text-sm text-emerald-100/80">
              {profile.email}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-emerald-100">
              <span>
                Member since {formatDate(profile.createdAt)}
              </span>

              {profile.phone && (
                <span>{profile.phone}</span>
              )}
            </div>
          </div>

          <div className="w-full rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:w-48">
            <p className="text-xs font-medium text-emerald-100">
              Profile Completion
            </p>

            <p className="mt-2 text-3xl font-bold">
              {completion}%
            </p>

            <div
              role="progressbar"
              aria-label="Profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion}
              className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-emerald-300 transition-all duration-500"
                style={{
                  width: `${completion}%`
                }}
              />
            </div>

            <p className="mt-2 text-xs text-emerald-100">
              {completedFields} of {profileFields.length} fields
              completed
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid min-w-0 gap-6 xl:grid-cols-3"
      >
        <aside className="min-w-0 space-y-6">
          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Profile Photo
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your marketplace identity.
            </p>

            <div className="mt-6 flex justify-center">
              <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-emerald-50 bg-[#e8fff2] text-4xl font-bold text-[#075e46] shadow-sm">
                {showImage ? (
                  <img
                    src={imageUrl}
                    alt="Profile preview"
                    onError={() => setFailedImage(imageUrl)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(form.name)
                )}
              </div>
            </div>

            {editing ? (
              <div className="mt-6">
                <label
                  htmlFor="profileImage"
                  className={labelClass}
                >
                  Profile Image URL
                </label>

                <input
                  id="profileImage"
                  type="url"
                  value={form.profileImage}
                  disabled={saving}
                  maxLength={2048}
                  onChange={(event) => {
                    updateField(
                      "profileImage",
                      event.target.value
                    );

                    setFailedImage("");
                  }}
                  placeholder="https://example.com/image.jpg"
                  className={inputClass}
                />

                {imageUrl && failedImage === imageUrl && (
                  <p className="mt-2 text-xs font-medium text-rose-600">
                    Image preview could not be loaded.
                    Please check the URL.
                  </p>
                )}

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Use a publicly accessible image URL.
                  Square images work best.
                </p>

                {form.profileImage && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      updateField("profileImage", "");
                      setFailedImage("");
                    }}
                    className="mt-4 text-sm font-semibold text-rose-600 hover:underline"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-5 text-center text-sm text-slate-500">
                Select Edit Profile to change your photo.
              </p>
            )}
          </section>

          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Account Information
            </h2>

            <div className="mt-6 space-y-5">
              <InformationItem
                label="Account Type"
                value="Seller"
              />

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Account Status
                </p>

                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Approved
                </span>
              </div>

              <InformationItem
                label="Email Address"
                value={profile.email}
              />

              <InformationItem
                label="Member Since"
                value={formatDate(profile.createdAt)}
              />

              <InformationItem
                label="Last Updated"
                value={formatDate(profile.updatedAt)}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-[#f1faf6] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z" />
                  <path d="m8 12 3 3 5-6" />
                </svg>
              </div>

              <h3 className="font-bold text-[#075e46]">
                Seller Account
              </h3>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Keep your contact and business information
              up to date so buyers can identify your
              business easily.
            </p>
          </section>
        </aside>

        <div className="min-w-0 space-y-6 xl:col-span-2">
          <section className={cardClass}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <circle cx="12" cy="7" r="4" />

                  <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
                </svg>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Personal Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your personal and contact details.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className={labelClass}
                >
                  Full Name
                  <span className="ml-1 text-rose-500">
                    *
                  </span>
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  required
                  maxLength={100}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className={labelClass}
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={profile.email}
                  disabled
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-400">
                  Your registered email cannot be changed here.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="phone"
                  className={labelClass}
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  maxLength={21}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  placeholder="+880 1XXXXXXXXX"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className={labelClass}
                >
                  Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  rows={4}
                  autoComplete="street-address"
                  value={form.address}
                  maxLength={500}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="Enter your complete address"
                  className={`${inputClass} resize-y leading-6`}
                />

                {editing && (
                  <p className="mt-2 text-right text-xs text-slate-500">
                    {form.address.length}/500
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className={cardClass}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <path d="M3 10V6l2-3h14l2 3v4" />

                  <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />

                  <path d="M5 13v8h14v-8M9 21v-6h6v6" />
                </svg>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Business Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your marketplace business profile.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="businessName"
                  className={labelClass}
                >
                  Business Name
                  <span className="ml-1 text-rose-500">
                    *
                  </span>
                </label>

                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  autoComplete="organization"
                  value={form.businessName}
                  required
                  maxLength={150}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField(
                      "businessName",
                      event.target.value
                    )
                  }
                  placeholder="Enter your business name"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="businessDescription"
                  className={labelClass}
                >
                  Business Description
                </label>

                <textarea
                  id="businessDescription"
                  name="businessDescription"
                  rows={7}
                  value={form.businessDescription}
                  maxLength={1500}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField(
                      "businessDescription",
                      event.target.value
                    )
                  }
                  placeholder="Describe your business, products and services..."
                  className={`${inputClass} resize-y leading-7`}
                />

                {editing && (
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Help buyers understand your business.
                    </span>

                    <span>
                      {form.businessDescription.length}/1500
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {editing && (
            <section className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !hasChanges}
                className={primaryButton}
              >
                {saving ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4 animate-spin"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="opacity-25"
                      />

                      <path
                        fill="currentColor"
                        className="opacity-75"
                        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
                      />
                    </svg>

                    Saving Changes...
                  </>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>

                    Save Changes
                  </>
                )}
              </button>
            </section>
          )}
        </div>
      </form>
    </div>
  );
}