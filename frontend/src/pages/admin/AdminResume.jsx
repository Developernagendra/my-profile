import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CloudUpload,
  Download,
  Eye,
  FileText,
  Globe,
  GlobeLock,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api, API_BASE_URL, getErrorMessage } from "../../lib/api";
import { formatFileSize, formatResumeDate } from "../../lib/format";
import { useSite } from "../../context/SiteContext";
import { PdfViewer } from "../../components/common/PdfViewer";
import { Loader } from "../../components/common/Loader";

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const validatePdfFile = (file) => {
  if (!file) return "Please select a PDF file.";
  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");
  if (!isPdfMime || !isPdfExt) {
    return "Only PDF (.pdf) files are allowed.";
  }
  if (file.size > MAX_PDF_BYTES) {
    return "File size exceeds 10 MB limit.";
  }
  if (file.size < 100) {
    return "Selected file appears to be empty or invalid.";
  }
  return "";
};

export default function AdminResume() {
  const { refreshSite } = useSite();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [replacingId, setReplacingId] = useState("");
  const [togglingId, setTogglingId] = useState("");
  const [dragging, setDragging] = useState(false);

  const [title, setTitle] = useState("Nagendra Kumar Sharma - Resume");
  const [publishOnUpload, setPublishOnUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");

  const [previewResume, setPreviewResume] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const uploadInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceTargetIdRef = useRef(null);

  const adminFileUrl = (id) => `${API_BASE_URL}/resume/admin/${id}/file`;

  const fetchResumes = useCallback(async () => {
    try {
      const res = await api.get("/resume/admin");
      setResumes(res.data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const activeResume = resumes.find((r) => r.isPublished) || null;

  const handleFileChosen = (file) => {
    const err = validatePdfFile(file);
    if (err) {
      setSelectedFile(null);
      setFileError(err);
      return;
    }
    setFileError("");
    setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const err = validatePdfFile(selectedFile);
    if (err) {
      setFileError(err);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", title.trim() || "Resume");
      formData.append("publish", publishOnUpload ? "true" : "false");

      const res = await api.post("/resume/admin/upload", formData);

      toast.success(res.data?.message || "Resume uploaded");
      setSelectedFile(null);
      setFileError("");
      setPublishOnUpload(false);
      if (uploadInputRef.current) uploadInputRef.current.value = "";
      await fetchResumes();
      await refreshSite();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const triggerReplace = (resumeId) => {
    replaceTargetIdRef.current = resumeId;
    if (replaceInputRef.current) {
      replaceInputRef.current.value = "";
      replaceInputRef.current.click();
    }
  };

  const handleReplaceFileChange = async (e) => {
    const file = e.target.files?.[0];
    const targetId = replaceTargetIdRef.current;
    if (!file || !targetId) return;

    const err = validatePdfFile(file);
    if (err) {
      toast.error(err);
      return;
    }

    setReplacingId(targetId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.put(`/resume/admin/${targetId}`, formData);
      toast.success(res.data?.message || "Resume replaced");
      await fetchResumes();
      await refreshSite();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setReplacingId("");
      replaceTargetIdRef.current = null;
    }
  };

  const handleTogglePublish = async (resume) => {
    setTogglingId(resume._id);
    try {
      const nextState = !resume.isPublished;
      const res = await api.patch(`/resume/admin/${resume._id}/publish`, {
        isPublished: nextState,
      });
      toast.success(res.data?.message || (nextState ? "Resume published" : "Resume unpublished"));
      await fetchResumes();
      await refreshSite();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setTogglingId("");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/resume/admin/${deleteTarget._id}`);
      toast.success("Resume deleted");
      if (previewResume?._id === deleteTarget._id) setPreviewResume(null);
      setDeleteTarget(null);
      await fetchResumes();
      await refreshSite();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };



  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple-300">
            CMS Module
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Resume Management
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload PDF resumes, preview before publishing, replace versions, and control which single resume is live.
          </p>
        </div>
        {activeResume && (
          <a
            href={`${API_BASE_URL}/resume/download`}
            download={activeResume.fileName}
            className="btn-secondary !px-4 !py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download Live PDF
          </a>
        )}
      </div>

      {/* Active Published Resume Summary */}
      <div className="glass-card border border-purple-500/25 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-600/20 text-purple-300">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  Currently Published Resume
                </h2>
                {activeResume ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Live
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                    None Published
                  </span>
                )}
              </div>
              {activeResume ? (
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                  <span className="font-medium text-white">{activeResume.fileName}</span>
                  <span>{formatFileSize(activeResume.fileSize)}</span>
                  <span>Published {formatResumeDate(activeResume.publishedAt || activeResume.updatedAt)}</span>
                  <span className="capitalize text-purple-300">
                    {activeResume.storageSource === "cloudinary"
                      ? "Cloudinary"
                      : activeResume.storageSource === "mongodb"
                      ? "MongoDB Atlas"
                      : "Local Storage"}
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-400">
                  No resume is currently visible on the public portfolio. Upload and publish a PDF below.
                </p>
              )}
            </div>
          </div>

          {activeResume && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPreviewResume(activeResume)}
                className="btn-primary !px-4 !py-2 text-xs"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => triggerReplace(activeResume._id)}
                disabled={replacingId === activeResume._id}
                className="btn-secondary !px-4 !py-2 text-xs"
              >
                {replacingId === activeResume._id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Replace
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="glass-card space-y-5 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <CloudUpload className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-lg font-semibold text-white">Upload New Resume (PDF Only)</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Display Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Nagendra Kumar Sharma - Resume"
              className="input-field"
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={publishOnUpload}
                onChange={(e) => setPublishOnUpload(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 accent-purple-500"
              />
              Publish immediately (replaces current live resume)
            </label>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFileChosen(e.dataTransfer.files?.[0]);
          }}
          onClick={() => uploadInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragging
              ? "border-purple-400 bg-purple-500/15"
              : selectedFile
              ? "border-emerald-400/50 bg-emerald-500/10"
              : "border-white/15 bg-white/[0.02] hover:border-purple-400/50 hover:bg-white/[0.04]"
          }`}
        >
          <input
            ref={uploadInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChosen(e.target.files?.[0])}
          />
          {selectedFile ? (
            <>
              <FileText className="h-8 w-8 text-emerald-400" />
              <p className="mt-2 text-sm font-medium text-white">{selectedFile.name}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {formatFileSize(selectedFile.size)} · Ready to upload (click to change)
              </p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-purple-400" />
              <p className="mt-2 text-sm font-medium text-slate-200">
                Drag &amp; drop your resume PDF here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">PDF only · Maximum file size 10 MB</p>
            </>
          )}
        </div>

        {fileError && <p className="text-xs text-rose-400">{fileError}</p>}

        <div className="flex flex-wrap items-center justify-end gap-3">
          {selectedFile && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setFileError("");
                if (uploadInputRef.current) uploadInputRef.current.value = "";
              }}
              className="btn-secondary !px-4 !py-2 text-xs"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="btn-primary !px-6 !py-2.5 text-sm disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
              </>
            ) : (
              <>
                <CloudUpload className="h-4 w-4" />
                {publishOnUpload ? "Upload & Publish" : "Upload as Draft"}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Hidden input used by Replace actions */}
      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleReplaceFileChange}
      />

      {/* All Uploaded Resumes List */}
      <div className="glass-card overflow-hidden">
        <div className="border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-white">
            Uploaded Resumes ({resumes.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-10">
            <Loader text="Loading uploaded resumes…" />
          </div>
        ) : resumes.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-600" />
            <p className="mt-3 text-sm text-slate-300">No resumes uploaded yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Upload your first PDF resume using the form above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {resumes.map((resume) => (
              <div
                key={resume._id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-white/[0.02] lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      resume.isPublished
                        ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-white">{resume.fileName}</p>
                      {resume.isPublished ? (
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                          Published
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {resume.title} · {formatFileSize(resume.fileSize)} · Uploaded{" "}
                      {formatResumeDate(resume.createdAt)} ·{" "}
                      {resume.storageSource === "cloudinary"
                        ? "Cloudinary"
                        : resume.storageSource === "mongodb"
                        ? "MongoDB Atlas"
                        : "Local Storage"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewResume(resume)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-purple-400/50 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReplace(resume._id)}
                    disabled={replacingId === resume._id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white disabled:opacity-50"
                  >
                    {replacingId === resume._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(resume)}
                    disabled={togglingId === resume._id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                      resume.isPublished
                        ? "border-amber-400/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                        : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                    }`}
                  >
                    {togglingId === resume._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : resume.isPublished ? (
                      <GlobeLock className="h-3.5 w-3.5" />
                    ) : (
                      <Globe className="h-3.5 w-3.5" />
                    )}
                    {resume.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(resume)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                    aria-label={`Delete ${resume.fileName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#08081b] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                  {previewResume.fileName}
                </p>
                <p className="text-xs text-slate-400">
                  {previewResume.isPublished ? "Published (Live)" : "Draft Preview"} ·{" "}
                  {formatFileSize(previewResume.fileSize)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(previewResume).then(() => setPreviewResume(null))}
                  className="btn-primary !px-3.5 !py-1.5 text-xs"
                >
                  {previewResume.isPublished ? "Unpublish" : "Publish Now"}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewResume(null)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto p-3 sm:p-4">
              <PdfViewer
                src={adminFileUrl(previewResume._id)}
                downloadUrl={adminFileUrl(previewResume._id)}
                fileName={previewResume.fileName}
                withCredentials
                heightClass="min-h-[420px] max-h-[70vh]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0d0d26] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">Delete Resume</h3>
            <p className="mt-2 text-sm text-slate-300">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-white">&ldquo;{deleteTarget.fileName}&rdquo;</span>?
              This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary !px-4 !py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
              >
                Delete Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
