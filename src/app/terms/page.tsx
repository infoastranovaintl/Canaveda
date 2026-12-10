import { PageHero } from "@/components/shared/PageHero";

export const metadata = { title: "Terms & Conditions" };

const sections = [
  {
    title: "Use of This Website",
    body: "This website provides information about Canaveda's natural-fiber research, technology platforms and product concepts. You may browse and use the site for lawful, informational purposes. You may not attempt to disrupt the site or access restricted areas without authorization.",
  },
  {
    title: "Content and Intellectual Property",
    body: "Text, imagery, brand elements and descriptions on this website belong to Canaveda or are used with permission. Technology and product descriptions are presented as research and development platforms; specific performance claims, certifications and patent details are shared only in appropriate partner and project contexts.",
  },
  {
    title: "Inquiries",
    body: "Submitting a contact or partnership form does not create a binding agreement, partnership or confidential relationship. Any collaboration is governed by a separate written agreement.",
  },
  {
    title: "Third-Party Links",
    body: "The site may link to third-party websites. We are not responsible for their content, policies or availability.",
  },
  {
    title: "Changes",
    body: "We may update these terms as the website and our activities evolve. The version published here is the current version.",
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        title="Terms & Conditions"
        description="The terms that apply to your use of the Canaveda website."
        image="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1800&q=80"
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
              <h3 className="font-heading text-xl font-semibold text-forest">Contact</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">
                For questions about these terms, reach us at{" "}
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
