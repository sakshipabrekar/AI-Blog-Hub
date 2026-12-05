import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { LoadingState, ErrorState, EmptyState } from "../components/PageStates";
import { getBlogs } from "../api/blogs";

export default function BlogFeed() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | error | ready

  const load = () => {
    setStatus("loading");
    getBlogs()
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
    <AppLayout eyebrow="The Feed" title="Latest from writers you follow">
      {status === "loading" && <LoadingState label="Loading the feed…" />}
      {status === "error" && (
        <ErrorState message="We couldn't load the feed. Check your connection and try again." onRetry={load} />
      )}
      {status === "ready" && blogs.length === 0 && (
        <EmptyState
          title="Nothing here yet"
          subtitle="Follow some writers, or publish your first post to start the feed."
          action={
            <Link to="/blogs/new" className="btn-primary inline-flex w-auto px-6">
              Write a post
            </Link>
          }
        />
      )}
      {status === "ready" && blogs.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <Link
              key={blog.id || blog.slug}
              to={`/blogs/${blog.slug || blog.id}`}
              className="block border border-rule rounded-sm p-5 hover:border-ribbon transition-colors bg-paper"
            >
              <p className="font-sans text-[11px] tracking-[0.12em] uppercase text-gold mb-2">
                {blog.category?.name || blog.category || "Uncategorized"}
              </p>
              <h3 className="font-display text-lg text-ink mb-2 leading-snug">
                {blog.title}
              </h3>
              <p className="font-body text-sm text-inkSoft line-clamp-2">
                {blog.summary || blog.excerpt || ""}
              </p>
            </Link>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
