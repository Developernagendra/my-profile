import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Loader2,
  CheckCircle2,
  Github,
  Linkedin,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../lib/api";
import { useSite } from "../context/SiteContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

const WhatsAppIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.23-1.63a11.9 11.9 0 0 0 5.83 1.49h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.19-1.24-6.19-3.51-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.84-9.92 9.84Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  website: z.string().optional(),
});

export default function Contact() {
  const { settings } = useSite();
  const [submitInfo, setSubmitInfo] = useState(null);

  useDocumentMeta({
    title: "Let's Connect | Contact",
    description:
      "Contact Nagendra Kumar Sharma via email (n4narendrakr@gmail.com), phone (+91 7903075243), WhatsApp, or the contact form.",
  });

  const email = settings.profile?.email || settings.socials?.email || "n4narendrakr@gmail.com";
  const phone = settings.profile?.phone || "+91 7903075243";
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const whatsappText = encodeURIComponent(
    "Hi Nagendra, I saw your portfolio and would like to connect with you."
  );
  const whatsappUrl = `https://wa.me/917903075243?text=${whatsappText}`;
  const githubUrl = settings.socials?.github || "https://github.com/Developernagendra";
  const linkedinUrl =
    settings.socials?.linkedin || "https://www.linkedin.com/in/nagendra-sharma-072201208/";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
  });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/contact", values);
      const emailSent = Boolean(data.data?.emailSent);
      setSubmitInfo({
        emailSent,
        message: emailSent
          ? "Your message has been delivered to my inbox and saved securely."
          : "Your message has been saved securely in my admin inbox. (Tip: configure SMTP in backend .env to also receive email alerts.)",
      });
      toast.success(emailSent ? "Message sent & emailed!" : "Message saved to inbox!");
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Let's Connect"
          title="Let's Build Something"
          highlight="Amazing Together"
          subtitle="Reach out directly via GitHub, LinkedIn, Email, Phone, WhatsApp, or the contact form below."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Direct Contact Cards */}
          <ScrollReveal className="space-y-4 lg:col-span-5">
            <div className="surface-card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-white">Contact Details</h2>
              <p className="mt-2 text-sm text-slate-400">
                Open to full-stack developer roles, freelance projects, and collaborations.
              </p>

              <div className="mt-6 space-y-3.5">
                {/* Email Card */}
                <a
                  href={`mailto:${email}`}
                  className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 transition hover:border-purple-400/45 hover:bg-purple-500/10"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-500/30 bg-purple-500/15 text-purple-300 transition group-hover:scale-105">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Email
                    </p>
                    <p className="truncate text-sm font-medium text-white group-hover:text-purple-200">
                      {email}
                    </p>
                  </div>
                </a>

                {/* Phone Card */}
                <a
                  href={phoneHref}
                  className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 transition hover:border-cyan-400/45 hover:bg-cyan-500/10"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 transition group-hover:scale-105">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Phone
                    </p>
                    <p className="text-sm font-medium text-white group-hover:text-cyan-200">
                      {phone}
                    </p>
                  </div>
                </a>

                {/* Location */}
                <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-300">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Location
                    </p>
                    <p className="text-sm font-medium text-white">
                      {settings.profile?.location || "India"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chat on WhatsApp CTA */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Nagendra on WhatsApp"
                className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-emerald-400/40 bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_26px_-8px_rgba(16,185,129,0.55)] transition hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              {/* Social Links: GitHub & LinkedIn */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-5">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Nagendra's GitHub profile"
                  className="btn-secondary !py-2.5 !px-4 text-xs"
                >
                  <Github className="h-4 w-4" /> GitHub
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Nagendra's LinkedIn profile"
                  className="btn-secondary !py-2.5 !px-4 text-xs"
                >
                  <Linkedin className="h-4 w-4 text-sky-400" /> LinkedIn
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Contact Form */}
          <ScrollReveal delay={0.08} className="lg:col-span-7">
            <div className="surface-card p-6 sm:p-8">
              {submitInfo ? (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">Message Received!</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                    {submitInfo.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitInfo(null)}
                    className="btn-secondary mt-6"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  {/* Honeypot field */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register("website")}
                    className="hidden"
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="label-text">Name</label>
                      <input
                        id="name"
                        type="text"
                        placeholder="Your name"
                        {...register("name")}
                        className="input-field"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="label-text">Email</label>
                      <input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        {...register("email")}
                        className="input-field"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="label-text">Subject</label>
                    <input
                      id="subject"
                      type="text"
                      placeholder="What is this regarding?"
                      {...register("subject")}
                      className="input-field"
                    />
                    {errors.subject && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.subject.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="message" className="label-text">Message</label>
                    <textarea
                      id="message"
                      rows={5}
                      placeholder="Tell me about your project, role, or question..."
                      {...register("message")}
                      className="input-field resize-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.message.message}</p>
                    )}
                  </div>

                  <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PageTransition>
  );
}
