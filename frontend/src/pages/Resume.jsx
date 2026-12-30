import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  HardDrive,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { formatFileSize, formatResumeDate } from "../lib/format";
import { useSite } from "../context/SiteContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { PdfViewer } from "../components/common/PdfViewer";
import { Loader } from "../components/common/Loader";
import { PageTransition } from "../components/animations/PageTransition";

export default function Resume() {
  const { trackPageView } = useSite();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || "/api/v1";

  useDocumentMeta({
    title: "Resume",
    description: "View and download the latest published PDF resume of Nagendra Kumar Sharma.",
  });

  useEffect(() => {
    trackPageView("/resume", "resume_view");
    api
      .get("/resume")
      .then((res) => {
        setResume(res.data?.data || null);
      })
      .catch(() => {
        setError("Unable to load resume information right now. Please try again later.");
      })
      .finally(() => setLoading(false));
  }, [trackPageView]);

  const versionKey = resume ? encodeURIComponent(resume.updatedAt || resume._id) : "";
  const viewUrl = resume ? `${apiBase}/resume/view?v=${versionKey}` : "";
  const downloadUrl = resume ? `${apiBase}/resume/download?v=${versionKey}` : "";

  return (
    <PageTransition>
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Curriculum Vitae"
          title="My"
          highlight="Resume"
          subtitle="View and download my latest published resume directly in PDF format."
        />

        {loading ? (
          <div className="py-16">
            <Loader text="Loading published resume…" />
          </div>
        ) : error ? (
          <div className="glass-card mx-auto max-w-lg p-8 text-center">
            <FileText className="mx-auto h-10 w-10 text-rose-400" />
            <p className="mt-3 text-sm text-slate-300">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-secondary mt-5 !px-5 !py-2 text-xs"
            >
              Try Again
            </button>
          </div>
        ) : !resume ? (
          <div className="glass-card mx-auto max-w-xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
              <FileText className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-white">
              No Resume Published Yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              An updated PDF resume has not been published yet. Please check back soon or reach out directly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/contact" className="btn-primary !px-5 !py-2.5 text-sm">
                Contact Me
              </Link>
              <Link to="/projects" className="btn-secondary !px-5 !py-2.5 text-sm">
                Explore Projects
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Resume Metadata & Action Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="glass-card flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-600/20 text-purple-300">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-bold text-white">
                    {resume.title || "Resume"}
                  </h2>
                  <p className="truncate text-xs text-slate-300">{resume.fileName}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
                      {formatFileSize(resume.fileSize)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-purple-400" />
                      Updated {formatResumeDate(resume.publishedAt || resume.updatedAt)}
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">
                      PDF Document
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="btn-secondary !px-5 !py-2.5 text-sm"
                >
                  <Eye className="h-4 w-4" />
                  View Resume
                </button>
                <a
                  href={downloadUrl}
                  download={resume.fileName}
                  className="btn-primary !px-5 !py-2.5 text-sm"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
                <a
                  href={viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
                  aria-label="Open PDF in new tab"
                  title="Open PDF in new tab"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </motion.div>

            {/* Inline PDF Viewer */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <PdfViewer
                src={viewUrl}
                downloadUrl={downloadUrl}
                fileName={resume.fileName}
                heightClass="min-h-[480px] sm:min-h-[700px]"
              />
            </motion.div>
          </div>
        )}
      </section>

      {/* Fullscreen View Resume Modal */}
      <AnimatePresence>
        {modalOpen && resume && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#08081b] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-6">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                    {resume.fileName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatFileSize(resume.fileSize)} · Updated{" "}
                    {formatResumeDate(resume.publishedAt || resume.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={downloadUrl}
                    download={resume.fileName}
                    className="btn-primary !px-4 !py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                    aria-label="Close resume viewer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto p-3 sm:p-4">
                <PdfViewer
                  src={viewUrl}
                  downloadUrl={downloadUrl}
                  fileName={resume.fileName}
                  heightClass="min-h-[460px] max-h-[76vh]"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
