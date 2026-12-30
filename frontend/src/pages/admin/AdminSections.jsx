import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, RotateCcw, Save } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { useSite } from "../../context/SiteContext";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";

const DEFAULT_SECTIONS = [
  { key: "hero", label: "Hero Banner", title: "Nagendra Kumar", subtitle: "Full Stack Developer", enabled: true, order: 1 },
  { key: "aboutSkills", label: "About Me & Skills", title: "About Me", subtitle: "My Skills", enabled: true, order: 2 },
  { key: "featuredProjects", label: "Featured Projects", title: "Featured Projects", subtitle: "Some of my best work", enabled: true, order: 3 },
  { key: "featureStrip", label: "Education, Contact & CTA", title: "Have a Project in Mind?", subtitle: "Let's turn your idea into reality.", enabled: true, order: 4 },
];

export default function AdminSections() {
  const { refreshSite } = useSite();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Section Manager" });

  useEffect(() => {
    api
      .get("/settings/admin")
      .then((res) => {
        const list = res.data?.data?.sections;
        setSections(Array.isArray(list) && list.length ? [...list].sort((a, b) => a.order - b.order) : DEFAULT_SECTIONS);
      })
      .catch(() => setSections(DEFAULT_SECTIONS))
      .finally(() => setLoading(false));
  }, []);

  const move = (index, direction) => {
    const next = [...sections];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const updateField = (index, field, value) => {
    setSections((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings", { sections });
      await refreshSite();
      toast.success("Section layout published!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading sections..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Section Manager</h1>
          <p className="text-sm text-slate-400">
            Reorder, show/hide, and edit homepage section headings live.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSections(DEFAULT_SECTIONS)}
            className="btn-secondary !py-2 !px-4 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary !py-2 !px-4 text-xs"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Publish Layout
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section, idx) => (
          <div
            key={section.key}
            className={`glass-card p-5 transition ${!section.enabled ? "opacity-60" : ""}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 font-mono text-xs text-violet-300">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="font-display font-semibold text-white">{section.label}</h3>
                  <p className="font-mono text-[10px] text-slate-500">key: {section.key}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                  title="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                  title="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateField(idx, "enabled", !section.enabled)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    section.enabled
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {section.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {section.enabled ? "Visible" : "Hidden"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Title</label>
                <input
                  value={section.title}
                  onChange={(e) => updateField(idx, "title", e.target.value)}
                  className="input-field !py-2.5"
                />
              </div>
              <div>
                <label className="label-text">Subtitle</label>
                <input
                  value={section.subtitle}
                  onChange={(e) => updateField(idx, "subtitle", e.target.value)}
                  className="input-field !py-2.5"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
