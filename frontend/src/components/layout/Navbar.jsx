import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useSite } from "../../context/SiteContext";
import { useTheme } from "../../context/ThemeContext";

const primaryLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/skills", label: "Skills" },
  { to: "/experience", label: "Experience" },
  { to: "/projects", label: "Projects" },
  { to: "/blog", label: "Blog" },
  { to: "/resume", label: "Resume" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef(null);
  const { pathname } = useLocation();
  const { settings, resume, resumeDownloadUrl } = useSite();
  const { theme, toggleMode } = useTheme();
  const isLight = theme.mode === "light";

  const socials = settings.socials || {};
  const email = settings.profile?.email || socials.email || "n4narendrakr@gmail.com";
  const githubUrl = socials.github || "https://github.com/Developernagendra";
  const linkedinUrl =
    socials.linkedin || "https://www.linkedin.com/in/nagendra-sharma-072201208/";

  // Track scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change & smooth scroll top
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent background scrolling & handle Escape key while menu is open
  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (to) => {
    setMobileOpen(false);
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3 print:hidden"
      >
        <div
          className={`mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-2xl border px-3.5 transition-all duration-300 sm:px-5 ${
            scrolled
              ? isLight
                ? "border-slate-200/90 bg-white/88 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.22)] backdrop-blur-xl"
                : "border-white/[0.12] bg-[#08081e]/88 shadow-[0_16px_42px_-16px_rgba(0,0,0,0.75)] backdrop-blur-xl"
              : isLight
              ? "border-slate-200/60 bg-white/65 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.12)] backdrop-blur-md"
              : "border-white/[0.07] bg-[#06061a]/55 backdrop-blur-md"
          }`}
        >
          {/* Left: Monogram + Personal Branding */}
          <Link
            to="/"
            onClick={() => handleLinkClick("/")}
            aria-label="Nagendra Sharma — Home"
            className="flex min-w-0 shrink-0 items-center gap-2.5"
          >
            <span
              className="force-white flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold tracking-tight text-white shadow-[0_4px_16px_-4px_var(--primary-glow)]"
              style={{ background: "var(--theme-gradient)" }}
            >
              NS
            </span>
            <span
              className={`truncate font-display text-sm font-bold tracking-tight sm:text-[15px] ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Nagendra <span className="text-gradient-vivid">Sharma</span>
            </span>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {primaryLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => handleLinkClick(link.to)}
                className={({ isActive }) =>
                  `group relative rounded-xl px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors xl:px-3 ${
                    isActive
                      ? isLight
                        ? "text-indigo-700"
                        : "text-white"
                      : isLight
                      ? "text-slate-600 hover:text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="navbarActivePill"
                        className={`absolute inset-0 rounded-xl border ${
                          isLight
                            ? "border-indigo-200 bg-indigo-50/90"
                            : "border-purple-400/30 bg-white/[0.08]"
                        }`}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                    {!isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 left-2.5 right-2.5 h-[1.5px] origin-left scale-x-0 rounded-full transition-transform duration-200 group-hover:scale-x-100 xl:left-3 xl:right-3"
                        style={{ background: "var(--theme-gradient)" }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme Toggle + Let's Talk + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleMode}
              aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
              title={`Switch to ${isLight ? "dark" : "light"} mode`}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isLight
                  ? "border-slate-200 bg-slate-100/80 text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50"
                  : "border-white/[0.12] bg-white/[0.05] text-amber-300 hover:border-purple-400/50 hover:bg-white/[0.1]"
              }`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <Link
              to="/contact"
              onClick={() => handleLinkClick("/contact")}
              className="btn-primary hidden !px-4 !py-2 text-xs sm:inline-flex"
            >
              Let&apos;s Talk
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition lg:hidden ${
                isLight
                  ? "border-slate-200 bg-white text-slate-900 hover:border-indigo-300"
                  : "border-white/[0.14] bg-white/[0.05] text-white hover:border-purple-400/50"
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden print:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <motion.aside
              id="mobile-navigation-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className={`absolute inset-y-0 right-0 flex w-[84%] max-w-[340px] flex-col border-l shadow-2xl ${
                isLight
                  ? "border-slate-200 bg-white text-slate-900"
                  : "border-white/[0.1] bg-[#08081e] text-white"
              }`}
            >
              {/* Drawer Header */}
              <div
                className={`flex items-center justify-between border-b px-5 py-4 ${
                  isLight ? "border-slate-200" : "border-white/[0.08]"
                }`}
              >
                <Link
                  to="/"
                  onClick={() => handleLinkClick("/")}
                  className="flex items-center gap-2.5"
                >
                  <span
                    className="force-white flex h-9 w-9 items-center justify-center rounded-xl font-display text-xs font-bold text-white"
                    style={{ background: "var(--theme-gradient)" }}
                  >
                    NS
                  </span>
                  <span className="font-display text-sm font-bold">
                    Nagendra <span className="text-gradient-vivid">Sharma</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                    isLight
                      ? "border-slate-200 text-slate-600 hover:bg-slate-100"
                      : "border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav aria-label="Mobile links" className="flex-1 overflow-y-auto px-4 py-4">
                <ul className="space-y-1">
                  {primaryLinks.map((link) => (
                    <li key={link.to}>
                      <NavLink
                        to={link.to}
                        end={link.end}
                        onClick={() => handleLinkClick(link.to)}
                        className={({ isActive }) =>
                          `flex min-h-[44px] items-center justify-between rounded-xl px-4 text-sm font-medium transition ${
                            isActive
                              ? "force-white text-white shadow-[0_6px_18px_-8px_var(--primary-glow)]"
                              : isLight
                              ? "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`
                        }
                        style={({ isActive }) =>
                          isActive ? { background: "var(--theme-gradient)" } : undefined
                        }
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                      </NavLink>
                    </li>
                  ))}
                </ul>

                {/* Secondary quick links */}
                <div
                  className={`mt-4 grid grid-cols-2 gap-2 border-t pt-4 ${
                    isLight ? "border-slate-200" : "border-white/[0.08]"
                  }`}
                >
                  {[
                    { to: "/education", label: "Education" },
                    { to: "/services", label: "Services" },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => handleLinkClick(item.to)}
                      className={`rounded-xl border px-3 py-2.5 text-center text-xs font-medium transition ${
                        isLight
                          ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                          : "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-purple-400/40 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>

              {/* Drawer Footer Actions */}
              <div
                className={`space-y-3 border-t p-4 ${
                  isLight ? "border-slate-200 bg-slate-50/70" : "border-white/[0.08] bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={toggleMode}
                    className={`flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition ${
                      isLight
                        ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        : "border-white/[0.12] bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
                    }`}
                  >
                    {isLight ? <Moon className="h-3.5 w-3.5 text-indigo-600" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
                    {isLight ? "Dark Mode" : "Light Mode"}
                  </button>
                  {resume && resumeDownloadUrl && (
                    <a
                      href={resumeDownloadUrl}
                      download={resume.fileName}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition ${
                        isLight
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                          : "border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Resume PDF
                    </a>
                  )}
                </div>

                <Link
                  to="/contact"
                  onClick={() => handleLinkClick("/contact")}
                  className="btn-primary w-full !py-3 text-sm"
                >
                  Let&apos;s Talk
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {/* Real Social Links */}
                <div className="flex items-center justify-center gap-2 pt-1">
                  {[
                    { href: githubUrl, icon: Github, label: "GitHub", external: true },
                    { href: linkedinUrl, icon: Linkedin, label: "LinkedIn", external: true },
                    { href: `mailto:${email}`, icon: Mail, label: "Email", external: false },
                  ].map(({ href, icon: Icon, label, external }) => (
                    <a
                      key={label}
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      aria-label={label}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                        isLight
                          ? "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                          : "border-white/[0.1] bg-white/[0.04] text-slate-300 hover:border-purple-400/50 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
