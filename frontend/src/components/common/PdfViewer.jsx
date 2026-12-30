import { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { getAuthToken } from "../../lib/api";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  AlertCircle,
} from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export const PdfViewer = ({
  src,
  downloadUrl,
  fileName = "Resume.pdf",
  withCredentials = false,
  className = "",
  heightClass = "min-h-[420px] sm:min-h-[600px]",
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [fitWidthMode, setFitWidthMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  // Load PDF document
  useEffect(() => {
    if (!src) {
      setPdfDoc(null);
      setLoading(false);
      setError("No PDF source available.");
      return;
    }

    let cancelled = false;
    let loadingTask = null;
    setLoading(true);
    setError("");
    setPageNumber(1);

    const loadPdf = async () => {
      try {
        const headers = {};
        if (withCredentials) {
          const token = getAuthToken();
          if (token) headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(src, {
          credentials: withCredentials ? "include" : "same-origin",
          headers,
        });

        const contentType = res.headers.get("content-type") || "";
        if (!res.ok) {
          let message = `Unable to load resume PDF (HTTP ${res.status}).`;
          if (contentType.includes("application/json")) {
            const errBody = await res.json().catch(() => null);
            if (errBody?.message) message = errBody.message;
          }
          if (!cancelled) {
            setError(message);
            setLoading(false);
          }
          return;
        }

        const buffer = await res.arrayBuffer();
        const header = new TextDecoder("ascii").decode(buffer.slice(0, 5));
        if (header !== "%PDF-") {
          if (!cancelled) {
            setError("The server did not return a valid PDF document.");
            setLoading(false);
          }
          return;
        }

        if (cancelled) return;
        loadingTask = pdfjsLib.getDocument({ data: buffer });
        const doc = await loadingTask.promise;
        if (cancelled) {
          doc.destroy?.();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        console.error("[PdfViewer] Failed to load PDF:", err);
        setError("Unable to render PDF preview right now. Please retry or check the Resume storage settings.");
        setLoading(false);
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      loadingTask?.destroy?.();
    };
  }, [src, withCredentials, reloadTick]);

  // Render active page
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current || !containerRef.current) return;

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // ignore cancel race
      }
      renderTaskRef.current = null;
    }

    setRendering(true);
    try {
      const page = await pdfDoc.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const availableWidth = Math.max(containerRef.current.clientWidth - 24, 240);

      let effectiveScale = scale;
      if (fitWidthMode) {
        effectiveScale = Math.min(Math.max(availableWidth / baseViewport.width, 0.5), 1.65);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: effectiveScale });
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, viewport.width, viewport.height);

      const task = page.render({
        canvasContext: context,
        viewport,
      });
      renderTaskRef.current = task;
      await task.promise;
    } catch (err) {
      if (err?.name !== "RenderingCancelledException") {
        console.error("[PdfViewer] Render error:", err);
      }
    } finally {
      setRendering(false);
    }
  }, [pdfDoc, pageNumber, scale, fitWidthMode]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  // Re-fit on window resize when in fit-width mode
  useEffect(() => {
    if (!fitWidthMode || !pdfDoc) return;
    let timeout;
    const onResize = () => {
      clearTimeout(timeout);
      timeout = setTimeout(renderPage, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("resize", onResize);
    };
  }, [fitWidthMode, pdfDoc, renderPage]);

  const zoomIn = () => {
    setFitWidthMode(false);
    setScale((prev) => Math.min(Number((prev + 0.15).toFixed(2)), 2.2));
  };

  const zoomOut = () => {
    setFitWidthMode(false);
    setScale((prev) => Math.max(Number((prev - 0.15).toFixed(2)), 0.5));
  };

  const resetZoom = () => {
    setFitWidthMode(false);
    setScale(1.0);
  };

  const fitWidth = () => {
    setFitWidthMode(true);
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0a0a20]/90 shadow-2xl ${className}`}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0d0d26] px-3 py-2.5 sm:px-4">
        {/* Page Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1 || loading || !!error}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[78px] text-center font-mono text-xs text-slate-300">
            {numPages > 0 ? `${pageNumber} / ${numPages}` : "— / —"}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages || loading || !!error}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={loading || !!error}
            onClick={zoomOut}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-40"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[48px] text-center font-mono text-[11px] text-slate-300">
            {fitWidthMode ? "Fit" : `${Math.round(scale * 100)}%`}
          </span>
          <button
            type="button"
            disabled={loading || !!error}
            onClick={zoomIn}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-40"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={loading || !!error}
            onClick={fitWidth}
            className="hidden sm:flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-40"
            title="Fit to width"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit
          </button>
          <button
            type="button"
            disabled={loading || !!error}
            onClick={resetZoom}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-40"
            aria-label="Reset zoom"
            title="Reset zoom to 100%"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {src && (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
              title="Open PDF in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open</span>
            </a>
          )}
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={fileName}
              className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition hover:brightness-110"
              style={{ background: "var(--theme-gradient)" }}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </a>
          )}
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        ref={containerRef}
        className={`relative flex w-full items-start justify-center overflow-auto bg-[#070718] p-3 sm:p-6 ${heightClass}`}
      >
        {loading && (
          <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-purple-400" />
            <p className="text-sm">Loading resume PDF…</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex min-h-[340px] max-w-md flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="text-sm text-slate-300">{error}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="btn-secondary !px-4 !py-2 text-xs"
              >
                Retry
              </button>
              {downloadUrl && (
                <a href={downloadUrl} download={fileName} className="btn-primary !px-4 !py-2 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
              )}
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="relative">
            {rendering && (
              <div className="absolute right-2 top-2 z-10 rounded-full bg-black/70 p-1.5 text-purple-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="mx-auto block rounded-lg bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)]"
            />
          </div>
        )}
      </div>
    </div>
  );
};
