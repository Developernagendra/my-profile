import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { splitCsv, splitLines } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";

const emptyExp = {
  role: "", company: "", employmentType: "Internship", location: "", startDate: "", endDate: "",
  current: false, description: "", highlights: "", technologies: "", order: 0, published: true,
};

const emptyEdu = {
  degree: "", institution: "", fieldOfStudy: "Computer Science", location: "",
  startYear: "", endYear: "", grade: "", description: "", coursework: "", order: 0, published: true,
};

export default function AdminExperienceEducation() {
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expModal, setExpModal] = useState(false);
  const [eduModal, setEduModal] = useState(false);
  const [editingExpId, setEditingExpId] = useState(null);
  const [editingEduId, setEditingEduId] = useState(null);
  const [expForm, setExpForm] = useState(emptyExp);
  const [eduForm, setEduForm] = useState(emptyEdu);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Experience & Education" });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [expRes, eduRes] = await Promise.all([
        api.get("/experience", { params: { scope: "all" } }),
        api.get("/education", { params: { scope: "all" } }),
      ]);
      setExperiences(expRes.data.data || []);
      setEducations(eduRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const saveExp = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...expForm,
      highlights: splitLines(expForm.highlights),
      technologies: splitCsv(expForm.technologies),
    };
    try {
      if (editingExpId) await api.put(`/experience/${editingExpId}`, payload);
      else await api.post("/experience", payload);
      toast.success("Experience saved");
      setExpModal(false);
      fetchAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const saveEdu = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...eduForm, coursework: splitCsv(eduForm.coursework) };
    try {
      if (editingEduId) await api.put(`/education/${editingEduId}`, payload);
      else await api.post("/education", payload);
      toast.success("Education saved");
      setEduModal(false);
      fetchAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteExp = async (id) => {
    if (!window.confirm("Delete this experience entry?")) return;
    await api.delete(`/experience/${id}`);
    toast.success("Deleted");
    fetchAll();
  };

  const deleteEdu = async (id) => {
    if (!window.confirm("Delete this education entry?")) return;
    await api.delete(`/education/${id}`);
    toast.success("Deleted");
    fetchAll();
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-10">
      {/* Experience */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Experience</h1>
            <p className="text-sm text-slate-400">Manage internships and employment roles.</p>
          </div>
          <button
            type="button"
            onClick={() => { setEditingExpId(null); setExpForm(emptyExp); setExpModal(true); }}
            className="btn-primary !py-2 !px-4 text-xs"
          >
            <Plus className="h-4 w-4" /> Add Experience
          </button>
        </div>
        <div className="grid gap-4">
          {experiences.map((exp) => (
            <div key={exp._id} className="glass-card flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">{exp.role}</h3>
                <p className="text-sm text-blue-300">{exp.company} · {exp.employmentType}</p>
                <p className="mt-2 max-w-3xl text-xs text-slate-400">{exp.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingExpId(exp._id);
                    setExpForm({
                      ...exp,
                      highlights: (exp.highlights || []).join("\n"),
                      technologies: (exp.technologies || []).join(", "),
                    });
                    setExpModal(true);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteExp(exp._id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Education</h2>
            <p className="text-sm text-slate-400">Manage degrees and academic details.</p>
          </div>
          <button
            type="button"
            onClick={() => { setEditingEduId(null); setEduForm(emptyEdu); setEduModal(true); }}
            className="btn-primary !py-2 !px-4 text-xs"
          >
            <Plus className="h-4 w-4" /> Add Education
          </button>
        </div>
        <div className="grid gap-4">
          {educations.map((edu) => (
            <div key={edu._id} className="glass-card flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">{edu.degree}</h3>
                <p className="text-sm text-purple-300">
                  {edu.institution || edu.fieldOfStudy} {edu.endYear ? `· ${edu.endYear}` : ""}
                </p>
                <p className="mt-2 max-w-3xl text-xs text-slate-400">{edu.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingEduId(edu._id);
                    setEduForm({ ...edu, coursework: (edu.coursework || []).join(", ") });
                    setEduModal(true);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteEdu(edu._id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experience Modal */}
      <Modal open={expModal} onClose={() => setExpModal(false)} title={editingExpId ? "Edit Experience" : "Add Experience"}>
        <form onSubmit={saveExp} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Role</label>
              <input required value={expForm.role} onChange={(e) => setExpForm({ ...expForm, role: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Company</label>
              <input required value={expForm.company} onChange={(e) => setExpForm({ ...expForm, company: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Type</label>
              <select value={expForm.employmentType} onChange={(e) => setExpForm({ ...expForm, employmentType: e.target.value })} className="input-field">
                {["Internship", "Full-Time", "Part-Time", "Contract", "Freelance"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Start Date</label>
              <input value={expForm.startDate} onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })} placeholder="e.g. Jan 2024" className="input-field" />
            </div>
            <div>
              <label className="label-text">End Date</label>
              <input value={expForm.endDate} onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })} placeholder="e.g. Jun 2024" className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Highlights (one per line)</label>
            <textarea rows={3} value={expForm.highlights} onChange={(e) => setExpForm({ ...expForm, highlights: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Technologies (comma-separated)</label>
            <input value={expForm.technologies} onChange={(e) => setExpForm({ ...expForm, technologies: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setExpModal(false)} className="btn-secondary !py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Education Modal */}
      <Modal open={eduModal} onClose={() => setEduModal(false)} title={editingEduId ? "Edit Education" : "Add Education"}>
        <form onSubmit={saveEdu} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Degree</label>
              <input required value={eduForm.degree} onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Institution</label>
              <input value={eduForm.institution} onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Start Year</label>
              <input value={eduForm.startYear} onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">End Year</label>
              <input value={eduForm.endYear} onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Grade / CGPA</label>
              <input value={eduForm.grade} onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} value={eduForm.description} onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Coursework (comma-separated)</label>
            <input value={eduForm.coursework} onChange={(e) => setEduForm({ ...eduForm, coursework: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button type="button" onClick={() => setEduModal(false)} className="btn-secondary !py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
