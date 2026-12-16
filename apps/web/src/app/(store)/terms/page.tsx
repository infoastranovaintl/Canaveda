import type { Metadata } from "next";

import { LegalPage, type LegalSection } from "@/components/store/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply to using the CANAVEDA store, placing an order and receiving delivery.",
  alternates: { canonical: "/terms" },
};

const sections: LegalSection[] = [
  {
    id: "using-the-store",
    title: "Using the store",
    paragraphs: [
      "These Terms of Service apply to the CANAVEDA website, accounts and orders. By using the store, creating an account or placing an order, you agree to these terms. If you do not agree, please do not use the store.",
      "You must be able to enter a binding contract in your country. If you are under the age of majority, use the store only with the involvement of a parent or guardian.",
    ],
  },
  {
    id: "products-and-availability",
    title: "Products and availability",
    paragraphs: [
      "CANAVEDA works with natural fibres. Colour, texture, grain and finish can vary between pieces and between screens. We describe products as accurately as we can, but small variation is part of the material and is not a fault.",
      "Stock is limited and can change before an order is accepted. We may correct product information, withdraw an item or limit quantities. We do not make medical or certification claims unless they are stated on the product page.",
    ],
  },
  {
    id: "prices-and-payment",
    title: "Prices and payment",
    paragraphs: [
      "Prices, currency, shipping and any tax are shown in the store and at checkout. We may change prices, but a change will not affect an order we have already accepted.",
      "Cash on delivery is the current payment method. The order is recorded with payment pending, and staff confirm payment after delivery. We do not collect full card details. If an online payment provider is added, its terms may also apply.",
      "If a price or total is obviously incorrect, we may cancel the order and refund any amount already paid.",
    ],
  },
  {
    id: "orders-and-acceptance",
    title: "Orders and acceptance",
    paragraphs: [
      "An order is an offer to buy. We accept it when we confirm dispatch or otherwise tell you that it has been accepted. An automatic acknowledgement does not by itself mean acceptance.",
      "We may refuse or cancel an order if an item is unavailable, the delivery address is not serviceable, a price or product error occurred, we suspect fraud or misuse, or the law requires it. If we cancel after payment, we will refund the amount paid for the cancelled order.",
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    paragraphs: [
      "Delivery times are estimates, not guarantees. We aim to hand orders to the delivery partner within the time shown at checkout. Delays can occur because of weather, customs, local holidays or events outside our control.",
      "Please give a complete and accurate address and phone number. Risk passes to you when the order is delivered to that address. If delivery fails because the address or recipient details are incorrect, a further delivery charge may apply.",
    ],
  },
  {
    id: "returns-and-refunds",
    title: "Returns and refunds",
    paragraphs: [
      "If you are not happy with an item, contact us within 14 days of delivery. Returned items must be unused, unwashed, in their original condition and packaging, with any tags attached.",
      "For a damaged, faulty or incorrect item, contact us promptly with your order number and photos. We will arrange a repair, replacement or refund where appropriate. Please do not send an item back before contacting us.",
    ],
    bullets: [
      "Made-to-order, personalised, hygiene and final-sale items may not be returnable unless faulty.",
      "Return shipping is your responsibility unless the item was faulty, damaged or incorrect.",
      "Refunds are made after we receive and inspect the return. We refund to the original payment method, or by an agreed method for cash-on-delivery orders.",
      "Original shipping charges are not refunded unless the return is due to our error.",
      "These terms do not limit rights you have under mandatory consumer law.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    paragraphs: [
      "Provide accurate, current details and keep your password confidential. You are responsible for activity under your account. Tell us promptly if you believe your account has been used without permission.",
      "We may suspend or close an account that is used for fraud, abuse, unlawful activity or a serious breach of these terms.",
    ],
  },
  {
    id: "reviews-and-submissions",
    title: "Reviews and submissions",
    paragraphs: [
      "Reviews should reflect your own experience and be honest and relevant. Do not post content that is unlawful, defamatory, misleading, hateful, infringing or that contains another person's private information.",
      "By submitting a review or other content, you give us permission to host, display, edit for length or clarity, and remove it. We are not obliged to publish a review, and we may remove content that does not meet these terms.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    paragraphs: [
      "The store's name, logo, text, graphics, product photography, illustrations and designs are owned by CANAVEDA or used with permission. You may browse the store and share links for personal, non-commercial use. Do not copy, reproduce or use the content commercially without written permission.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    paragraphs: [
      "Do not interfere with the store, attempt to gain unauthorised access, introduce malware, scrape or automate access without permission, impersonate another person, or use the store in a way that breaks the law or the rights of others.",
    ],
  },
  {
    id: "third-party-services",
    title: "Third-party services",
    paragraphs: [
      "The store may link to third-party sites or use third-party services. We are not responsible for their content, terms or privacy practices. Their own terms apply when you use them.",
    ],
  },
  {
    id: "disclaimers-and-liability",
    title: "Disclaimers and liability",
    paragraphs: [
      "We provide the store and products with reasonable care. To the extent permitted by law, the store is provided without additional warranties, and we are not liable for indirect or consequential loss, loss of profit, or loss caused by events outside our reasonable control.",
      "Nothing in these terms excludes liability that cannot be excluded by law, including liability for fraud or for death or personal injury caused by negligence. Where liability can be limited, our total liability for an order will not exceed the amount you paid for that order.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of Nepal. Disputes will be handled by the courts of Nepal, unless mandatory consumer law in your country gives you the right to bring a claim elsewhere.",
    ],
  },
  {
    id: "changes-to-these-terms",
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. The revised terms will be posted here with a new last-updated date. The terms in force when you place an order apply to that order.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="2026-12-15"
      updatedLabel="15 December 2026"
      intro="These terms explain how the CANAVEDA store works, how orders are accepted and delivered, and what you can expect from us. Please read them before you place an order."
      sections={sections}
      contact={{
        title: "Order questions",
        paragraphs: [
          "Questions about an order, a return or these terms can be sent using the support contact shown in your order confirmation or account. Include your order number when you write so we can help faster.",
        ],
      }}
    />
  );
}
