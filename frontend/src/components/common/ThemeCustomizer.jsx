import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, RotateCcw, X, Check } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { GRADIENT_DIRECTIONS } from "../../lib/themes";

const isValidHex = (val) => /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val);

function ColorInput({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-black/30 px-3 py-2">
      <span className="text-xs text-zinc-300">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            if (isValidHex(v) || v.length <= 7) onChange(v);
          }}
          className="w-[74px] bg-transparent text-right font-mono text-[11px] uppercase text-zinc-200 focus:outline-none"
          aria-label={`${label} hex code`}
        />
        <input
          type="color"
          value={isValidHex(value) ? value : "#8b5cf6"}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-6 cursor-pointer rounded-md border-0 bg-transparent p-0"
          aria-label={`${label} color picker`}
        />
      </div>
    </div>
  );
}

export const ThemeCustomizer = () => {
  const [open, setOpen] = useState(false);
  const { theme, updateTheme, selectPreset, resetTheme, presets } = useTheme();

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-[330px] overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0c0c14]/95 p-5 shadow-2xl backdrop-blur-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Theme Customizer</h3>
                <p className="text-[11px] text-zinc-400">Live preview · Saved locally</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
                aria-label="Close theme customizer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 8 Preset Themes */}
            <div className="mb-5">
              <p className="label-text !mb-2.5">Gradient Presets</p>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => {
                  const active = theme.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset.id)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-medium transition ${
                        active
                          ? "border-white/40 bg-white/[0.09] text-white"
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
            </div>

            {/* Custom HEX Colors */}
            <div className="mb-5 space-y-2">
              <p className="label-text !mb-2">Custom Colors (HEX)</p>
              <ColorInput
                label="Primary"
                value={theme.primaryColor}
                onChange={(val) =>
                  updateTheme({
                    preset: "custom",
                    primaryColor: val,
                    gradientStart: val,
                    accentColor: val,
                  })
                }
              />
              <ColorInput
                label="Secondary"
                value={theme.secondaryColor}
                onChange={(val) =>
                  updateTheme({
                    preset: "custom",
                    secondaryColor: val,
                    gradientEnd: val,
                  })
                }
              />
              <ColorInput
                label="Background"
                value={theme.backgroundColor}
                onChange={(val) => updateTheme({ backgroundColor: val })}
              />
              <ColorInput
                label="Card Surface"
                value={theme.cardBackground}
                onChange={(val) => updateTheme({ cardBackground: val })}
              />
            </div>

            {/* Gradient Direction */}
            <div className="mb-5">
              <p className="label-text !mb-2">Gradient Direction</p>
              <div className="grid grid-cols-2 gap-1.5">
                {GRADIENT_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.value}
                    type="button"
                    onClick={() => updateTheme({ gradientDirection: dir.value })}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] transition ${
                      theme.gradientDirection === dir.value
                        ? "border-white/35 bg-white/[0.1] text-white"
                        : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gradient Intensity */}
            <div className="mb-5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="label-text !mb-0">Ambient Intensity</span>
                <span className="font-mono text-[11px] text-zinc-400">
                  {Math.round((theme.gradientIntensity ?? 0.18) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.4}
                step={0.02}
                value={theme.gradientIntensity ?? 0.18}
                onChange={(e) => updateTheme({ gradientIntensity: Number(e.target.value) })}
                className="w-full"
                style={{ accentColor: theme.primaryColor }}
              />
            </div>

            <button
              type="button"
              onClick={resetTheme}
              className="btn-secondary w-full !py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Site Default
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Trigger */}
      <div className="flex justify-end">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white shadow-xl"
          style={{ background: "var(--theme-gradient)" }}
          aria-label="Open Theme Customizer"
          title="Customize Theme"
        >
          {open ? <X className="h-5 w-5" /> : <Palette className="h-5 w-5" />}
        </motion.button>
      </div>
    </div>
  );
};
