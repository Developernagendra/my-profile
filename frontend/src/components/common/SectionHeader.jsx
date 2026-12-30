import { ScrollReveal } from "../animations/ScrollReveal";

export const SectionHeader = ({ badge, title, highlight, subtitle, align = "center" }) => {
  const centered = align === "center";
  return (
    <ScrollReveal className={`mb-12 ${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {badge && <span className="pill-badge mb-4">{badge}</span>}
      <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
        {title}{" "}
        {highlight && <span className="text-gradient-vivid">{highlight}</span>}
      </h1>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-zinc-400">
          {subtitle}
        </p>
      )}
    </ScrollReveal>
  );
};
