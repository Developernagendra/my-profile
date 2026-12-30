import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Plus, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { useSite } from "../../context/SiteContext";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";

const DEFAULT_NAV = [
  { label: "Home", to: "/", enabled: true, order: 1 },
  { label: "About", to: "/about", enabled: true, order: 2 },
  { label: "Projects", to: "/projects", enabled: true, order: 3 },
  { label: "Skills", to: "/skills", enabled: true, order: 4 },
  { label: "Experience", to: "/experience", enabled: true, order: 5 },
  { label: "Contact", to: "/contact", enabled: true, order: 6 },
];

export default function AdminNavigation() {
  const { refreshSite } = useSite();
  const [navigation, setNavigation] = useState([]);
  const [branding, setBranding] = useState({ siteName: "Code with Nagendra", logoPrefix: "Code with", logoAccent: "Nagendra", maintenanceMode: false });
  const [footer, setFooter] = useState({ copyrightText: "Code with Nagendra. All Rights Reserved.", builtWithText: "React.js", showLinks: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Navigation & Footer" });

  useEffect(() => {
    api
      .get("/settings/admin")
      .then((res) => {
        const s = res.data?.data;
        setNavigation(Array.isArray(s?.navigation) && s.navigation.length ? [...s.navigation].sort((a, b) => a.order - b.order) : DEFAULT_NAV);
        if (s?.branding) setBranding((prev) => ({ ...prev, ...s.branding }));
        if (s?.footer) setFooter((prev) => ({ ...prev, ...s.footer }));
      })
      .finally(() => setLoading(false));
  }, []);

  const move = (idx, dir) => {
    const next = [...navigation];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setNavigation(next.map((item, i) => ({ ...item, order: i + 1 })));
  };

  const addItem = () => {
    setNavigation((prev) => [...prev, { label: "New Link", to: "/", enabled: true, order: prev.length + 1 }]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings", { navigation, branding, footer });
      await refreshSite();
      toast.success("Navigation, branding & footer published!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading navigation settings..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Navigation, Branding &amp; Footer</h1>
          <p className="text-sm text-slate-400">Manage navbar links, site branding, and footer text live.</p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary !py-2 !px-5 text-xs">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Publish Changes
        </button>
      </div>

      {/* Branding */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">Branding</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Logo Prefix</label>
            <input value={branding.logoPrefix || ""} onChange={(e) => setBranding({ ...branding, logoPrefix: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Logo Highlight</label>
            <input value={branding.logoAccent || ""} onChange={(e) => setBranding({ ...branding, logoAccent: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Website Name</label>
            <input value={branding.siteName || ""} onChange={(e) => setBranding({ ...branding, siteName: e.target.value })} className="input-field" />
          </div>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={Boolean(branding.maintenanceMode)}
            onChange={(e) => setBranding({ ...branding, maintenanceMode: e.target.checked })}
            className="h-4 w-4 rounded accent-violet-500"
          />
          Enable Maintenance Mode Banner
        </label>
      </div>

      {/* Navbar Links */}
      <div className="glass-card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Navbar Links</h2>
          <button type="button" onClick={addItem} className="btn-secondary !py-2 !px-3.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Link
          </button>
        </div>

        <div className="space-y-3">
          {navigation.map((item, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <input
                value={item.label}
                onChange={(e) => setNavigation((prev) => prev.map((n, i) => (i === idx ? { ...n, label: e.target.value } : n)))}
                className="input-field !py-2 w-full sm:w-40"
                placeholder="Label"
              />
              <input
                value={item.to}
                onChange={(e) => setNavigation((prev) => prev.map((n, i) => (i === idx ? { ...n, to: e.target.value } : n)))}
                className="input-field !py-2 flex-1 min-w-[140px]"
                placeholder="/path"
              />
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === navigation.length - 1} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setNavigation((prev) => prev.map((n, i) => (i === idx ? { ...n, enabled: !n.enabled } : n)))}
                  className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
                >
                  {item.enabled ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-amber-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => setNavigation((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">Footer Content</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Copyright Text</label>
            <input value={footer.copyrightText || ""} onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Built With Label</label>
            <input value={footer.builtWithText || ""} onChange={(e) => setFooter({ ...footer, builtWithText: e.target.value })} className="input-field" />
          </div>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={Boolean(footer.showLinks)}
            onChange={(e) => setFooter({ ...footer, showLinks: e.target.checked })}
            className="h-4 w-4 rounded accent-violet-500"
          />
          Show quick links in footer
        </label>
      </div>
    </div>
  );
}
