import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Github,
  Search,
} from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { Pagination } from "../components/common/Pagination";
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
  const [error, setError] = useState("");

  useDocumentMeta({
    title: "Projects",
    description:
      "Explore full-stack projects including DukaanOS, ShaadiSaathi, LUMÉRA, and Developer Portfolio.",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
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
        .catch((err) => {
          setProjects([]);
          setError(getErrorMessage(err, "Unable to load projects right now."));
        })
        .finally(() => setLoading(false));
    }, 150);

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
                    : "border border-white/[0.1] bg-white/[0.03] text-slate-300 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search projects..."
              className="input-field !rounded-full !py-2.5 !pl-10"
            />
          </div>
        </div>

        {loading ? (
          <Loader text="Loading projects..." />
        ) : error ? (
          <EmptyState
            icon={FolderKanban}
            title="Could not load projects"
            description={error}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No matching projects"
            description="Try a different search or category filter."
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <ScrollReveal key={project._id} delay={idx * 0.04} className="h-full">
                  <article className="surface-card-hover group flex h-full flex-col">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="relative block h-44 w-full shrink-0 overflow-hidden rounded-t-[1.1rem] border-b border-white/[0.08]"
                    >
                      <ProjectArtwork project={project} />
                    </Link>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/projects/${project.slug}`} className="min-w-0">
                          <h2 className="font-display text-lg font-bold text-white transition group-hover:text-purple-300">
                            {project.title}
                          </h2>
                        </Link>
                        {project.status && (
                          <span className="shrink-0 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                            {project.status}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
                        {project.shortDescription || project.description}
                      </p>

                      {(project.features || []).length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {project.features.slice(0, 2).map((feat, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-slate-400"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-400" />
                              <span className="line-clamp-1">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {(project.technologies || []).length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 mt-5">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="btn-primary !px-3.5 !py-1.5 text-xs"
                        >
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <div className="flex items-center gap-1.5">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub repository`}
                              title="GitHub Repository"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-purple-400/50 hover:text-white"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} Live Demo`}
                              title="Live Demo"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
                            >
                              Live <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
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
