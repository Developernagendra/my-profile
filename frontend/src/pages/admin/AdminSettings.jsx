import { useEffect, useState } from "react";
import { Loader2, Save, Palette, Check } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { splitCsv } from "../../lib/utils";
import { DEFAULT_THEME, GRADIENT_DIRECTIONS, THEME_PRESETS } from "../../lib/themes";
import { useSite } from "../../context/SiteContext";
import { useTheme } from "../../context/ThemeContext";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { ImageUploader } from "../../components/common/ImageUploader";

export default function AdminSettings() {
  const { refreshSite } = useSite();
  const { updateTheme } = useTheme();
  const [form, setForm] = useState(null);
  const [keywordsText, setKeywordsText] = useState("");
  const [saving, setSaving] = useState(false);

  useDocumentMeta({ title: "Site Settings" });

  useEffect(() => {
    api
      .get("/settings")
      .then((res) => {
        const s = res.data?.data;
        setForm(s);
        setKeywordsText((s?.seo?.keywords || []).join(", "));
      })
      .catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  if (!form) return <Loader text="Loading site settings..." />;

  const updateSection = (section, key, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/settings", {
        profile: form.profile,
        hero: form.hero,
        socials: form.socials,
        theme: form.theme || DEFAULT_THEME,
        seo: { ...form.seo, keywords: splitCsv(keywordsText) },
      });
      if (form.theme) updateTheme(form.theme, false);
      await refreshSite();
      toast.success("Site settings saved!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Website Settings</h1>
          <p className="text-sm text-slate-400">
            Update profile info, avatar, hero section, resume, social links, and SEO.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary !py-2.5">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save All Changes
        </button>
      </div>

      {/* Profile */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">Profile Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input value={form.profile?.name || ""} onChange={(e) => updateSection("profile", "name", e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Role</label>
            <input value={form.profile?.role || ""} onChange={(e) => updateSection("profile", "role", e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Public Email</label>
            <input value={form.profile?.email || ""} onChange={(e) => updateSection("profile", "email", e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Location</label>
            <input value={form.profile?.location || ""} onChange={(e) => updateSection("profile", "location", e.target.value)} className="input-field" />
          </div>
        </div>
        <div>
          <label className="label-text">Availability Badge</label>
          <input value={form.profile?.availability || ""} onChange={(e) => updateSection("profile", "availability", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Headline</label>
          <input value={form.profile?.headline || ""} onChange={(e) => updateSection("profile", "headline", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Bio</label>
          <textarea rows={3} value={form.profile?.bio || ""} onChange={(e) => updateSection("profile", "bio", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Detailed About Text</label>
          <textarea rows={4} value={form.profile?.aboutDetails || ""} onChange={(e) => updateSection("profile", "aboutDetails", e.target.value)} className="input-field" />
        </div>

        <div className="grid gap-6 pt-2 sm:grid-cols-2">
          <ImageUploader
            label="Profile Picture (Cloudinary)"
            folder="profile"
            value={form.profile?.avatar}
            onChange={(asset) => updateSection("profile", "avatar", asset)}
          />
          <ImageUploader
            label="Upload Resume PDF/DOCX"
            endpoint="/uploads/resume"
            accept=".pdf,.doc,.docx"
            isResume
            value={form.profile?.resume}
            onChange={(asset) => updateSection("profile", "resume", asset)}
          />
        </div>
      </div>

      {/* Hero Section */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">Hero Section Content</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Badge</label>
            <input value={form.hero?.badge || ""} onChange={(e) => updateSection("hero", "badge", e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Greeting</label>
            <input value={form.hero?.greeting || ""} onChange={(e) => updateSection("hero", "greeting", e.target.value)} className="input-field" />
          </div>
        </div>
        <div>
          <label className="label-text">Hero Title</label>
          <input value={form.hero?.title || ""} onChange={(e) => updateSection("hero", "title", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Hero Subtitle</label>
          <textarea rows={2} value={form.hero?.subtitle || ""} onChange={(e) => updateSection("hero", "subtitle", e.target.value)} className="input-field" />
        </div>
      </div>

      {/* Socials */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">Social Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">GitHub URL</label>
            <input value={form.socials?.github || ""} onChange={(e) => updateSection("socials", "github", e.target.value)} placeholder="https://github.com/..." className="input-field" />
          </div>
          <div>
            <label className="label-text">LinkedIn URL</label>
            <input value={form.socials?.linkedin || ""} onChange={(e) => updateSection("socials", "linkedin", e.target.value)} placeholder="https://linkedin.com/in/..." className="input-field" />
          </div>
          <div>
            <label className="label-text">Twitter / X URL</label>
            <input value={form.socials?.twitter || ""} onChange={(e) => updateSection("socials", "twitter", e.target.value)} placeholder="https://x.com/..." className="input-field" />
          </div>
          <div>
            <label className="label-text">Contact Email</label>
            <input value={form.socials?.email || ""} onChange={(e) => updateSection("socials", "email", e.target.value)} placeholder="you@example.com" className="input-field" />
          </div>
        </div>
      </div>

      {/* Default Website Theme (Stored in MongoDB) */}
      <div className="glass-card space-y-5 p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5" style={{ color: "var(--primary-color)" }} />
          <div>
            <h2 className="font-display text-lg font-bold text-white">Default Website Theme</h2>
            <p className="text-xs text-zinc-400">
              Saved in MongoDB as the default theme for all visitors.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {THEME_PRESETS.map((preset) => {
            const active = (form.theme?.preset || "purple-blue") === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  const nextTheme = {
                    ...(form.theme || DEFAULT_THEME),
                    preset: preset.id,
                    primaryColor: preset.primaryColor,
                    secondaryColor: preset.secondaryColor,
                    accentColor: preset.accentColor,
                    gradientStart: preset.gradientStart,
                    gradientEnd: preset.gradientEnd,
                  };
                  setForm((prev) => ({ ...prev, theme: nextTheme }));
                  updateTheme(nextTheme, false);
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border-white/40 bg-white/[0.08] text-white"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/[0.2]"
                }`}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${preset.gradientStart}, ${preset.gradientEnd})`,
                  }}
                >
                  {active && <Check className="h-3 w-3 text-white" />}
                </span>
                <span className="truncate">{preset.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["primaryColor", "Primary Color"],
            ["secondaryColor", "Secondary Color"],
            ["backgroundColor", "Background Color"],
            ["cardBackground", "Card Color"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="label-text">{label}</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0a0a12] px-3 py-2">
                <input
                  type="color"
                  value={form.theme?.[key] || DEFAULT_THEME[key]}
                  onChange={(e) => {
                    const nextTheme = { ...(form.theme || DEFAULT_THEME), preset: "custom", [key]: e.target.value };
                    if (key === "primaryColor") {
                      nextTheme.gradientStart = e.target.value;
                      nextTheme.accentColor = e.target.value;
                    }
                    if (key === "secondaryColor") nextTheme.gradientEnd = e.target.value;
                    setForm((prev) => ({ ...prev, theme: nextTheme }));
                    updateTheme(nextTheme, false);
                  }}
                  className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={form.theme?.[key] || DEFAULT_THEME[key]}
                  onChange={(e) => {
                    const nextTheme = { ...(form.theme || DEFAULT_THEME), preset: "custom", [key]: e.target.value };
                    setForm((prev) => ({ ...prev, theme: nextTheme }));
                  }}
                  className="w-full bg-transparent font-mono text-xs text-zinc-200 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Gradient Direction</label>
            <select
              value={form.theme?.gradientDirection || "135deg"}
              onChange={(e) => {
                const nextTheme = { ...(form.theme || DEFAULT_THEME), gradientDirection: e.target.value };
                setForm((prev) => ({ ...prev, theme: nextTheme }));
                updateTheme(nextTheme, false);
              }}
              className="input-field"
            >
              {GRADIENT_DIRECTIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">
              Gradient Intensity ({Math.round(((form.theme?.gradientIntensity ?? 0.18) * 100))}%)
            </label>
            <input
              type="range"
              min={0}
              max={0.4}
              step={0.02}
              value={form.theme?.gradientIntensity ?? 0.18}
              onChange={(e) => {
                const nextTheme = { ...(form.theme || DEFAULT_THEME), gradientIntensity: Number(e.target.value) };
                setForm((prev) => ({ ...prev, theme: nextTheme }));
                updateTheme(nextTheme, false);
              }}
              className="mt-3 w-full"
              style={{ accentColor: form.theme?.primaryColor || "#8b5cf6" }}
            />
          </div>
        </div>
      </div>

      {/* SEO */}
      <div className="glass-card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-white">SEO Configuration</h2>
        <div>
          <label className="label-text">Site Title</label>
          <input value={form.seo?.siteTitle || ""} onChange={(e) => updateSection("seo", "siteTitle", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Meta Description</label>
          <textarea rows={2} value={form.seo?.metaDescription || ""} onChange={(e) => updateSection("seo", "metaDescription", e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label-text">Keywords (comma-separated)</label>
          <input value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} className="input-field" />
        </div>
      </div>
    </form>
  );
}
