import { PageHero } from "@/components/shared/PageHero";

export const metadata = { title: "Privacy Policy" };

const sections = [
  {
    title: "Information We Collect",
    body: "We collect the information you choose to share with us through the contact and partnership forms on this website — such as your name, organization, email address and message. We may also collect standard technical information (browser type, pages visited) to understand how the site is used.",
  },
  {
    title: "How We Use Information",
    body: "Information you submit is used to respond to inquiries, evaluate partnership or research opportunities and improve the website. We do not sell personal information.",
  },
  {
    title: "Sharing",
    body: "We only share information with team members and service providers who need it to respond to your inquiry, or where required by law. We do not disclose submitted information to third parties for their own marketing.",
  },
  {
    title: "Retention and Security",
    body: "Inquiries are retained only as long as needed for the purpose they were submitted. We apply reasonable technical and organizational measures to protect the information we hold.",
  },
  {
    title: "Your Choices",
    body: "You may request access to, correction of, or deletion of the information you have submitted to us by contacting us by email. We will respond within a reasonable period.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        title="Privacy Policy"
        description="How Canaveda handles the information you share through this website."
        image="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1800&q=80"
        compact
      />
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-sm tracking-[0.16em] uppercase text-natural">Last updated: December 2026</p>
            <div className="mt-10 space-y-10">
              {sections.map((section) => (
                <div key={section.title} className="border-t border-beige/60 pt-8">
                  <h2 className="font-heading text-2xl font-semibold text-forest">{section.title}</h2>
                  <p className="mt-4 text-ink/75 leading-8">{section.body}</p>
                </div>
              ))}
            </div>
          </div>
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-beige/50 bg-cream p-8">
              <h3 className="font-heading text-xl font-semibold text-forest">Questions?</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">
                For privacy questions or requests, contact us at{" "}
                <a href="mailto:info@canaveda.com" className="font-semibold text-forest underline underline-offset-4">
                  info@canaveda.com
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
