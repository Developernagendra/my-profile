import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { formatDate, splitCsv } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";
import { ImageUploader } from "../../components/common/ImageUploader";

const emptyForm = {
  title: "", slug: "", excerpt: "", content: "", category: "Engineering",
  tags: "", published: false, coverImage: { url: "", publicId: "" },
};

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Manage Blog Posts" });

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/blogs", { params: { scope: "all", limit: 50 } });
      setBlogs(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, tags: splitCsv(form.tags) };
    try {
      if (editingId) await api.put(`/blogs/${editingId}`, payload);
      else await api.post("/blogs", payload);
      toast.success(editingId ? "Post updated" : "Post created");
      setModalOpen(false);
      fetchBlogs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (b) => {
    try {
      await api.patch(`/blogs/${b._id}/publish`);
      toast.success(b.published ? "Post unpublished" : "Post published");
      fetchBlogs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`Delete post "${b.title}"?`)) return;
    await api.delete(`/blogs/${b._id}`);
    toast.success("Post deleted");
    fetchBlogs();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Blog Management</h1>
          <p className="text-sm text-slate-400">Write, edit, publish, and upload cover images for articles.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="btn-primary !py-2.5 !px-4 text-xs"
        >
          <Plus className="h-4 w-4" /> New Post
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          {/* Mobile Cards (< md) */}
          <div className="space-y-4 md:hidden">
            {blogs.map((b) => (
              <div key={b._id} className="glass-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-white">{b.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">{b.category} · {formatDate(b.publishedAt || b.createdAt)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] ${b.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
                    {b.published ? "Published" : "Draft"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <span className="font-mono text-xs text-slate-400">{b.views || 0} views</span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => handleToggle(b)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-purple-300">
                      {b.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(b._id);
                        setForm({
                          title: b.title, slug: b.slug, excerpt: b.excerpt, content: b.content,
                          category: b.category, tags: (b.tags || []).join(", "),
                          published: Boolean(b.published), coverImage: b.coverImage || { url: "", publicId: "" },
                        });
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(b)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / Tablet Table (md+) */}
          <div className="glass-card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-white/[0.08] text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Views</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {blogs.map((b) => (
                  <tr key={b._id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-medium text-white">{b.title}</td>
                    <td className="px-5 py-4 text-slate-300">{b.category}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs ${
                          b.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {b.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">{formatDate(b.publishedAt || b.createdAt)}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">{b.views || 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(b)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-purple-300"
                        >
                          {b.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(b._id);
                            setForm({
                              title: b.title,
                              slug: b.slug,
                              excerpt: b.excerpt,
                              content: b.content,
                              category: b.category,
                              tags: (b.tags || []).join(", "),
                              published: Boolean(b.published),
                              coverImage: b.coverImage || { url: "", publicId: "" },
                            });
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Blog Post" : "Create Blog Post"} size="xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Category</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Excerpt</label>
            <input required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Content (Markdown supported: ##, ###, - list)</label>
            <textarea required rows={10} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field font-mono text-xs" />
          </div>
          <div>
            <label className="label-text">Tags (comma-separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="MERN, React, Node.js" className="input-field" />
          </div>
          <ImageUploader
            label="Cover Image (Cloudinary)"
            folder="blogs"
            value={form.coverImage}
            onChange={(asset) => setForm({ ...form, coverImage: asset })}
          />
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="rounded accent-purple-500"
            />
            Publish immediately
          </label>
          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary !py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Update Post" : "Create Post"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
