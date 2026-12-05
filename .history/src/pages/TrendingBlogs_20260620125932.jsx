import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { LoadingState, ErrorState, EmptyState } from "../components/PageStates";
import { getTrendingBlogs } from "../api/blogs";

export default function TrendingBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = () => {
    setStatus("loading");
    getTrendingBlogs()
      .then(({ data }) => {
        setBlogs(data.items || data.blogs || data || []);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
  }, []);

  return (
    <AppLayout eyebrow="What's Hot" title="Trending right now">
      {status === "loading" && <LoadingState label="Finding what's trending…" />}
      {status === "error" && (
        <ErrorState message="Couldn't load trending posts." onRetry={load} />
      )}
      {status === "ready" && blogs.length === 0 && (
        <EmptyState title="No trending posts yet" subtitle="Check back soon." />
      )}
      {status === "ready" && blogs.length > 0 && (
        <ol className="space-y-3">
          {blogs.map((blog, i) => (
            <li key={blog.id || blog.slug}>
              <Link
                to={`/blogs/${blog.slug || blog.id}`}
                className="flex items-baseline gap-4 border-b border-rule py-4 hover:bg-paperDark/40 -mx-2 px-2 transition-colors"
              >
                <span className="font-display text-2xl text-gold w-8 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-lg text-ink leading-snug">
                    {blog.title}
                  </h3>
                  <p className="font-sans text-xs text-inkSoft/70 mt-1">
                    {blog.likesCount ?? blog.likes ?? 0} likes
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </AppLayout>
  );
}
