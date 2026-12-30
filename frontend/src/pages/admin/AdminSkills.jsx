import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";

const categories = ["Frontend", "Backend", "Database", "Languages", "Tools & APIs", "Other"];
const emptyForm = { name: "", category: "Frontend", description: "", order: 0, published: true };

export default function AdminSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Manage Skills" });

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/skills", { params: { scope: "all" } });
      setSkills(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditingId(s._id);
    setForm({
      name: s.name,
      category: s.category,
      description: s.description || "",
      order: s.order || 0,
      published: Boolean(s.published),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/skills/${editingId}`, form);
        toast.success("Skill updated");
      } else {
        await api.post("/skills", form);
        toast.success("Skill added");
      }
      setModalOpen(false);
      fetchSkills();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete skill "${s.name}"?`)) return;
    try {
      await api.delete(`/skills/${s._id}`);
      toast.success("Skill deleted");
      fetchSkills();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Skills Management</h1>
          <p className="text-sm text-slate-400">Organize technical skills by category.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary !py-2.5 !px-4 text-xs">
          <Plus className="h-4 w-4" /> Add Skill
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => (
            <div key={s._id} className="glass-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-white">{s.name}</h3>
                  <span className="shrink-0 rounded-full border border-violet-500/25 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] text-violet-200">
                    {s.category}
                  </span>
                </div>
                {s.description && <p className="mt-2 text-xs leading-relaxed text-slate-400">{s.description}</p>}
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                  aria-label="Edit skill"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  aria-label="Delete skill"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Skill" : "Add Skill"} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Skill Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Sort Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary !py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Skill
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
