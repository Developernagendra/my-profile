import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { splitCsv, splitLines } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";

const emptyForm = {
  title: "", shortDescription: "", description: "", icon: "Code2",
  features: "", technologies: "", order: 0, published: true,
};

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Manage Services" });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/services", { params: { scope: "all" } });
      setServices(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      features: splitLines(form.features),
      technologies: splitCsv(form.technologies),
    };
    try {
      if (editingId) await api.put(`/services/${editingId}`, payload);
      else await api.post("/services", payload);
      toast.success("Service saved");
      setModalOpen(false);
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    await api.delete(`/services/${id}`);
    toast.success("Deleted");
    fetchServices();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Services</h1>
          <p className="text-sm text-slate-400">Manage service offerings shown on the portfolio.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="btn-primary !py-2 !px-4 text-xs"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((s) => (
            <div key={s._id} className="glass-card flex flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{s.shortDescription}</p>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(s._id);
                    setForm({
                      ...s,
                      features: (s.features || []).join("\n"),
                      technologies: (s.technologies || []).join(", "),
                    });
                    setModalOpen(true);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s._id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Service" : "Add Service"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Icon</label>
              <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="input-field">
                {["Code2", "Layers", "MonitorSmartphone", "Server", "Database", "Wrench"].map((ic) => <option key={ic}>{ic}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Short Description</label>
            <input required value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Detailed Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Features (one per line)</label>
            <textarea rows={3} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Technologies (comma-separated)</label>
            <input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary !py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
