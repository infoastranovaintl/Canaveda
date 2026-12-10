import { PageHero } from "@/components/shared/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/shared/Reveal";
import { Mail, MapPin, Clock } from "lucide-react";
import { site } from "@/data/site";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageHero title="Get in Touch." description="We'd love to hear from you. Whether you're exploring materials, partnership opportunities or research collaboration, the Canaveda team is here to connect." image="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80" compact />
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="section-title">Let&apos;s Start a Conversation.</h2>
            <p className="mt-6 text-ink/75 leading-8">Reach out for product inquiries, partnership discussions, research collaboration or general questions.</p>
            <div className="mt-10 space-y-6">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><Mail size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">Email</p>
                  <p className="mt-1 text-ink/70 text-sm">{site.email}</p>
                  <p className="mt-1 text-xs text-ink/45">We respond to inquiries from brands, partners and researchers.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><MapPin size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">Location</p>
                  <p className="mt-1 text-ink/70 text-sm">{site.address}</p>
                  <p className="mt-1 text-xs text-ink/45">Shared with partners during engagement.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><Clock size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">Business Inquiries</p>
                  <p className="mt-1 text-ink/70 text-sm">We welcome inquiries from brands, manufacturers, researchers and partners worldwide.</p>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-7">
          <div className="h-full rounded-3xl border border-beige/50 bg-cream p-7 md:p-10">
            <h3 className="font-heading text-2xl font-semibold text-forest">Send a Message</h3>
            <p className="mt-2 text-sm text-ink/60 mb-8">Fields marked with * are required.</p>
            <ContactForm />
          </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
