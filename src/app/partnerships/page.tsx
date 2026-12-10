import { PageHero } from "@/components/shared/PageHero";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { Reveal } from "@/components/shared/Reveal";
import { Handshake, FlaskConical, BadgeCheck, Building2, GraduationCap } from "lucide-react";

export const metadata = { title: "Partnerships" };

const models = [
  { icon: FlaskConical, title: "R&D Partnerships", text: "Collaborate on research programs to explore new natural-fiber materials and applications." },
  { icon: BadgeCheck, title: "Technology Licensing", text: "Access Canaveda-developed formulations, processes and material know-how." },
  { icon: Handshake, title: "Joint Ventures", text: "Build strategic ventures to bring natural-fiber solutions to specific markets." },
  { icon: Building2, title: "Product Development", text: "Co-develop products with Canaveda's material and textile platforms." },
  { icon: GraduationCap, title: "Research Partnerships", text: "Work with Canaveda alongside universities and research institutions." },
];

export default function PartnershipsPage() {
  return (
    <>
      <PageHero title="Partner With Canaveda" description="Let's build the next generation of natural materials. We collaborate across the value chain to turn natural-fiber innovation into scalable solutions." image="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1800&q=80" />
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <div className="max-w-3xl">
            <h2 className="section-title">Built for Meaningful Partnership.</h2>
            <p className="mt-6 text-ink/75 leading-8">Canaveda partners with organizations that want to bring natural-fiber innovation into real products and industries. Whether you are a brand, manufacturer, researcher or investor, we can shape a collaboration model that fits.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((m, i) => (
              <Reveal key={m.title} delay={i * 60} className="h-full"><div className="h-full rounded-3xl border border-beige/50 bg-cream p-7">
                <m.icon className="text-natural" size={28} strokeWidth={1.4} />
                <h3 className="mt-5 font-heading text-xl font-semibold text-forest">{m.title}</h3>
                <p className="mt-3 text-sm text-ink/70 leading-7">{m.text}</p>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream" id="inquiry">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="section-title">Let&apos;s Build Together.</h2>
            <p className="mt-6 text-ink/75 leading-8">Tell us about your organization and how you&apos;d like to collaborate. Our team will review your inquiry and follow up to explore the right next step.</p>
            <div className="mt-10 space-y-6 text-sm text-ink/75">
              <div className="border-t border-beige/60 pt-5">
                <p className="font-semibold text-forest">Who we work with</p>
                <p className="mt-2 leading-7">Brands &amp; manufacturers, textile mills, researchers &amp; universities, farmers &amp; communities, investors &amp; development partners, government &amp; NGOs, and industrial partners.</p>
              </div>
              <div className="border-t border-beige/60 pt-5">
                <p className="font-semibold text-forest">Response</p>
                <p className="mt-2 leading-7">We review every inquiry and respond to relevant partnership opportunities.</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-beige/50 bg-offwhite p-7 md:p-10 lg:col-span-7">
            <h3 className="font-heading text-2xl font-semibold text-forest">Partnership Inquiry</h3>
            <p className="mt-2 text-sm text-ink/60 mb-8">Fields marked with * are required.</p>
            <PartnershipForm />
          </div>
        </div>
      </section>
    </>
  );
}
