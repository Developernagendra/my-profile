import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock, Search, Calendar } from "lucide-react";
import { api, resolveMediaUrl } from "../lib/api";
import { formatDate } from "../lib/utils";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { SectionHeader } from "../components/common/SectionHeader";
import { Loader } from "../components/common/Loader";
import { EmptyState } from "../components/common/EmptyState";
import { Pagination } from "../components/common/Pagination";
import { ScrollReveal } from "../components/animations/ScrollReveal";
import { PageTransition } from "../components/animations/PageTransition";

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: "Blog",
    description: "Technical articles and engineering notes by Nagendra Kumar Sharma.",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get("/blogs", {
          params: {
            page,
            limit: 6,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        })
        .then((res) => {
          setPosts(res.data?.data || []);
          if (res.data?.meta) setMeta(res.data.meta);
        })
        .catch(() => setPosts([]))
        .finally(() => setLoading(false));
    }, 220);

    return () => clearTimeout(timer);
  }, [page, search]);

  return (
    <PageTransition>
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Articles & Notes"
          title="Engineering"
          highlight="Blog"
          subtitle="Insights on MERN stack architecture, backend APIs, Java, and modern web engineering."
        />

        <div className="mx-auto mb-10 max-w-md relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search articles, topics, tags..."
            className="input-field !pl-10"
          />
        </div>

        {loading ? (
          <Loader text="Loading articles..." />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No articles found"
            description="New blog posts published from the Admin Dashboard will appear here."
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, idx) => (
                <ScrollReveal key={post._id} delay={idx * 0.06}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="surface-card-hover group flex h-full flex-col overflow-hidden"
                  >
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-blue-900/35 via-charcoal-900 to-purple-900/35">
                      {post.coverImage?.url ? (
                        <img
                          src={resolveMediaUrl(post.coverImage.url)}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-6 text-center">
                          <BookOpen className="h-10 w-10 text-purple-400/70" />
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] text-purple-200 backdrop-blur-md">
                        {post.category}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center gap-4 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(post.publishedAt || post.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {post.readingTime || 3} min read
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-xl font-bold text-white transition group-hover:text-purple-300">
                        {post.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto pt-5 flex items-center gap-1 text-xs font-medium text-purple-300">
                        Read Article <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>

            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </section>
    </PageTransition>
  );
}
