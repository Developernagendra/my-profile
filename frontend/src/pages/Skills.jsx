import { useEffect, useState } from "react";
import {
  Atom,
  Braces,
  Code2,
  Coffee,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Palette,
  Server,
  Table2,
} from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

const categories = ["All", "Frontend", "Backend", "Database", "Languages", "Tools & APIs", "Other"];

const skillIconMap = {
  Java: { icon: Coffee, color: "text-orange-400" },
  "React.js": { icon: Atom, color: "text-cyan-400" },
  "Node.js": { icon: Server, color: "text-emerald-400" },
  MongoDB: { icon: Database, color: "text-green-400" },
  SQL: { icon: Table2, color: "text-sky-400" },
  JavaScript: { icon: Braces, color: "text-amber-300" },
  HTML: { icon: Code2, color: "text-orange-500" },
  CSS: { icon: Palette, color: "text-blue-400" },
  "Git and GitHub": { icon: GitBranch, color: "text-slate-300" },
  "Express.js": { icon: Layers, color: "text-violet-300" },
  "Spring Boot": { icon: Server, color: "text-lime-400" },
  Hibernate: { icon: Database, color: "text-amber-400" },
  "REST APIs": { icon: Layers, color: "text-cyan-300" },
};

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: "Skills & Technologies",
    description: "Technical skills across Frontend, Backend, Database, Languages, and Tools & APIs.",
  });

  useEffect(() => {
    setLoading(true);
    api
      .get("/skills")
      .then((res) => setSkills(res.data?.data || []))
      .catch(() => setSkills([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    activeCategory === "All"
      ? skills
      : skills.filter((s) => s.category === activeCategory);

  const grouped = filtered.reduce((acc, skill) => {
    acc[skill.category] = acc[skill.category] || [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Skills & Technologies"
          title="Technical"
          highlight="Toolkit"
          subtitle="Technologies, frameworks, and databases I work with across full-stack applications."
        />

        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={activeCategory === cat ? { background: "var(--theme-gradient)" } : undefined}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                activeCategory === cat
                  ? "force-white text-white shadow-[0_6px_22px_-8px_var(--primary-glow)]"
                  : "border border-white/[0.1] bg-white/[0.03] text-slate-400 hover:border-purple-400/40 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader text="Loading skills..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Cpu} title="No skills found in this category" />
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([category, items]) => (
              <ScrollReveal key={category}>
                <div className="mb-5 flex items-center gap-3">
                  <h2 className="font-display text-xl font-bold text-white">{category}</h2>
                  <span className="h-px flex-1 bg-white/[0.08]" />
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                    {items.length}
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((skill) => {
                    const entry = skillIconMap[skill.name] || { icon: Code2, color: "text-purple-400" };
                    const Icon = entry.icon;
                    return (
                      <div key={skill._id} className="surface-card-hover flex items-start gap-4 p-5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                          <Icon className={`h-5 w-5 ${entry.color}`} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-semibold text-white">
                            {skill.name}
                          </h3>
                          {skill.description && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                              {skill.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
