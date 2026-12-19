
"use client";

import {
  useEffect,
  useState,
  type FormEvent
} from "react";

import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/auth-provider";

import {
  LoadingState,
  ErrorState,
  formatDate,
  primaryButton,
  secondaryButton,
  fieldClass
} from "@/components/buyer/buyer-ui";

type Profile = {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
};

type ProfileForm = {
  name: string;
  profileImage: string;
  phone: string;
  address: string;
};

type ProfileResponse = {
  success: boolean;
  profile: Profile;
  message?: string;
};

const initialForm: ProfileForm = {
  name: "",
  profileImage: "",
  phone: "",
  address: ""
};

function toProfileForm(profile: Profile): ProfileForm {
  return {
    name: profile.name || "",
    profileImage: profile.profileImage || "",
    phone: profile.phone || "",
    address: profile.address || ""
  };
}

function validImageUrl(value: string) {
  if (!value.trim()) return false;

  try {
    const url = new URL(value.trim());

    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function ProfileAvatar({
  name,
  image
}: {
  name: string;
  image: string;
}) {
  const [failed, setFailed] = useState(false);

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "B";

  return (
    <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#e8fff2] shadow-xl ring-4 ring-[#075e46]/10 sm:h-32 sm:w-32">

      {validImageUrl(image) && !failed ? (
        <img
          src={image.trim()}
          alt={name || "Profile image"}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-4xl font-extrabold text-[#075e46]">
          {initials}
        </span>
      )}

    </div>
  );
}

function UserIcon() {
  return (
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
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function ShieldIcon() {
  return (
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
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function BuyerProfilePage() {
  const { refetch } = useAuth();

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [form, setForm] =
    useState<ProfileForm>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const result = await apiRequest<ProfileResponse>(
          "/buyer/profile",
          {
            method: "GET",
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (!result.success || !result.profile) {
          throw new Error(
            result.message || "Unable to load profile"
          );
        }

        setProfile(result.profile);
        setForm(toProfileForm(result.profile));
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve profile"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setFormError("");
    setFeedback("");
    setRequestKey((value) => value + 1);
  }

  function updateField(
    field: keyof ProfileForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));

    setFormError("");
    setFeedback("");
  }

  function resetForm() {
    if (!profile) return;

    setForm(toProfileForm(profile));
    setFormError("");
    setFeedback("");
  }

  const hasChanges = profile
    ? Object.keys(form).some(
        (key) =>
          form[key as keyof ProfileForm] !==
          toProfileForm(profile)[key as keyof ProfileForm]
      )
    : false;

  const completedFields = [
    Boolean(form.name.trim()),
    validImageUrl(form.profileImage),
    Boolean(form.phone.trim()),
    Boolean(form.address.trim())
  ].filter(Boolean).length;

  const completion = completedFields * 25;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving || !hasChanges) return;

    setFormError("");
    setFeedback("");

    const payload = {
      name: form.name.trim(),
      profileImage: form.profileImage.trim(),
      phone: form.phone.trim(),
      address: form.address.trim()
    };

    if (payload.name.length < 2) {
      setFormError(
        "Full name must contain at least 2 characters."
      );
      return;
    }

    if (
      payload.profileImage &&
      !validImageUrl(payload.profileImage)
    ) {
      setFormError("Please enter a valid image URL.");
      return;
    }

    if (
      payload.phone &&
      (
        !/^\+?[0-9\s()-]{7,20}$/.test(payload.phone) ||
        payload.phone.replace(/\D/g, "").length < 7 ||
        payload.phone.replace(/\D/g, "").length > 15
      )
    ) {
      setFormError("Please enter a valid phone number.");
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest<ProfileResponse>(
        "/buyer/profile",
        {
          method: "PATCH",
          body: JSON.stringify(payload)
        }
      );

      if (!result.success || !result.profile) {
        throw new Error(
          result.message || "Unable to update profile"
        );
      }

      setProfile(result.profile);
      setForm(toProfileForm(result.profile));

      setFeedback("Your profile has been updated successfully.");

      try {
        const sessionResult = await authClient.getSession({
          query: {
            disableCookieCache: true
          }
        });

        if (sessionResult.error) {
          throw new Error("Unable to refresh session");
        }

        await refetch();
      } catch {
        setFeedback(
          "Profile saved successfully. Refresh the page to update your account header."
        );
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error || !profile) {
    return (
      <ErrorState
        message={error || "Profile not found"}
        retry={refresh}
      />
    );
  }

  return (
    <div className="space-y-6">

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-6 text-white shadow-lg sm:p-9">

        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/15" />

        <div className="relative">

          <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-emerald-100">
            Account Settings
          </span>

          <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
            My Profile
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/90 sm:text-base">
            Manage your personal information and keep
            your marketplace account up to date.
          </p>

        </div>

      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[0.8fr_1.2fr]">

        <aside className="space-y-6">

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

            <div className="h-24 bg-gradient-to-r from-[#103f32] to-[#43836a]" />

            <div className="-mt-14 px-5 pb-7 text-center sm:px-6">

              <ProfileAvatar
                key={form.profileImage}
                name={form.name}
                image={form.profileImage}
              />

              <h3 className="mt-5 break-words text-xl font-extrabold text-slate-900">
                {form.name || "Buyer"}
              </h3>

              <p className="mt-2 break-all text-sm text-slate-500">
                {profile.email}
              </p>

              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#e8fff2] px-4 py-2 text-xs font-bold text-[#075e46]">

                <span className="h-2 w-2 rounded-full bg-[#075e46]" />

                Buyer Account

              </span>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-left">

                <div className="flex items-center justify-between gap-3">

                  <span className="text-xs text-slate-500">
                    Member Since
                  </span>

                  <span className="text-right text-sm font-semibold text-slate-900">
                    {formatDate(profile.createdAt)}
                  </span>

                </div>

                <div className="flex items-center justify-between gap-3">

                  <span className="text-xs text-slate-500">
                    Last Updated
                  </span>

                  <span className="text-right text-sm font-semibold text-slate-900">
                    {formatDate(profile.updatedAt)}
                  </span>

                </div>

              </div>

            </div>

          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <h3 className="font-extrabold text-slate-900">
                Profile Completion
              </h3>

              <span className="text-lg font-extrabold text-[#075e46]">
                {completion}%
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Profile completion"
              aria-valuenow={completion}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                style={{ width: `${completion}%` }}
                className="h-full rounded-full bg-[#075e46] transition-all duration-500"
              />
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-500">
              Complete your profile for a better marketplace experience.
            </p>

            <div className="mt-5 space-y-3">

              {[
                {
                  label: "Full Name",
                  complete: Boolean(form.name.trim())
                },
                {
                  label: "Profile Image",
                  complete: validImageUrl(form.profileImage)
                },
                {
                  label: "Phone Number",
                  complete: Boolean(form.phone.trim())
                },
                {
                  label: "Address",
                  complete: Boolean(form.address.trim())
                }
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 text-sm text-slate-600"
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    item.complete
                      ? "bg-[#e8fff2] text-[#075e46]"
                      : "bg-slate-100 text-slate-400"
                  }`}>
                    {item.complete ? "✓" : "○"}
                  </span>

                  {item.label}
                </div>
              ))}

            </div>

          </section>

        </aside>

        <div className="space-y-6">

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            <div className="flex items-center gap-4">

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                <UserIcon />
              </span>

              <div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs leading-6 text-slate-500 sm:text-sm">
                  Update your personal account details.
                </p>

              </div>

            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-6"
            >

              <div>

                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className={fieldClass}
                />

              </div>

              <div>

                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  value={profile.email}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600 outline-none"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Your registered email cannot be changed here.
                </p>

              </div>

              <div>

                <label
                  htmlFor="profile-phone"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Phone Number
                </label>

                <input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                  value={form.phone}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  placeholder="+880 1XXXXXXXXX"
                  className={fieldClass}
                />

              </div>

              <div>

                <label
                  htmlFor="profile-image"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Profile Image URL
                </label>

                <input
                  id="profile-image"
                  type="url"
                  maxLength={2048}
                  value={form.profileImage}
                  onChange={(event) =>
                    updateField(
                      "profileImage",
                      event.target.value
                    )
                  }
                  placeholder="https://example.com/profile.jpg"
                  className={fieldClass}
                />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">

                  <p className="text-xs leading-6 text-slate-500">
                    Enter a direct image URL to preview your photo.
                  </p>

                  {form.profileImage && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField("profileImage", "")
                      }
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove Image
                    </button>
                  )}

                </div>

              </div>

              <div>

                <label
                  htmlFor="profile-address"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Address
                </label>

                <textarea
                  id="profile-address"
                  rows={4}
                  maxLength={500}
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="Enter your street address, city and district..."
                  className={`${fieldClass} resize-y`}
                />

                <p className="mt-2 text-right text-xs text-slate-500">
                  {form.address.length}/500
                </p>

              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
                >
                  {feedback}
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  disabled={saving || !hasChanges}
                  onClick={resetForm}
                  className={secondaryButton}
                >
                  Reset Changes
                </button>

                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className={primaryButton}
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>

              </div>

            </form>

          </section>

          <section className="rounded-2xl border border-[#cce8da] bg-[#e8fff2] p-6">

            <div className="flex items-start gap-4">

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#075e46]">
                <ShieldIcon />
              </span>

              <div>

                <h3 className="font-extrabold text-[#075e46]">
                  Account Privacy
                </h3>

                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Your profile information is accessible through
                  your authenticated account. Your email address
                  and account role cannot be modified using this form.
                </p>

              </div>

            </div>

          </section>

        </div>

      </div>

    </div>
  );
}
