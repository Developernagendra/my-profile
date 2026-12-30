import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Github, Search, FolderKanban } from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { Pagination } from "../components/common/Pagination";
import { TiltCard } from "../components/animations/TiltCard";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";
import { ProjectArtwork } from "../components/home/ProjectArtwork";

const categories = ["All", "Full-Stack", "Frontend", "Backend", "Enterprise", "Other"];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: "Projects",
    description: "Explore full-stack projects including DukaanOS, ShaadiSaathi, TeacherOS, and Developer Portfolio.",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get("/projects", {
          params: {
            page,
            limit: 6,
            ...(category !== "All" ? { category } : {}),
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        })
        .then((res) => {
          setProjects(res.data?.data || []);
          if (res.data?.meta) setMeta(res.data.meta);
        })
        .catch(() => setProjects([]))
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [page, category, search]);

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Projects"
          title="Featured"
          highlight="Work"
          subtitle="Full-stack web applications managed dynamically through the Express & MongoDB backend."
        />

        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                style={category === cat ? { background: "var(--theme-gradient)" } : undefined}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  category === cat
                    ? "force-white text-white shadow-[0_6px_20px_-8px_var(--primary-glow)]"
                    : "border border-white/[0.1] bg-white/[0.03] text-slate-400 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search projects..."
              className="input-field !pl-10 !py-2.5 !rounded-full"
            />
          </div>
        </div>

        {loading ? (
          <Loader text="Loading projects..." />
        ) : projects.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No matching projects" description="Try a different search or filter." />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <ScrollReveal key={project._id} delay={idx * 0.04}>
                  <TiltCard maxTilt={4} className="h-full">
                    <article className="surface-card-hover group flex h-full flex-col overflow-hidden">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="relative block h-44 overflow-hidden border-b border-white/[0.08]"
                      >
                        <ProjectArtwork project={project} />
                      </Link>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-2">
                          <Link to={`/projects/${project.slug}`}>
                            <h2 className="font-display text-lg font-bold text-white transition group-hover:text-violet-300">
                              {project.title}
                            </h2>
                          </Link>
                          <span className="text-[11px] text-zinc-500">{project.status}</span>
                        </div>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                          {project.shortDescription}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(project.technologies || []).slice(0, 4).map((tech) => (
                            <span key={tech} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                              {tech}
                            </span>
                          ))}
                        </div>
                        <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-4 mt-5">
                          <Link to={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-white">
                            Details <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <div className="flex items-center gap-1.5">
                            {project.githubUrl && (
                              <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub" className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white">
                                <Github className="h-4 w-4" />
                              </a>
                            )}
                            {project.liveUrl && (
                              <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label="Live Demo" className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </section>
    </PageTransition>
  );
}
