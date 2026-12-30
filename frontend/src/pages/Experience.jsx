import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Calendar, MapPin, CheckCircle2 } from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const railRef = useRef(null);
  const containerRef = useRef(null);

  useDocumentMeta({
    title: "Experience",
    description: "Professional software engineering experience of Nagendra Kumar Sharma.",
  });

  useEffect(() => {
    api
      .get("/experience")
      .then((res) => setItems(res.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !railRef.current || !containerRef.current || !items.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        railRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            end: "bottom 65%",
            scrub: 0.6,
          },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [items]);

  return (
    <PageTransition>
      <section className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Experience"
          title="Work"
          highlight="History"
          subtitle="Hands-on industry exposure and software engineering roles."
        />

        {loading ? (
          <Loader text="Loading experience..." />
        ) : items.length === 0 ? (
          <EmptyState icon={Briefcase} title="No experience entries yet" />
        ) : (
          <div ref={containerRef} className="relative space-y-8 pl-10 sm:pl-14">
            <div className="absolute left-3 top-2 bottom-2 w-px bg-white/[0.08] sm:left-5" />
            <div
              ref={railRef}
              className="absolute left-3 top-2 bottom-2 w-[2px] -translate-x-[0.5px] bg-gradient-to-b from-violet-400 to-blue-400 sm:left-5"
            />

            {items.map((exp, idx) => (
              <ScrollReveal key={exp._id} delay={idx * 0.06} className="relative">
                <span className="absolute -left-[33px] top-7 h-3 w-3 rounded-full border-2 border-violet-300 bg-[#06060b] sm:-left-[41px]" />

                <div className="surface-card-hover p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="pill-badge">{exp.employmentType}</span>
                      <h2 className="mt-3 font-display text-2xl font-bold text-white">
                        {exp.role}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-violet-300">{exp.company}</p>
                    </div>
                    <div className="flex flex-col gap-1 text-xs text-zinc-400 sm:items-end">
                      {(exp.startDate || exp.endDate || exp.current) && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-violet-400" />
                          {exp.startDate || "—"} to {exp.current ? "Present" : exp.endDate || "—"}
                        </span>
                      )}
                      {exp.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-blue-400" />
                          {exp.location}
                        </span>
                      )}
                    </div>
                  </div>
                  {exp.description && (
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                      {exp.description}
                    </p>
                  )}
                  {(exp.highlights || []).length > 0 && (
                    <ul className="mt-5 space-y-2">
                      {exp.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-400">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(exp.technologies || []).length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {exp.technologies.map((tech) => (
                        <span key={tech} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
