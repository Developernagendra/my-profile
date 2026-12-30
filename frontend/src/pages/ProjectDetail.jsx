import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ExternalLink, Github, Eye } from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { Loader } from "../components/common/Loader";
import { PageTransition } from "../components/animations/PageTransition";

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useDocumentMeta({
    title: project?.title || "Project Details",
    description: project?.shortDescription,
    ogImage: project?.coverImage?.url,
  });

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get(`/projects/${slug}`)
      .then((res) => setProject(res.data?.data))
      .catch(() => setError("Project not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader text="Loading project details..." />;

  if (error || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Project Not Found</h1>
        <p className="mt-3 text-slate-400">This project may have been removed or unpublished.</p>
        <Link to="/projects" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <article className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-purple-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>

        <div className="mt-8 glass-card overflow-hidden">
          {project.coverImage?.url ? (
            <img
              src={project.coverImage.url}
              alt={project.title}
              className="max-h-[420px] w-full object-cover"
            />
          ) : (
            <div className="flex h-64 items-center justify-center bg-gradient-to-br from-purple-900/40 via-charcoal-900 to-blue-900/40">
              <span className="font-display text-4xl font-bold text-gradient sm:text-5xl">
                {project.title}
              </span>
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-xs text-purple-200">
                {project.category}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
                {project.status}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5" /> {project.views || 0} views
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold text-white sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-4 text-lg text-slate-300">{project.shortDescription}</p>

            {(project.githubUrl || project.liveUrl) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
                    Live Demo <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                    <Github className="h-4 w-4" /> Source Code
                  </a>
                )}
              </div>
            )}

            <div className="mt-10 border-t border-white/[0.08] pt-8">
              <h2 className="font-display text-xl font-bold text-white">Overview</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-300">
                {project.description}
              </p>
            </div>

            {(project.features || []).length > 0 && (
              <div className="mt-8">
                <h2 className="font-display text-xl font-bold text-white">Key Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(project.technologies || []).length > 0 && (
              <div className="mt-8">
                <h2 className="font-display text-xl font-bold text-white">Technologies Used</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-purple-500/25 bg-purple-500/10 px-3.5 py-1.5 font-mono text-xs text-purple-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
