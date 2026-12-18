
import type { Metadata } from "next";
import ContactPage from "@/components/contact/contact-page";

export const metadata: Metadata = {
  title: "Contact Us | Bechedaw.com",
  description:
    "Contact Bechedaw.com for marketplace enquiries, buying assistance, selling support and feedback."
};

export default function ContactRoute() {
  return <ContactPage />;
}
