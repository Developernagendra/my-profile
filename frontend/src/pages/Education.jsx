import { useEffect, useState } from "react";
import { GraduationCap, Calendar, MapPin, BookOpen } from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

export default function Education() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: "Education",
    description: "Academic background of Nagendra Kumar Sharma — B.Tech Computer Science, 2024.",
  });

  useEffect(() => {
    api
      .get("/education")
      .then((res) => setItems(res.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Academic Background"
          title="My"
          highlight="Education"
          subtitle="B.Tech Computer Science and Engineering — MIMIT, completed in 2024."
        />

        {loading ? (
          <Loader text="Loading education..." />
        ) : items.length === 0 ? (
          <EmptyState icon={GraduationCap} title="No education entries yet" />
        ) : (
          <div className="space-y-6">
            {items.map((edu, idx) => (
              <ScrollReveal key={edu._id} delay={idx * 0.1}>
                <div className="glass-card-hover p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-500/30 bg-purple-500/10 text-purple-300">
                        <GraduationCap className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-white">
                          {edu.degree}
                        </h2>
                        {edu.institution && (
                          <p className="mt-1 text-base text-blue-300">{edu.institution}</p>
                        )}
                        <p className="mt-1 text-sm text-slate-400">{edu.fieldOfStudy}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-400 sm:items-end">
                      {(edu.startYear || edu.endYear) && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-purple-200">
                          <Calendar className="h-3.5 w-3.5" />
                          {edu.startYear ? `${edu.startYear} – ${edu.endYear}` : `Class of ${edu.endYear}`}
                        </span>
                      )}
                      {edu.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-blue-400" />
                          {edu.location}
                        </span>
                      )}
                      {edu.grade && <span className="font-mono text-emerald-300">{edu.grade}</span>}
                    </div>
                  </div>

                  {edu.description && (
                    <p className="mt-5 leading-relaxed text-slate-300">{edu.description}</p>
                  )}

                  {(edu.coursework || []).length > 0 && (
                    <div className="mt-6">
                      <h3 className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400">
                        <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                        Relevant Coursework
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {edu.coursework.map((course) => (
                          <span
                            key={course}
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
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
