import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { PageTransition } from "../components/animations/PageTransition";

export default function NotFound() {
  useDocumentMeta({ title: "404 Not Found" });

  return (
    <PageTransition>
      <section className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-purple-400">Error 404</p>
        <h1 className="mt-3 font-display text-7xl font-bold text-gradient sm:text-9xl">404</h1>
        <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          Page not found
        </h2>
        <p className="mt-3 max-w-md text-sm text-slate-400">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="btn-primary mt-8">
          <ArrowLeft className="h-4 w-4" /> Return Home
        </Link>
      </section>
    </PageTransition>
  );
}
