import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  GraduationCap,
  MapPin,
  ArrowRight,
  Code2,
  Database,
  Globe,
  Terminal,
} from "lucide-react";
import { api } from "../lib/api";
import { useSite } from "../context/SiteContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { AnimatedCounter } from "../components/animations/AnimatedCounter";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

export default function About() {
  const { settings, stats } = useSite();
  const profile = settings.profile || {};
  const avatarUrl = profile.avatar?.url || "/images/profile-nagendra.jpg";
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);

  useDocumentMeta({ title: "About Me", description: profile.bio });

  useEffect(() => {
    Promise.all([api.get("/experience"), api.get("/education")])
      .then(([expRes, eduRes]) => {
        setExperiences(expRes.data?.data || []);
        setEducations(eduRes.data?.data || []);
      })
      .catch(() => {});
  }, []);

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="About Me"
          title="Editorial"
          highlight="Profile"
          subtitle="Full-stack developer focused on clean APIs, structured databases, and responsive user interfaces."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <div className="surface-card p-6 text-center">
              {avatarUrl && !avatarFailed ? (
                <img
                  src={avatarUrl}
                  alt={profile.name || "Nagendra Kumar Sharma"}
                  onError={() => setAvatarFailed(true)}
                  className="mx-auto aspect-[3/4] w-full max-w-[260px] rounded-2xl object-cover object-center"
                />
              ) : (
                <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-2xl border border-white/[0.08] bg-gradient-to-br from-violet-500/15 to-blue-500/10 font-display text-4xl font-bold text-gradient-vivid">
                  NS
                </div>
              )}
              <h2 className="mt-5 font-display text-xl font-bold text-white">
                {profile.name || "Nagendra Kumar Sharma"}
              </h2>
              <p className="mt-1 text-sm text-violet-300">
                {profile.role || "Full Stack MERN Developer"}
              </p>

              <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-left text-sm text-zinc-400">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 shrink-0 text-violet-400" />
                  <span>B.Tech CSE — MIMIT, 2024</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-4 w-4 shrink-0 text-blue-400" />
                  <span>Software Trainee Intern, Bharti Airtel Ltd.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-violet-400" />
                  <span>{profile.location || "India"}</span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.06} className="space-y-6 lg:col-span-8">
            <div className="surface-card p-6 sm:p-8">
              <h3 className="font-display text-lg font-bold text-white">Introduction</h3>
              <p className="mt-3 text-base leading-relaxed text-zinc-300">{profile.bio}</p>
              {profile.aboutDetails && (
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">{profile.aboutDetails}</p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/projects" className="btn-primary">
                  View Projects <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/resume" className="btn-secondary">
                  View Resume
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Projects", value: stats.projects },
                { label: "Skills", value: stats.skills },
                { label: "Experience", value: stats.experience },
              ].map((s) => (
                <div key={s.label} className="surface-card p-5 text-center">
                  <p className="font-display text-2xl font-bold text-gradient-vivid sm:text-3xl">
                    <AnimatedCounter value={s.value} />
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="surface-card p-6">
                <Code2 className="h-5 w-5 text-violet-400" />
                <h4 className="mt-3 font-display font-bold text-white">MERN Stack</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  React.js, Node.js, Express.js, MongoDB, and RESTful APIs.
                </p>
              </div>
              <div className="surface-card p-6">
                <Terminal className="h-5 w-5 text-blue-400" />
                <h4 className="mt-3 font-display font-bold text-white">Java Backend</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  Java, Spring Boot, Hibernate, and relational SQL databases.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <ScrollReveal>
            <div className="surface-card h-full p-6 sm:p-8">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Experience</h3>
              <div className="mt-6 space-y-5 border-l border-white/[0.1] pl-5">
                {experiences.map((exp) => (
                  <div key={exp._id} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-violet-400" />
                    <p className="text-xs text-zinc-500">{exp.employmentType}</p>
                    <h4 className="mt-0.5 font-display text-lg font-bold text-white">{exp.role}</h4>
                    <p className="text-sm text-violet-300">{exp.company}</p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.05}>
            <div className="surface-card h-full p-6 sm:p-8">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-blue-300">Education</h3>
              <div className="mt-6 space-y-5 border-l border-white/[0.1] pl-5">
                {educations.map((edu) => (
                  <div key={edu._id} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-blue-400" />
                    <p className="text-xs text-zinc-500">{edu.endYear ? `Class of ${edu.endYear}` : edu.fieldOfStudy}</p>
                    <h4 className="mt-0.5 font-display text-lg font-bold text-white">{edu.degree}</h4>
                    {edu.institution && <p className="text-sm text-blue-300">{edu.institution}</p>}
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{edu.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal className="mt-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Globe, title: "Web Development", desc: "Responsive, accessible interfaces built for all screen sizes." },
              { icon: Terminal, title: "API Architecture", desc: "Clean, validated REST APIs with secure authentication." },
              { icon: Database, title: "Databases", desc: "Structured NoSQL (MongoDB) and relational (SQL) modeling." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="surface-card p-6">
                <Icon className="h-5 w-5 text-violet-400" />
                <h4 className="mt-3 font-display text-sm font-bold text-white">{title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{desc}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </PageTransition>
  );
}
