"use client";
import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

const inquiryTypes = ["Product Inquiry", "Partnership", "Research Collaboration", "Media / Press", "General Inquiry", "Other"];

export function ContactForm() {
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
    if (!data.inquiryType) next.inquiryType = "Please select an inquiry type.";
    if (!data.message?.trim() || data.message.trim().length < 15) next.message = "Please provide a message (at least 15 characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setStatus("submitting"); setMessage("");
    try {
      const r = await fetch("/api/inquiries", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({
        type: "contact",
        full_name: data.fullName,
        email: data.email,
        organization: data.organization || "",
        inquiry_type: data.inquiryType,
        subject: data.subject || "",
        message: data.message,
      })});
      const d = await r.json().catch(()=> ({}));
      if (!r.ok) throw new Error(d.error || "Could not save inquiry");
      setStatus("success");
      setMessage("Your inquiry was submitted and saved. We will get back to you soon.");
      formEl.reset();
    } catch (err: any) {
      // fallback mailto
      const subject = encodeURIComponent(`[${data.inquiryType}] ${data.subject || "Website Inquiry"} - ${data.fullName}`);
      const body = encodeURIComponent(`Full Name: ${data.fullName}\nEmail: ${data.email}\nOrganization: ${data.organization || "-"}\nInquiry Type: ${data.inquiryType}\n\nMessage:\n${data.message}`);
      window.location.href = `mailto:info@canaveda.com?subject=${subject}&body=${body}`;
      setStatus("error");
      setMessage(err?.message || "Could not save to CMS; opened your email client as fallback.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label" htmlFor="c-name">Full Name *</label>
          <input id="c-name" name="fullName" className="input-field" />
          {errors.fullName && <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>}
        </div>
        <div>
          <label className="input-label" htmlFor="c-email">Email *</label>
          <input id="c-email" name="email" type="email" className="input-field" />
          {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label" htmlFor="c-org">Organization</label>
          <input id="c-org" name="organization" className="input-field" />
        </div>
        <div>
          <label className="input-label" htmlFor="c-type">Inquiry Type *</label>
          <select id="c-type" name="inquiryType" className="input-field" defaultValue="">
            <option value="" disabled>Select an inquiry type</option>
            {inquiryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.inquiryType && <p className="mt-1 text-xs text-red-700">{errors.inquiryType}</p>}
        </div>
      </div>
      <div>
        <label className="input-label" htmlFor="c-subject">Subject</label>
        <input id="c-subject" name="subject" className="input-field" />
      </div>
      <div>
        <label className="input-label" htmlFor="c-message">Message *</label>
        <textarea id="c-message" name="message" rows={6} className="input-field resize-y" />
        {errors.message && <p className="mt-1 text-xs text-red-700">{errors.message}</p>}
      </div>
      <button type="submit" disabled={status === "submitting"} className="btn-primary disabled:opacity-70">
        {status === "submitting" ? "Preparing..." : "Send Message"} <Send size={16} />
      </button>
      {status === "success" && (
        <div className="flex gap-3 bg-botanical border border-natural/20 p-4 text-sm text-forest">
          <CheckCircle2 size={18} className="text-natural shrink-0 mt-0.5" />
          <p>{message || "Inquiry submitted."}</p>
        </div>
      )}
      {status === "error" && <p className="text-sm text-red-700">{message || "Something went wrong. Please email us directly at info@canaveda.com."}</p>}
    </form>
  );
}
