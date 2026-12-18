
"use client";

import { Link } from "lucide-react";
import { useState, type FormEvent } from "react";

const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";

type FormStatus = {
  type: "success" | "error";
  message: string;
} | null;

const contactTopics = [
  "General Enquiry",
  "Buying Support",
  "Selling Support",
  "Technical Support",
  "Account Assistance",
  "Other"
];

const faqs = [
  {
    question: "What is Bechedaw.com?",
    answer:
      "Bechedaw.com is a community marketplace where people can discover, buy and sell pre-owned products."
  },
  {
    question: "How can I find products?",
    answer:
      "Visit the Browse Listings page to explore products. You can use categories, search and available filters to find suitable items."
  },
  {
    question: "How can I start selling?",
    answer:
      "Create an account and follow the seller registration process. Once your seller application is approved, you can access the seller features."
  },
  {
    question: "How can I contact a seller?",
    answer:
      "Visit the product details page and review the available seller information before proceeding with a purchase."
  }
];

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function MailIcon() {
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
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function MessageIcon() {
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
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    </svg>
  );
}

function SupportCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#075e46]/30 hover:shadow-md">

      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
        {icon}
      </span>

      <div>
        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-sm leading-6 text-slate-600">
          {description}
        </p>
      </div>

    </div>
  );
}

export default function ContactPage() {
  const [status, setStatus] = useState<FormStatus>(null);

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setStatus(null);

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const topic = String(formData.get("topic") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!CONTACT_EMAIL) {
      setStatus({
        type: "error",
        message:
          "Contact email is not configured yet. Please configure NEXT_PUBLIC_CONTACT_EMAIL in your client environment file."
      });
      return;
    }

    const subject = `Bechedaw Enquiry - ${topic}`;

    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic: ${topic}`,
      "",
      "Message:",
      message
    ].join("\n");

    const mailtoUrl =
      `mailto:${CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    setStatus({
      type: "success",
      message:
        "Your email application should open with your message. Please review it and press Send to contact Bechedaw."
    });

    window.location.href = mailtoUrl;
  };

  return (
    <main className="min-h-screen bg-[#f7faf8]">

      <section className="border-b border-[#dcebe2] bg-gradient-to-br from-[#e8fff2] via-white to-[#f7faf8]">

        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-24">

          <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-[#075e46] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#075e46]" />
            Contact Bechedaw
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            We&apos;d love to{" "}
            <span className="text-[#075e46]">
              hear from you.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Have a question, need assistance or want
            to share feedback? Get in touch with us.
            We are here to help make your marketplace
            experience better.
          </p>

        </div>
      </section>

      <section className="py-14 sm:py-20">

        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:px-8">

          <div className="space-y-7">

            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
                Get in Touch
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                How can we help?
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                Whether you are a buyer, seller or
                visitor, choose the relevant topic
                and send us your message.
              </p>
            </div>

            <div className="space-y-4">

              <SupportCard
                icon={<MailIcon />}
                title="Email Enquiries"
                description={
                  CONTACT_EMAIL ||
                  "Our support email will be available here soon."
                }
              />

              <SupportCard
                icon={<MessageIcon />}
                title="Buying Assistance"
                description="Questions about products, listings or your buying experience."
              />

              <SupportCard
                icon={<ArrowIcon />}
                title="Selling Assistance"
                description="Need help with seller registration or managing your listings?"
              />

            </div>

            <div className="rounded-2xl border border-[#cce8da] bg-[#e8fff2] p-6">

              <h3 className="font-extrabold text-[#075e46]">
                We value your feedback.
              </h3>

              <p className="mt-2 text-sm leading-7 text-slate-600">
                Your suggestions and feedback help
                us improve the Bechedaw marketplace
                experience.
              </p>

            </div>

          </div>

          <div
            id="contact-form"
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10"
          >

            <div className="mb-8">

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#075e46]">
                Send a Message
              </span>

              <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Let&apos;s start a conversation.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Fill in the details below and tell
                us how we can assist you.
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#075e46] focus:ring-4 focus:ring-[#075e46]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    placeholder="Enter your email address"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#075e46] focus:ring-4 focus:ring-[#075e46]/10"
                  />
                </div>

              </div>

              <div>

                <label
                  htmlFor="contact-topic"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Subject <span className="text-red-500">*</span>
                </label>

                <select
                  id="contact-topic"
                  name="topic"
                  required
                  defaultValue=""
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-[#075e46] focus:ring-4 focus:ring-[#075e46]/10"
                >
                  <option value="" disabled>
                    Select an enquiry topic
                  </option>

                  {contactTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}

                </select>

              </div>

              <div>

                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Your Message <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={6}
                  placeholder="Write your message here..."
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#075e46] focus:ring-4 focus:ring-[#075e46]/10"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Please provide at least 10 characters.
                </p>

              </div>

              {status && (
                <div
                  role={status.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                  className={`rounded-xl border p-4 text-sm leading-6 ${
                    status.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-[#cce8da] bg-[#e8fff2] text-[#075e46]"
                  }`}
                >
                  {status.message}
                </div>
              )}

              <button
                type="submit"
                className="flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#075e46]/10 transition hover:-translate-y-0.5 hover:bg-[#064b39]"
              >
                Send Message
                <ArrowIcon />
              </button>

              <p className="text-center text-xs leading-6 text-slate-500">
                Your email application will open to
                complete the message submission.
              </p>

            </form>

          </div>

        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">

        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

          <div className="mb-10 text-center">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
              Helpful Information
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Frequently Asked Questions
            </h2>

            <p className="mt-4 text-slate-600">
              Some quick answers to help you get started.
            </p>

          </div>

          <div className="space-y-3">

            {faqs.map((faq, index) => (
              <details
                key={faq.question}
                open={index === 0}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition open:border-[#075e46]/30 open:bg-[#f7faf8]"
              >

                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900 sm:text-base">

                  {faq.question}

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] text-lg text-[#075e46] transition-transform group-open:rotate-45">
                    +
                  </span>

                </summary>

                <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>

              </details>
            ))}

          </div>

        </div>
      </section>

      <section className="bg-[#f7faf8] px-4 py-14 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-5xl rounded-3xl bg-[#075e46] px-6 py-12 text-center sm:px-10">

          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            Explore the Bechedaw Marketplace
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-white/80">
            Discover products, connect with sellers
            and find something useful for your everyday life.
          </p>

          <Link
            href="/listings"
            className="mt-8 inline-flex h-12 items-center justify-center gap-3 rounded-xl bg-white px-6 text-sm font-bold text-[#075e46] transition hover:bg-[#e8fff2]"
          >
            Browse Listings
            <ArrowIcon />
          </Link>

        </div>

      </section>

    </main>
  );
}
    