
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions | Bechedaw.com",
  description:
    "Read the marketplace terms, account responsibilities, listing policies and community guidelines for Bechedaw.com."
};

const termsSections = [
  {
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By accessing or using Bechedaw.com, you agree to follow these marketplace terms and applicable laws.",
      "If you do not agree with these terms, you should not use the marketplace services."
    ]
  },
  {
    title: "2. User Accounts",
    paragraphs: [
      "Users must provide accurate registration information and maintain the security of their accounts.",
      "Users are responsible for activities performed through their accounts. Account credentials must not be shared with unauthorized individuals.",
      "Bechedaw may restrict accounts that violate marketplace rules or create risks for other community members."
    ]
  },
  {
    title: "3. Buyer and Seller Responsibilities",
    paragraphs: [
      "Buyers should carefully review product descriptions, images, condition and seller information before making purchasing decisions.",
      "Sellers must provide accurate product information and use genuine images that represent the listed products.",
      "Seller registration and listing privileges are subject to the platform's approval and moderation procedures."
    ]
  },
  {
    title: "4. Listing and Product Policies",
    paragraphs: [
      "All submitted listings must contain appropriate titles, descriptions, images, prices, categories and locations.",
      "Listings may be reviewed by administrators before becoming publicly available.",
      "Bechedaw reserves the right to reject or remove misleading, inappropriate, fraudulent or prohibited listings."
    ]
  },
  {
    title: "5. Orders and Transactions",
    paragraphs: [
      "Buyers and sellers should review transaction details and communicate clearly before completing a purchase.",
      "Order status and payment status are managed separately within the marketplace.",
      "Where online payment services are available, payment confirmation will depend on successful server-side verification. Payment options and applicable procedures will be displayed when the relevant service is enabled."
    ]
  },
  {
    title: "6. Reviews and Community Conduct",
    paragraphs: [
      "Reviews should reflect genuine experiences and must not contain abusive, misleading or fraudulent information.",
      "Order-based reviews are intended for completed and delivered transactions and may be subject to moderation.",
      "Users must communicate respectfully and must not misuse marketplace features."
    ]
  },
  {
    title: "7. Privacy and Information",
    id: "privacy",
    paragraphs: [
      "Users should provide only accurate information necessary for their marketplace accounts and transactions.",
      "Personal information should be handled responsibly and accessed only for legitimate platform purposes.",
      "This section provides a general privacy overview. Detailed privacy practices should be published in a separate privacy policy before production launch."
    ]
  },
  {
    title: "8. Platform Availability",
    paragraphs: [
      "Bechedaw aims to provide a reliable marketplace experience but cannot guarantee uninterrupted service at all times.",
      "Features, policies and platform functionality may change as the marketplace develops."
    ]
  },
  {
    title: "9. Contact and Support",
    paragraphs: [
      "For questions about these terms or marketplace services, users can contact the Bechedaw support team through the Contact Us page."
    ]
  }
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7faf8]">

      <section className="border-b border-[#dcebe2] bg-gradient-to-br from-[#e8fff2] via-white to-[#f7faf8]">

        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">

          <span className="rounded-full border border-[#cce8da] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
            Marketplace Guidelines
          </span>

          <h1 className="mt-7 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Terms &{" "}
            <span className="text-[#075e46]">
              Conditions
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Please review the following guidelines
            to understand how Bechedaw.com works and
            what we expect from our marketplace community.
          </p>

        </div>

      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8">

        <div className="mx-auto max-w-4xl">

          <div className="mb-8 rounded-2xl border border-[#cce8da] bg-[#e8fff2] p-5">

            <h2 className="font-extrabold text-[#075e46]">
              Welcome to Bechedaw.com
            </h2>

            <p className="mt-2 text-sm leading-7 text-slate-600">
              These terms describe the basic expectations
              for using our community marketplace. They
              should be reviewed and finalized before
              the public production launch.
            </p>

          </div>

          <div className="space-y-5">

            {termsSections.map((section) => (
              <article
                key={section.title}
                id={section.id}
                className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >

                <h2 className="text-xl font-extrabold text-slate-900">
                  {section.title}
                </h2>

                <div className="mt-4 space-y-4">

                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-8 text-slate-600"
                    >
                      {paragraph}
                    </p>
                  ))}

                </div>

              </article>
            ))}

          </div>

          <div className="mt-10 rounded-2xl bg-[#075e46] p-7 text-center sm:p-9">

            <h2 className="text-2xl font-extrabold text-white">
              Have Questions?
            </h2>

            <p className="mt-3 text-sm leading-7 text-white/80">
              Our team is available to help with
              marketplace-related questions.
            </p>

            <Link
              href="/contact"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-[#075e46] transition hover:bg-[#e8fff2]"
            >
              Contact Us
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
}
