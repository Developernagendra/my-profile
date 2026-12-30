import { useEffect, useRef, useState } from "react";
import { Copy, Image as ImageIcon, Loader2, Search, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";

const folders = ["all", "profile", "projects", "blogs", "experience", "branding", "general"];

export default function AdminMedia() {
  const [assets, setAssets] = useState([]);
  const [folder, setFolder] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useDocumentMeta({ title: "Media Library" });

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/media", {
        params: {
          ...(folder !== "all" ? { folder } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });
      setAssets(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchMedia, 150);
    return () => clearTimeout(t);
  }, [folder, search]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder === "all" ? "general" : folder);
    formData.append("title", file.name);
    setUploading(true);
    try {
      await api.post("/media", formData, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Media uploaded to Cloudinary!");
      fetchMedia();
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed. Configure Cloudinary in backend .env."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete media "${asset.title}"?`)) return;
    try {
      await api.delete(`/media/${asset._id}`);
      toast.success("Media deleted");
      fetchMedia();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copied!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Media Library</h1>
          <p className="text-sm text-slate-400">
            Manage profile photos, project banners, and Cloudinary uploads.
          </p>
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn-primary !py-2 !px-4 text-xs"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload Image
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolder(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                folder === f ? "bg-violet-600 text-white" : "border border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media..."
            className="input-field !pl-9 !py-2"
          />
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : assets.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No media assets found" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <div key={asset._id} className="glass-card overflow-hidden">
              <div className="h-36 bg-black/40">
                <img src={asset.url} alt={asset.title} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-3.5">
                <p className="truncate text-sm font-medium text-white">{asset.title}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase text-slate-400">
                  {asset.folder} · {asset.source}
                </p>
                <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-white/[0.06] pt-2.5">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.url)}
                    className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                    title="Copy URL"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
