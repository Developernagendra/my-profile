import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Eye, User } from "lucide-react";
import { api, resolveMediaUrl } from "../lib/api";
import { formatDate } from "../lib/utils";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { Loader } from "../components/common/Loader";
import { PageTransition } from "../components/animations/PageTransition";

const renderSimpleMarkdown = (text = "") => {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-3" />;
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-6 mb-2 font-display text-xl font-bold text-white">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-8 mb-3 font-display text-2xl font-bold text-white">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
      const content = trimmed.replace(/^(-\s|\d+\.\s)/, "");
      return (
        <li key={i} className="ml-5 list-disc text-slate-300 leading-relaxed mb-1">
          {content.replace(/\*\*(.*?)\*\*/g, "$1")}
        </li>
      );
    }
    return (
      <p key={i} className="leading-relaxed text-slate-300">
        {trimmed.replace(/`([^`]+)`/g, "$1").replace(/\*\*(.*?)\*\*/g, "$1")}
      </p>
    );
  });
};

export default function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: post?.title || "Article",
    description: post?.excerpt,
    ogImage: post?.coverImage?.url,
  });

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then((res) => setPost(res.data?.data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader text="Loading article..." />;

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Article Not Found</h1>
        <Link to="/blog" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-purple-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>

        <div className="mt-8 glass-card overflow-hidden">
          {post.coverImage?.url && (
            <img
              src={resolveMediaUrl(post.coverImage.url)}
              alt={post.title}
              className="max-h-[400px] w-full object-cover"
            />
          )}

          <div className="p-6 sm:p-10">
            <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-xs text-purple-200">
              {post.category}
            </span>

            <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
              {post.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-5 border-b border-white/[0.08] pb-6 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-purple-400" /> {post.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-400" />
                {formatDate(post.publishedAt || post.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                {post.readingTime || 3} min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" /> {post.views || 0} views
              </span>
            </div>

            <div className="mt-8 space-y-2">{renderSimpleMarkdown(post.content)}</div>

            {(post.tags || []).length > 0 && (
              <div className="mt-10 flex flex-wrap gap-2 border-t border-white/[0.08] pt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
