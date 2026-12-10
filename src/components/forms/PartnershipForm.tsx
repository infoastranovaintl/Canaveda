"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

const partnershipTypes = ["R&D Partnership", "Technology Licensing", "Joint Venture", "Product Development", "Research Partnership", "Manufacturing / Supply", "Investment / Development", "Other"];

export function PartnershipForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    const next: Record<string, string> = {};
    if (!data.fullName?.trim()) next.fullName = "Full name is required.";
    if (!data.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) next.email = "A valid email is required.";
    if (!data.organization?.trim()) next.organization = "Organization is required.";
    if (!data.partnershipType) next.partnershipType = "Please select a partnership type.";
    if (!data.message?.trim() || data.message.trim().length < 20) next.message = "Please provide a message (at least 20 characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setStatus("submitting"); setMessage("");
    try {
      const r = await fetch("/api/inquiries", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({
        type: "partnership",
        full_name: data.fullName,
        email: data.email,
        organization: data.organization,
        phone: data.phone || "",
        country: data.country || "",
        inquiry_type: data.partnershipType,
        subject: data.subject || "",
        message: data.message,
      })});
      const d = await r.json().catch(()=> ({}));
      if (!r.ok) throw new Error(d.error || "Could not save inquiry");
      setStatus("success");
      setMessage("Your partnership inquiry was submitted and saved.");
      formEl.reset();
    } catch (err: any) {
      const subject = encodeURIComponent(`[Partnership Inquiry] ${data.subject || data.partnershipType} - ${data.organization}`);
      const body = encodeURIComponent(`Full Name: ${data.fullName}\nOrganization: ${data.organization}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\nCountry: ${data.country || "-"}\nPartnership Type: ${data.partnershipType}\n\nMessage:\n${data.message}`);
      window.location.href = `mailto:info@canaveda.com?subject=${subject}&body=${body}`;
      setStatus("error");
      setMessage(err?.message || "Could not save to CMS; opened your email client as fallback.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label" htmlFor="p-fullName">Full Name *</label>
          <input id="p-fullName" name="fullName" className="input-field" placeholder="Your full name" />
          {errors.fullName && <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>}
        </div>
        <div>
          <label className="input-label" htmlFor="p-organization">Organization *</label>
          <input id="p-organization" name="organization" className="input-field" placeholder="Company or institution" />
          {errors.organization && <p className="mt-1 text-xs text-red-700">{errors.organization}</p>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label" htmlFor="p-email">Email *</label>
          <input id="p-email" name="email" type="email" className="input-field" placeholder="you@company.com" />
          {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
        </div>
        <div>
          <label className="input-label" htmlFor="p-phone">Phone</label>
          <input id="p-phone" name="phone" className="input-field" placeholder="+1 000 000 0000" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label" htmlFor="p-country">Country</label>
          <input id="p-country" name="country" className="input-field" placeholder="Country" />
        </div>
        <div>
          <label className="input-label" htmlFor="p-type">Partnership Type *</label>
          <select id="p-type" name="partnershipType" className="input-field" defaultValue="">
            <option value="" disabled>Select a type</option>
            {partnershipTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.partnershipType && <p className="mt-1 text-xs text-red-700">{errors.partnershipType}</p>}
        </div>
      </div>
      <div>
        <label className="input-label" htmlFor="p-subject">Subject</label>
        <input id="p-subject" name="subject" className="input-field" placeholder="How would you like to collaborate?" />
      </div>
      <div>
        <label className="input-label" htmlFor="p-message">Message *</label>
        <textarea id="p-message" name="message" rows={6} className="input-field resize-y" placeholder="Tell us about your goals, application area or collaboration idea..." />
        {errors.message && <p className="mt-1 text-xs text-red-700">{errors.message}</p>}
      </div>
      <button type="submit" disabled={status === "submitting"} className="btn-primary disabled:opacity-70">
        {status === "submitting" ? "Preparing..." : "Submit Inquiry"} <Send size={16} />
      </button>
      {status === "success" && (
        <div className="flex gap-3 bg-botanical border border-natural/20 p-4 text-sm text-forest">
          <CheckCircle2 size={18} className="text-natural shrink-0 mt-0.5" />
          <p>{message || "Inquiry submitted."}</p>
        </div>
      )}
      {status === "error" && <p className="text-sm text-red-700">{message || "Something went wrong. Please email us directly at info@canaveda.com."}</p>}
      <p className="text-xs text-ink/50">By submitting, you agree to be contacted by Canaveda regarding this inquiry. Submissions are stored securely in the CMS.</p>
    </form>
  );
}
