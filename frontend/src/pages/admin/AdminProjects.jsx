import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage, resolveMediaUrl } from "../../lib/api";
import { splitCsv, splitLines } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";
import { ImageUploader } from "../../components/common/ImageUploader";

const emptyForm = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  category: "Full-Stack",
  technologies: "",
  features: "",
  githubUrl: "",
  liveUrl: "",
  status: "Completed",
  featured: false,
  published: true,
  order: 0,
  coverImage: { url: "", publicId: "" },
};

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Manage Projects" });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/projects", { params: { scope: "all", limit: 50 } });
      setProjects(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title || "",
      slug: p.slug || "",
      shortDescription: p.shortDescription || "",
      description: p.description || "",
      category: p.category || "Full-Stack",
      technologies: (p.technologies || []).join(", "),
      features: (p.features || []).join("\n"),
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      status: p.status || "Completed",
      featured: Boolean(p.featured),
      published: Boolean(p.published),
      order: p.order || 0,
      coverImage: p.coverImage || { url: "", publicId: "" },
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      technologies: splitCsv(form.technologies),
      features: splitLines(form.features),
      order: Number(form.order) || 0,
    };
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, payload);
        toast.success("Project updated");
      } else {
        await api.post("/projects", payload);
        toast.success("Project created");
      }
      setModalOpen(false);
      fetchProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p) => {
    try {
      await api.patch(`/projects/${p._id}/publish`);
      toast.success(p.published ? "Project unpublished" : "Project published");
      fetchProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete project "${p.title}"?`)) return;
    try {
      await api.delete(`/projects/${p._id}`);
      toast.success("Project deleted");
      fetchProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Project Management</h1>
          <p className="text-sm text-slate-400">Add, edit, publish, and upload screenshots for projects.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary !py-2.5 !px-4 text-xs">
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          {/* Mobile Cards (< md) */}
          <div className="space-y-4 md:hidden">
            {projects.map((p) => (
              <div key={p._id} className="glass-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {p.coverImage?.url ? (
                      <img src={resolveMediaUrl(p.coverImage.url)} alt={p.title} className="h-12 w-16 shrink-0 rounded-xl object-cover border border-white/10" />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 font-mono text-[10px] text-purple-300">
                        NO IMG
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-white">{p.title}</p>
                      <p className="truncate text-xs text-slate-400">{p.category} · {p.status}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] ${p.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
                    {p.published ? "Published" : "Draft"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <span className="font-mono text-xs text-slate-400">{p.views || 0} views</span>
                  <div className="flex items-center gap-1">
                    <a href={`/projects/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" title="Preview">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button type="button" onClick={() => handleTogglePublish(p)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-purple-300" title="Toggle publish">
                      {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button type="button" onClick={() => openEdit(p)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(p)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / Tablet Table (md+) */}
          <div className="glass-card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-white/[0.08] text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Visibility</th>
                  <th className="px-5 py-4">Views</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {projects.map((p) => (
                  <tr key={p._id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {p.coverImage?.url ? (
                          <img
                            src={resolveMediaUrl(p.coverImage.url)}
                            alt={p.title}
                            className="h-10 w-14 rounded-lg object-cover border border-white/10"
                          />
                        ) : (
                          <div className="flex h-10 w-14 items-center justify-center rounded-lg bg-purple-500/15 font-mono text-[10px] text-purple-300">
                            NO IMG
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-white">{p.title}</p>
                          <p className="text-xs text-slate-400">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-300">{p.category}</td>
                    <td className="px-5 py-4 text-slate-300">{p.status}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs ${
                          p.published
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {p.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">{p.views || 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/projects/${p.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                          title="Preview"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-purple-300"
                          title={p.published ? "Unpublish" : "Publish"}
                        >
                          {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Project" : "Add New Project"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Slug (optional)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-title"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Short Description</label>
            <input
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Full Description</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {["Full-Stack", "Frontend", "Backend", "Enterprise", "Other"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                {["Completed", "In Progress", "Planned"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Sort Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Technologies (comma-separated)</label>
            <input
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              placeholder="React.js, Node.js, Express.js, MongoDB"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Key Features (one per line)</label>
            <textarea
              rows={3}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">GitHub URL</label>
              <input
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Live Demo URL</label>
              <input
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>

          <ImageUploader
            label="Project Cover Image (Cloudinary)"
            folder="projects"
            value={form.coverImage}
            onChange={(asset) => setForm({ ...form, coverImage: asset })}
          />

          <div className="flex flex-wrap gap-6 pt-2 text-sm text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded accent-purple-500"
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="rounded accent-purple-500"
              />
              Published
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary !py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
