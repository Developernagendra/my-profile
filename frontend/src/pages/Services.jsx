import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  Layers,
  MonitorSmartphone,
  Server,
  Wrench,
} from "lucide-react";
import { api } from "../lib/api";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

const iconMap = { Layers, MonitorSmartphone, Server, Database, Code2, Wrench };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: "Services",
    description: "Full-stack development, MERN stack, frontend, backend API, database, and optimization services.",
  });

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data?.data || []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Services"
          title="What I"
          highlight="Offer"
          subtitle="Structured full-stack web solutions powered by modern JavaScript and Java ecosystems."
        />

        {loading ? (
          <Loader text="Loading services..." />
        ) : services.length === 0 ? (
          <EmptyState icon={Wrench} title="No services listed yet" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => {
              const Icon = iconMap[service.icon] || Code2;
              return (
                <ScrollReveal key={service._id} delay={idx * 0.04}>
                  <div className="surface-card-hover flex h-full flex-col p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-purple-500/10 text-purple-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="mt-4 text-lg font-semibold text-zinc-100">{service.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {service.shortDescription}
                    </p>

                    {(service.features || []).length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {service.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-400" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}

                    {(service.technologies || []).length > 0 && (
                      <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                        {service.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link to="/contact" className="btn-primary">
            Discuss a Project <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
