import { useEffect, useState } from "react";
import { Check, Loader2, Palette, RotateCcw, Save, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { DEFAULT_THEME, GRADIENT_DIRECTIONS, THEME_PRESETS } from "../../lib/themes";
import { useSite } from "../../context/SiteContext";
import { useTheme } from "../../context/ThemeContext";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";

const DEFAULT_ANIMATIONS = {
  enabled: true,
  intensity: "normal",
  duration: 0.45,
  scrollReveal: true,
  hoverEffects: true,
  pageTransitions: true,
  backgroundEffects: true,
};

export default function AdminAppearance() {
  const { refreshSite } = useSite();
  const { updateTheme } = useTheme();
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [animations, setAnimations] = useState(DEFAULT_ANIMATIONS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Appearance & Animations" });

  useEffect(() => {
    api
      .get("/settings/admin")
      .then((res) => {
        const s = res.data?.data;
        if (s?.theme) setTheme({ ...DEFAULT_THEME, ...s.theme });
        if (s?.animations) setAnimations({ ...DEFAULT_ANIMATIONS, ...s.animations });
      })
      .finally(() => setLoading(false));
  }, []);

  const patchTheme = (partial) => {
    const next = { ...theme, ...partial };
    setTheme(next);
    updateTheme(next, false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings", { theme, animations });
      await refreshSite();
      toast.success("Appearance & animation settings published!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await api.put("/settings/draft", { theme, animations });
      toast.success("Saved as draft");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading appearance settings..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Appearance &amp; Animations</h1>
          <p className="text-sm text-slate-400">
            Customize global colours, gradients, and motion preferences stored in MongoDB.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              patchTheme(DEFAULT_THEME);
              setAnimations(DEFAULT_ANIMATIONS);
            }}
            className="btn-secondary !py-2 !px-4 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="btn-secondary !py-2 !px-4 text-xs"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary !py-2 !px-4 text-xs"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Publish Live
          </button>
        </div>
      </div>

      {/* Theme Presets & Colors */}
      <div className="glass-card space-y-6 p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-violet-400" />
          <h2 className="font-display text-lg font-bold text-white">Colour Theme &amp; Gradients</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEME_PRESETS.map((preset) => {
            const active = theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  patchTheme({
                    preset: preset.id,
                    primaryColor: preset.primaryColor,
                    secondaryColor: preset.secondaryColor,
                    accentColor: preset.accentColor,
                    gradientStart: preset.gradientStart,
                    gradientEnd: preset.gradientEnd,
                  })
                }
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                  active ? "border-white/40 bg-white/10 text-white" : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25"
                }`}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{ background: `linear-gradient(135deg, ${preset.gradientStart}, ${preset.gradientEnd})` }}
                >
                  {active && <Check className="h-3 w-3 text-white" />}
                </span>
                <span className="truncate">{preset.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["primaryColor", "Primary"],
            ["secondaryColor", "Secondary"],
            ["backgroundColor", "Background"],
            ["cardBackground", "Card Surface"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="label-text">{label}</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0a0a18] px-3 py-2">
                <input
                  type="color"
                  value={theme[key] || DEFAULT_THEME[key]}
                  onChange={(e) => patchTheme({ preset: "custom", [key]: e.target.value })}
                  className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={theme[key] || DEFAULT_THEME[key]}
                  onChange={(e) => patchTheme({ preset: "custom", [key]: e.target.value })}
                  className="w-full bg-transparent font-mono text-xs text-slate-200 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Gradient Direction</label>
            <select
              value={theme.gradientDirection || "90deg"}
              onChange={(e) => patchTheme({ gradientDirection: e.target.value })}
              className="input-field"
            >
              {GRADIENT_DIRECTIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">
              Glow Intensity ({Math.round((theme.gradientIntensity ?? 0.22) * 100)}%)
            </label>
            <input
              type="range"
              min={0}
              max={0.4}
              step={0.02}
              value={theme.gradientIntensity ?? 0.22}
              onChange={(e) => patchTheme({ gradientIntensity: Number(e.target.value) })}
              className="mt-3 w-full"
            />
          </div>
        </div>
      </div>

      {/* Animation Settings */}
      <div className="glass-card space-y-5 p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-lg font-bold text-white">Animation Controls</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Animation Intensity</label>
            <select
              value={animations.intensity}
              onChange={(e) => setAnimations({ ...animations, intensity: e.target.value })}
              className="input-field"
            >
              <option value="minimal">Minimal</option>
              <option value="normal">Normal</option>
              <option value="enhanced">Enhanced</option>
            </select>
          </div>
          <div>
            <label className="label-text">Base Duration ({animations.duration}s)</label>
            <input
              type="range"
              min={0.15}
              max={1.0}
              step={0.05}
              value={animations.duration}
              onChange={(e) => setAnimations({ ...animations, duration: Number(e.target.value) })}
              className="mt-3 w-full"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["enabled", "Enable Animations"],
            ["scrollReveal", "Scroll Reveal"],
            ["hoverEffects", "Hover Effects"],
            ["pageTransitions", "Page Transitions"],
            ["backgroundEffects", "Background Glow"],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-200"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={Boolean(animations[key])}
                onChange={(e) => setAnimations({ ...animations, [key]: e.target.checked })}
                className="h-4 w-4 rounded accent-violet-500"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
