import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUp, Github, Linkedin, Mail, Phone } from "lucide-react";
import { useSite } from "../../context/SiteContext";

const WhatsAppIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.23-1.63a11.9 11.9 0 0 0 5.83 1.49h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.19-1.24-6.19-3.51-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.84-9.92 9.84Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const quickLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/skills", label: "Skills" },
  { to: "/projects", label: "Projects" },
  { to: "/experience", label: "Experience" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

export const Footer = () => {
  const { settings } = useSite();
  const profile = settings.profile || {};
  const socials = settings.socials || {};

  const email = profile.email || socials.email || "n4narendrakr@gmail.com";
  const phone = profile.phone || "+91 7903075243";
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const whatsappText = encodeURIComponent(
    "Hi Nagendra, I saw your portfolio and would like to connect with you."
  );
  const whatsappUrl = `https://wa.me/917903075243?text=${whatsappText}`;
  const githubUrl = socials.github || "https://github.com/Developernagendra";
  const linkedinUrl =
    socials.linkedin || "https://www.linkedin.com/in/nagendra-sharma-072201208/";
  const availability = profile.availability;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/[0.08] bg-[#06061a] print:hidden">
      {/* Subtle Gradient Top Accent Line */}
      <div
        aria-hidden="true"
        className="h-px w-full"
        style={{ background: "linear-gradient(90deg, transparent, #7c3aed, #38bdf8, transparent)" }}
      />
      {/* Soft Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[640px] -translate-x-1/2 rounded-full opacity-20 blur-[110px]"
        style={{ background: "linear-gradient(90deg, #7c3aed, #38bdf8)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8"
      >
        {/* Top CTA Strip */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/[0.1] bg-[#0d0d26]/75 p-6 backdrop-blur-xl sm:p-8 lg:flex-row lg:items-center">
          <div>
            {availability && (
              <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {availability}
              </span>
            )}
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Let&apos;s Work <span className="text-gradient-vivid">Together</span>
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-400">
              Have a project idea, full-stack role, or collaboration in mind? Let&apos;s turn it into reality.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/contact" className="btn-primary !px-6 !py-2.5 text-sm">
              Start a Conversation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Nagendra on WhatsApp"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-600/90 px-5 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* 3-Column Footer Grid */}
        <div className="grid gap-10 md:grid-cols-12">
          {/* Column 1: Personal Branding */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-bold text-white shadow-lg"
                style={{ background: "var(--theme-gradient)" }}
              >
                NS
              </span>
              <div>
                <p className="font-display text-lg font-bold leading-tight text-white">
                  Nagendra Sharma
                </p>
                <p className="text-xs font-medium text-purple-300">
                  Full-Stack MERN Stack Developer
                </p>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Building modern, scalable and user-friendly digital experiences.
            </p>

            {/* Social Icon Row */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {[
                { href: githubUrl, icon: Github, label: "GitHub", external: true },
                { href: linkedinUrl, icon: Linkedin, label: "LinkedIn", external: true },
                { href: whatsappUrl, icon: WhatsAppIcon, label: "WhatsApp", external: true },
                { href: `mailto:${email}`, icon: Mail, label: "Email", external: false },
                { href: phoneHref, icon: Phone, label: "Phone", external: false },
              ].map(({ href, icon: Icon, label, external }) => (
                <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-purple-400/50 hover:bg-purple-500/15 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              Quick Links
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm sm:grid-cols-1">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group relative inline-block text-slate-400 transition hover:text-white"
                  >
                    {link.label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-gradient-to-r from-purple-400 to-cyan-400 transition-all duration-300 group-hover:w-full" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Connect With Me */}
          <div className="md:col-span-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              Connect With Me
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 text-slate-300 transition hover:text-purple-300"
                >
                  <Mail className="h-4 w-4 shrink-0 text-purple-400" />
                  <span className="truncate">{email}</span>
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="flex items-center gap-3 text-slate-300 transition hover:text-cyan-300"
                >
                  <Phone className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-300 transition hover:text-emerald-300"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>WhatsApp Chat</span>
                </a>
              </li>
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-300 transition hover:text-white"
                >
                  <Github className="h-4 w-4 shrink-0 text-slate-300" />
                  <span>github.com/Developernagendra</span>
                </a>
              </li>
              <li>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-300 transition hover:text-sky-300"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>LinkedIn Profile</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-slate-400 md:flex-row">
          <p>© {new Date().getFullYear()} Nagendra Sharma. All Rights Reserved.</p>
          <p className="text-slate-400">
            Designed &amp; Developed by{" "}
            <span className="font-medium text-white">Nagendra Sharma</span>
          </p>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="text-slate-500 transition hover:text-purple-300">
              Admin
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-slate-300 transition hover:-translate-y-0.5 hover:border-purple-400/50 hover:text-white"
            >
              Back to Top
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};
