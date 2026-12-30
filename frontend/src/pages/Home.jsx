import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  Braces,
  Briefcase,
  Calendar,
  Clock,
  Coffee,
  Database,
  Download,
  ExternalLink,
  Eye,
  GitBranch,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Palette,
  Rocket,
  Send,
  Server,
  Table2,
  Code2,
} from "lucide-react";
import { api, resolveMediaUrl } from "../lib/api";
import { formatDate } from "../lib/utils";
import { useSite } from "../context/SiteContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { HeroDeskArtwork } from "../components/home/HeroDeskArtwork";
import { ProjectArtwork } from "../components/home/ProjectArtwork";
import { PageTransition } from "../components/animations/PageTransition";

const skillIconMap = {
  Java: { icon: Coffee, color: "text-orange-400" },
  "React.js": { icon: Atom, color: "text-cyan-400" },
  "Node.js": { icon: Server, color: "text-emerald-400" },
  MongoDB: { icon: Database, color: "text-green-400" },
  SQL: { icon: Table2, color: "text-sky-400" },
  JavaScript: { icon: Braces, color: "text-amber-300" },
  HTML: { icon: Code2, color: "text-orange-500" },
  CSS: { icon: Palette, color: "text-blue-400" },
  "Git and GitHub": { icon: GitBranch, color: "text-slate-200" },
  "Express.js": { icon: Layers, color: "text-violet-300" },
  "Spring Boot": { icon: Server, color: "text-lime-400" },
  Hibernate: { icon: Database, color: "text-amber-400" },
  "REST APIs": { icon: Layers, color: "text-cyan-300" },
};

export default function Home() {
  const { settings, resume, resumeDownloadUrl } = useSite();
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useDocumentMeta({
    title: "Nagendra Sharma | Full-Stack MERN Stack Developer",
    description: settings.seo?.metaDescription,
    ogImage: settings.seo?.ogImage?.url,
  });

  useEffect(() => {
    Promise.all([
      api.get("/projects", { params: { featured: "true", limit: 6 } }),
      api.get("/skills"),
      api.get("/experience"),
      api.get("/education"),
      api.get("/blogs", { params: { limit: 3 } }),
    ])
      .then(([projRes, skillRes, expRes, eduRes, blogRes]) => {
        setProjects(projRes.data?.data || []);
        setSkills(skillRes.data?.data || []);
        setExperiences(expRes.data?.data || []);
        setEducations(eduRes.data?.data || []);
        setBlogs(blogRes.data?.data || []);
      })
      .catch(() => {});
  }, []);

  const profile = settings.profile || {};
  const avatarUrl = profile.avatar?.url || "/images/profile-nagendra.jpg";
  const socials = settings.socials || {};
  const displayEmail = socials.email || profile.email || "n4narendrakr@gmail.com";
  const displayPhone = profile.phone || "+91 7903075243";
  const phoneHref = `tel:${displayPhone.replace(/[^\d+]/g, "")}`;
  const whatsappText = encodeURIComponent(
    "Hi Nagendra, I saw your portfolio and would like to connect with you."
  );
  const whatsappUrl = `https://wa.me/917903075243?text=${whatsappText}`;

  return (
    <PageTransition>
      {/* ===================== 1. HERO SECTION ===================== */}
      <section className="relative overflow-hidden pt-24 pb-10 sm:pt-28">
        <div className="pointer-events-none absolute inset-0 hero-wave-glow" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0f172a]/70 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              Hello, I&apos;m
            </span>

            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Nagendra <span className="text-gradient-vivid">Sharma</span>
            </h1>

            <p className="mt-2 font-display text-xl font-semibold text-slate-200 sm:text-2xl">
              Full-Stack MERN Stack Developer
            </p>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              I build modern full-stack web applications and scalable solutions using MERN Stack, Java, and Spring Boot.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/projects" className="btn-primary">
                <Rocket className="h-4 w-4" />
                View My Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-secondary">
                <Mail className="h-4 w-4" />
                Contact Me
              </Link>
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:border-purple-400/60 hover:bg-purple-500/15"
              >
                <Eye className="h-4 w-4 text-purple-300" />
                View Resume
              </Link>
              {resume && resumeDownloadUrl && (
                <a
                  href={resumeDownloadUrl}
                  download={resume.fileName}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-5 py-2.5 text-sm font-medium text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/20"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3">
              {[
                { href: socials.github || "https://github.com/Developernagendra", icon: Github, label: "GitHub" },
                { href: socials.linkedin || "https://www.linkedin.com/in/nagendra-sharma-072201208/", icon: Linkedin, label: "LinkedIn" },
                { href: `mailto:${displayEmail}`, icon: Mail, label: "Email" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-slate-200 transition hover:border-violet-400 hover:bg-violet-500/20 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right Illustrated Developer Desk */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroDeskArtwork />
          </motion.div>
        </div>
      </section>

      {/* ===================== 2. COMBINED ABOUT ME + MY SKILLS CARD ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="surface-card grid gap-8 overflow-hidden p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Avatar + About Me */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center lg:col-span-7">
            <div className="relative mx-auto h-64 w-48 shrink-0 sm:mx-0">
              <div
                className="absolute -inset-2 rounded-3xl opacity-65 blur-xl"
                style={{ background: "linear-gradient(135deg, #7c3aed, #38bdf8)" }}
              />
              {avatarUrl && !avatarFailed ? (
                <img
                  src={avatarUrl}
                  alt={profile.name || "Nagendra Kumar Sharma"}
                  onError={() => setAvatarFailed(true)}
                  className="relative h-full w-full rounded-2xl border-2 border-white/25 object-cover object-center shadow-2xl"
                />
              ) : (
                <div className="relative flex h-full w-full items-center justify-center rounded-2xl border-2 border-white/25 bg-gradient-to-br from-violet-700 via-indigo-800 to-cyan-700 font-display text-4xl font-bold text-white shadow-2xl">
                  NS
                </div>
              )}
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                About <span className="text-purple-400">Me</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {profile.bio ||
                  "I'm Nagendra Kumar Sharma, a Full Stack Developer with a B.Tech in Computer Science (2024) and Software Trainee Internship experience at Bharti Airtel Ltd."}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-purple-400" />
                  B.Tech CSE — MIMIT, 2024
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-fuchsia-400" />
                  {profile.location || "India"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Rocket className="h-4 w-4 text-cyan-400" />
                  {profile.availability || "Open to Opportunities"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: My Skills Grid */}
          <div className="border-t border-white/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                My <span className="text-cyan-400">Skills</span>
              </h2>
              <Link to="/skills" className="text-xs font-medium text-purple-300 hover:text-white">
                All →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {skills.slice(0, 9).map((skill) => {
                const entry = skillIconMap[skill.name] || { icon: Code2, color: "text-purple-400" };
                const Icon = entry.icon;
                return (
                  <div
                    key={skill._id}
                    className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0a0a22]/85 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-violet-400/60"
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${entry.color}`} />
                    <span className="truncate">{skill.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 3. FEATURED PROJECTS (4-COLUMN ROW) ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Featured <span className="text-gradient-vivid">Projects</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">Some of my best work</p>
          </div>
          <Link to="/projects" className="btn-secondary !px-5 !py-2 text-xs">
            View All Projects <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <article
              key={project._id}
              className="surface-card-hover group flex flex-col overflow-hidden"
            >
              <Link
                to={`/projects/${project.slug}`}
                className="block h-36 overflow-hidden border-b border-white/10"
              >
                <ProjectArtwork project={project} />
              </Link>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2">
                  <Link to={`/projects/${project.slug}`}>
                    <h3 className="font-display text-base font-bold text-white transition group-hover:text-purple-300">
                      {project.title}
                    </h3>
                  </Link>
                  {idx === 0 && (
                    <span className="rounded-md bg-violet-600/80 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                      NEW
                    </span>
                  )}
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                  {project.shortDescription}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(project.technologies || []).slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="btn-primary !px-3 !py-1.5 text-[11px]"
                  >
                    Details <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary !px-3 !py-1.5 text-[11px]"
                    >
                      Live Link <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      to={`/projects/${project.slug}`}
                      className="btn-secondary !px-3 !py-1.5 text-[11px]"
                    >
                      Live Link <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ===================== 4. GITHUB ACTIVITY & LATEST BLOGS ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="surface-card flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-white">
              <Github className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Open Source &amp; Code
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                GitHub Activity
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-400">
                Explore my source code, full-stack MERN repositories, REST APIs, and ongoing builds on GitHub.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={socials.github || "https://github.com/Developernagendra"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary !px-5 !py-2.5 text-sm"
            >
              <Github className="h-4 w-4" />
              Visit GitHub Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link to="/projects" className="btn-secondary !px-5 !py-2.5 text-sm">
              Browse Projects
            </Link>
          </div>
        </div>

        {blogs.length > 0 && (
          <div className="mt-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Latest <span className="text-gradient-vivid">Articles</span>
                </h2>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  Engineering notes and full-stack insights
                </p>
              </div>
              <Link to="/blog" className="btn-secondary !px-5 !py-2 text-xs">
                View All Articles <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((post) => (
                <Link
                  key={post._id}
                  to={`/blog/${post.slug}`}
                  className="surface-card-hover group flex flex-col overflow-hidden"
                >
                  <div className="relative h-36 overflow-hidden border-b border-white/10 bg-gradient-to-br from-violet-950/35 to-cyan-950/25">
                    {post.coverImage?.url ? (
                      <img
                        src={resolveMediaUrl(post.coverImage.url)}
                        alt={post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-9 w-9 text-purple-400/70" />
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] text-purple-200 backdrop-blur-md">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readingTime || 3} min read
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-white transition group-hover:text-purple-300">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ===================== 5. BOTTOM 3-COLUMN FEATURE STRIP ===================== */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Card 1: Education & Experience */}
          <div className="surface-card flex items-start gap-4 p-5 lg:col-span-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-600/20 text-purple-300">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-white">
                Education &amp; Experience
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                  <span>{educations[0]?.degree || "B.Tech in Computer Science (2024)"}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>
                    {experiences[0]
                      ? `${experiences[0].role}, ${experiences[0].company}`
                      : "Software Trainee Intern at Bharti Airtel Ltd."}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 2: Contact Me */}
          <div className="surface-card flex items-start gap-4 p-5 lg:col-span-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/20 text-cyan-300">
              <Mail className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold text-white">Contact Me</h3>
              <div className="mt-2 space-y-1 text-xs text-slate-200">
                <a href={`mailto:${displayEmail}`} className="flex items-center gap-1.5 truncate hover:text-purple-300">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-purple-400" />
                  <span className="truncate">{displayEmail}</span>
                </a>
                <a href={phoneHref} className="flex items-center gap-1.5 hover:text-cyan-300">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span>{displayPhone}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  Chat on WhatsApp ↗
                </a>
              </div>
            </div>
          </div>

          {/* Card 3: Gradient Project CTA */}
          <div
            className="flex flex-col items-start justify-between gap-4 rounded-2xl p-5 shadow-[0_12px_36px_-10px_var(--primary-glow)] sm:flex-row sm:items-center lg:col-span-4"
            style={{ background: "linear-gradient(120deg, #7c3aed 0%, #6366f1 55%, #38bdf8 100%)" }}
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-md">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Let&apos;s Build Something Amazing Together
                </h3>
                <p className="text-xs text-white/85">Let&apos;s turn your idea into reality.</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-md transition hover:scale-105"
            >
              Get in Touch <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
