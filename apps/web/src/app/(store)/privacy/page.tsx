import type { Metadata } from "next";

import { LegalPage, type LegalSection } from "@/components/store/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How CANAVEDA collects, uses, shares and protects personal information when you use the store.",
  alternates: { canonical: "/privacy" },
};

const sections: LegalSection[] = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    paragraphs: [
      "We collect information you give us, information created when you use the store, and limited technical information from your browser or device.",
    ],
    bullets: [
      "Account details: your name, email address, profile image if you add one, and authentication records. Passwords are handled by our authentication provider and stored as hashes, not plain text.",
      "Order and delivery details: shipping and billing addresses, phone number, order contents, order notes, payment method and status, and return or refund records.",
      "Communications: messages you send to support, notes you add to an order, and reviews or other content you submit.",
      "Technical information: IP address, browser and device type, pages requested, and timestamps in server logs. If analytics is enabled, we receive aggregated usage information.",
      "Local storage: your colour-theme choice and similar interface preferences.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    paragraphs: [
      "We use personal information to run the store and to meet our legal and operational responsibilities.",
    ],
    bullets: [
      "Create and secure your account, sign you in, and keep your addresses and order history available.",
      "Price, accept, fulfil and deliver orders; arrange returns, refunds and customer support.",
      "Send order confirmations, delivery updates and replies to your questions.",
      "Detect and prevent fraud, abuse, security incidents and misuse of the store.",
      "Understand how the store is used so we can improve pages, products and checkout.",
      "Comply with tax, accounting, consumer-protection and other applicable laws, and enforce our Terms of Service.",
    ],
  },
  {
    id: "cookies-and-storage",
    title: "Cookies and local storage",
    paragraphs: [
      "We use a small number of essential cookies and browser storage. We do not use advertising cookies.",
    ],
    bullets: [
      "Session cookies keep you signed in and protect checkout.",
      "Local storage remembers your light or dark theme preference.",
      "If a privacy-friendly analytics service is configured, it may collect aggregated page views without advertising profiles.",
      "You can clear or block cookies in your browser. Blocking essential cookies may prevent sign-in, cart or checkout from working.",
    ],
  },
  {
    id: "when-we-share-information",
    title: "When we share information",
    paragraphs: [
      "We do not sell personal information. We share it only where needed to run the store, with safeguards appropriate to the service.",
    ],
    bullets: [
      "Service providers that host the store, database, authentication, media, analytics, and email or delivery operations.",
      "Delivery and payment partners, where needed to fulfil an order. Online card payments are not currently connected; cash on delivery is recorded by the store.",
      "Professional advisers, courts or authorities where required by law, or to protect rights, safety and security.",
      "A buyer or successor if the business is reorganised, merged or sold, subject to this policy.",
    ],
  },
  {
    id: "how-long-we-keep-information",
    title: "How long we keep information",
    paragraphs: [
      "We keep information for as long as needed for the purpose it was collected, including account operation, order fulfilment, returns and legal records.",
    ],
    bullets: [
      "Account information is kept while your account is open.",
      "Order, payment and tax records may be kept for the period required by applicable law.",
      "Server logs are kept for a limited operational period.",
      "Reviews remain while published unless you ask us to remove them or we remove them under our Terms.",
      "When information is no longer needed, we delete it or anonymise it.",
    ],
  },
  {
    id: "how-we-protect-information",
    title: "How we protect information",
    paragraphs: [
      "We use access controls, secure connections and limited staff access to protect personal information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
      "If a breach affects your rights, we will notify you and the relevant authority where the law requires it.",
    ],
  },
  {
    id: "your-choices-and-rights",
    title: "Your choices and rights",
    paragraphs: [
      "Depending on where you live, you may have the right to access, correct, delete, restrict or object to the use of your personal information, or to withdraw consent.",
    ],
    bullets: [
      "You can update your name, email, addresses and account details in your account.",
      "You can request a copy of your information, ask for corrections, or ask us to delete your account and associated data.",
      "You can ask us to stop non-essential communications; we may still send essential order and security messages.",
      "We may need to verify your identity before acting on a request. We may keep records where the law requires it.",
      "To make a request, use the support contact shown in your order confirmation or account. If you are not satisfied, you may contact your local data-protection authority.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paragraphs: [
      "The store is not directed to children. You should not create an account or place an order unless you are old enough to enter a binding contract in your country and, where required, have a parent or guardian's consent.",
      "If we learn that we have collected a child's information without the required consent, we will delete it.",
    ],
  },
  {
    id: "processing-outside-nepal",
    title: "Processing outside Nepal",
    paragraphs: [
      "CANAVEDA has a Nepal association. Some service providers may process information in other countries. Where required, we use appropriate safeguards for those transfers.",
    ],
  },
  {
    id: "changes-to-this-policy",
    title: "Changes to this policy",
    paragraphs: [
      "We may update this policy as the store or the law changes. The revised policy will be posted here with a new last-updated date. If a change materially affects your rights, we will provide a clearer notice where appropriate.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="2026-12-15"
      updatedLabel="15 December 2026"
      intro="CANAVEDA is a natural-fibre store with a Nepal association. This policy explains what information we collect when you visit the store, create an account, place an order or leave a review, and the choices you have."
      sections={sections}
      contact={{
        title: "Privacy questions",
        paragraphs: [
          "Questions about this policy or a privacy request can be sent using the support contact shown in your order confirmation or account. Please include “Privacy” in the subject so the request reaches the right person.",
        ],
      }}
    />
  );
}
