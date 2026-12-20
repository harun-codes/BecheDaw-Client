"use client";

import {
  useEffect,
  useState,
  type FormEvent
} from "react";

import {
  Check,
  CircleAlert,
  LoaderCircle,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Store,
  UserRound
} from "lucide-react";

import { apiRequest } from "@/lib/api-client";
import { showToast } from "@/lib/toast";

type ProfileRole = "admin" | "seller";

type Profile = {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  businessName?: string;
  businessDescription?: string;
  role: string;
  sellerStatus?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ProfileResponse = {
  success: boolean;
  message?: string;
  profile?: Profile;
};

type ProfileForm = {
  name: string;
  phone: string;
  address: string;
  profileImage: string;
  businessName: string;
  businessDescription: string;
};

type ProfileSettingsProps = {
  role: ProfileRole;
};

const emptyForm: ProfileForm = {
  name: "",
  phone: "",
  address: "",
  profileImage: "",
  businessName: "",
  businessDescription: ""
};

const primaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

function getFormData(profile: Profile): ProfileForm {
  return {
    name: profile.name || "",
    phone: profile.phone || "",
    address: profile.address || "",
    profileImage: profile.profileImage || "",
    businessName: profile.businessName || "",
    businessDescription:
      profile.businessDescription || ""
  };
}

function formatDate(value?: string) {
  if (!value) {
    return "Not available";
  }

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

function getInitials(
  name: string,
  role: ProfileRole
) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() ||
    (role === "admin" ? "A" : "S")
  );
}

function isValidImageUrl(value: string) {
  if (!value) {
    return true;
  }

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

function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading profile"
      className="animate-pulse space-y-6"
    >
      <div className="h-20 rounded-2xl bg-slate-200" />

      <div className="h-48 rounded-3xl bg-slate-200" />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6">
          <div className="h-80 rounded-2xl bg-slate-200" />

          <div className="h-64 rounded-2xl bg-slate-200" />
        </div>

        <div className="space-y-6 xl:col-span-2">
          <div className="h-96 rounded-2xl bg-slate-200" />

          <div className="h-56 rounded-2xl bg-slate-200" />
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

      <p className="mt-1 text-sm font-semibold break-words text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function ProfileSettings({
  role
}: ProfileSettingsProps) {
  const isSeller = role === "seller";

  const endpoint = isSeller
    ? "/seller/profile"
    : "/admin/profile";

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [form, setForm] =
    useState<ProfileForm>(emptyForm);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");

  const [failedImage, setFailedImage] =
    useState("");

  const [requestKey, setRequestKey] =
    useState(0);

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response =
          await apiRequest<ProfileResponse>(
            endpoint,
            {
              signal: controller.signal,
              cache: "no-store"
            }
          );

        if (!response.success || !response.profile) {
          throw new Error(
            response.message ||
              `Unable to load ${role} profile.`
          );
        }

        if (!active) {
          return;
        }

        setProfile(response.profile);
        setForm(getFormData(response.profile));
        setError("");

        if (requestKey > 0) {
          showToast.success(
            "Profile refreshed successfully."
          );
        }
      } catch (error) {
        if (!active || controller.signal.aborted) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : `Unable to load ${role} profile.`;

        setError(message);

        showToast.error(message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
      controller.abort();
    };
  }, [endpoint, requestKey, role]);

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
    if (!profile || saving) {
      return;
    }

    setForm(getFormData(profile));
    setEditing(true);
    setError("");
    setFailedImage("");
  }

  function cancelEditing() {
    if (!profile || saving) {
      return;
    }

    setForm(getFormData(profile));
    setEditing(false);
    setFailedImage("");
    setError("");
  }

  function refreshProfile() {
    if (saving || editing || loading) {
      return;
    }

    setLoading(true);
    setError("");
    setFailedImage("");

    setRequestKey((previous) => previous + 1);
  }

  function validateForm() {
    const name = form.name.trim();

    const phone = form.phone.trim();

    const address = form.address.trim();

    const image = form.profileImage.trim();

    const businessName = form.businessName.trim();

    const businessDescription =
      form.businessDescription.trim();

    if (name.length < 2 || name.length > 100) {
      return "Name must contain 2 to 100 characters.";
    }

    if (
      isSeller &&
      (
        businessName.length < 2 ||
        businessName.length > 150
      )
    ) {
      return "Business name must contain 2 to 150 characters.";
    }

    if (
      isSeller &&
      businessDescription.length > 1500
    ) {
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

    if (!editing || saving || !profile) {
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      showToast.error(validationError);

      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        profileImage: form.profileImage.trim(),

        ...(isSeller
          ? {
              businessName:
                form.businessName.trim(),

              businessDescription:
                form.businessDescription.trim()
            }
          : {})
      };

      const response =
        await apiRequest<ProfileResponse>(
          endpoint,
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

      setFailedImage("");

      showToast.success(
        response.message ||
          (
            isSeller
              ? "Seller profile updated successfully."
              : "Admin profile updated successfully."
          )
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update profile.";

      setError(message);

      showToast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <CircleAlert className="h-8 w-8" />
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Unable to load profile
        </h1>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {error || "Please try again."}
        </p>

        <button
          type="button"
          onClick={refreshProfile}
          className={`${primaryButton} mt-6`}
        >
          <RefreshCw className="h-4 w-4" />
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

  const initials = getInitials(form.name, role);

  const originalForm = getFormData(profile);

  const hasChanges = (
    Object.keys(form) as Array<keyof ProfileForm>
  ).some(
    (key) => form[key] !== originalForm[key]
  );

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

  const accountType = isSeller
    ? "Seller"
    : "Administrator";

  const sellerStatus =
    profile.sellerStatus || "approved";

  const sellerStatusLabel =
    sellerStatus.charAt(0).toUpperCase() +
    sellerStatus.slice(1);

  const isApproved =
    !isSeller || sellerStatus === "approved";

  const actionButtons = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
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
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Saving Changes...
          </>
        ) : (
          <>
            <Check className="h-4 w-4" />
            Save Changes
          </>
        )}
      </button>
    </div>
  );

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#075e46] uppercase">
            {isSeller
              ? "Seller Dashboard"
              : "Admin Dashboard"}
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isSeller
              ? "My Profile"
              : "Profile Settings"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isSeller
              ? "Manage your personal details and business information."
              : "Manage your personal information and administrator profile."}
          </p>
        </div>

        {!editing && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={refreshProfile}
              disabled={loading || saving}
              className={secondaryButton}
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              type="button"
              onClick={startEditing}
              className={primaryButton}
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          </div>
        )}
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#043c2d] via-[#075e46] to-[#0d8060] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-10 -bottom-32 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white text-3xl font-bold text-[#075e46] shadow-lg">
              {showImage ? (
                <img
                  src={imageUrl}
                  alt={form.name || accountType}
                  onError={() =>
                    setFailedImage(imageUrl)
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            {isApproved && (
              <div className="absolute right-0 bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-emerald-400">
                <Check
                  className="h-4 w-4 text-white"
                  strokeWidth={3}
                />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight break-words sm:text-3xl">
                {form.name || accountType}
              </h2>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-emerald-50">
                {isSeller ? (
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}

                {isSeller
                  ? `${sellerStatusLabel} Seller`
                  : "Administrator"}
              </span>
            </div>

            {isSeller && (
              <p className="mt-2 text-base font-semibold break-words text-emerald-100">
                {form.businessName ||
                  "Business name not added"}
              </p>
            )}

            <p className="mt-2 text-sm break-all text-emerald-50">
              {profile.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-emerald-100">
              <span>
                Member since{" "}
                {formatDate(profile.createdAt)}
              </span>

              {isSeller && profile.phone && (
                <span>{profile.phone}</span>
              )}
            </div>
          </div>

          {isSeller ? (
            <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:w-52">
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

              <p className="mt-3 text-xs text-emerald-100">
                {completedFields} of{" "}
                {profileFields.length} fields completed
              </p>
            </div>
          ) : (
            <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:w-52">
              <p className="text-xs font-medium text-emerald-100">
                Account Status
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />

                <span className="text-xl font-bold">
                  Active
                </span>
              </div>

              <p className="mt-2 text-xs text-emerald-100">
                Administrative Access
              </p>
            </div>
          )}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
        >
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />

          <p className="min-w-0 break-words">
            {error}
          </p>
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
              {isSeller
                ? "Your marketplace identity."
                : "Manage your administrator photo."}
            </p>

            <div className="my-6 flex justify-center">
              <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-emerald-50 bg-[#e8fff2] text-4xl font-bold text-[#075e46] shadow-sm">
                {showImage ? (
                  <img
                    src={imageUrl}
                    alt="Profile preview"
                    onError={() =>
                      setFailedImage(imageUrl)
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
            </div>

            {editing ? (
              <div className="space-y-3">
                <label
                  htmlFor="profileImage"
                  className={labelClass}
                >
                  Profile Image URL
                </label>

                <input
                  id="profileImage"
                  name="profileImage"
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

                {imageUrl &&
                  failedImage === imageUrl && (
                    <p className="text-xs leading-5 text-rose-600">
                      Image preview could not be loaded.
                      Please check the URL.
                    </p>
                  )}

                <p className="text-xs leading-5 text-slate-500">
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
                    className="cursor-pointer text-sm font-semibold text-rose-600 transition hover:text-rose-700 disabled:opacity-50"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            ) : (
              <p className="text-center text-xs leading-5 text-slate-500">
                Select Edit Profile to change your photo.
              </p>
            )}
          </section>

          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Account Information
            </h2>

            <div className="mt-5 space-y-5">
              <InformationItem
                label="Account Type"
                value={accountType}
              />

              {isSeller && (
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Account Status
                  </p>

                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isApproved
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isApproved
                          ? "bg-emerald-500"
                          : "bg-amber-500"
                      }`}
                    />

                    {sellerStatusLabel}
                  </span>
                </div>
              )}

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

          {isSeller && (
            <section className="rounded-2xl border border-emerald-100 bg-[#f1faf6] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                  <ShieldCheck className="h-5 w-5" />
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
          )}
        </aside>

        <div className="min-w-0 space-y-6 xl:col-span-2">
          <section className={cardClass}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                <UserRound className="h-5 w-5" />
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
                    updateField(
                      "name",
                      event.target.value
                    )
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

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Your registered email cannot be changed
                  here.
                </p>
              </div>

              <div
                className={
                  isSeller ? "sm:col-span-2" : ""
                }
              >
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
                    updateField(
                      "phone",
                      event.target.value
                    )
                  }
                  placeholder="+880 1XXXXXXXXX"
                  className={inputClass}
                />
              </div>

              {!isSeller && (
                <div>
                  <label
                    htmlFor="role"
                    className={labelClass}
                  >
                    Account Role
                  </label>

                  <input
                    id="role"
                    type="text"
                    value="Administrator"
                    disabled
                    className={inputClass}
                  />
                </div>
              )}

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
                  rows={isSeller ? 4 : 5}
                  autoComplete="street-address"
                  value={form.address}
                  maxLength={500}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    updateField(
                      "address",
                      event.target.value
                    )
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

            {!isSeller && editing && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                {actionButtons}
              </div>
            )}
          </section>

          {isSeller && (
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                  <Store className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Business Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your marketplace business
                    profile.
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
                        Help buyers understand your
                        business.
                      </span>

                      <span>
                        {form.businessDescription.length}
                        /1500
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {isSeller && editing && (
            <section className={cardClass}>
              {actionButtons}
            </section>
          )}

          {!isSeller && (
            <section className="rounded-2xl border border-emerald-100 bg-[#f1faf6] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-bold text-[#075e46]">
                    Administrative Access
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    Your account has administrator
                    permissions.
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                Your account role and registered email
                are protected. Profile updates only change
                your personal information and profile
                photo.
              </p>
            </section>
          )}
        </div>
      </form>
    </div>
  );
}