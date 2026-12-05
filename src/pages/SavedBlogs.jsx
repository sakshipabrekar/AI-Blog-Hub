import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { LoadingState, ErrorState, EmptyState } from "../components/PageStates";
import { getSavedBlogs } from "../api/blogs";

export default function SavedBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = () => {
    setStatus("loading");
    getSavedBlogs()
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
    <AppLayout eyebrow="Bookmarked" title="Saved for later">
      {status === "loading" && <LoadingState label="Gathering your saved posts…" />}
      {status === "error" && (
        <ErrorState message="Couldn't load your saved posts." onRetry={load} />
      )}
      {status === "ready" && blogs.length === 0 && (
        <EmptyState
          title="Nothing saved yet"
          subtitle="Tap the save icon on any post to keep it here for later."
          action={
            <Link to="/blogs" className="btn-primary inline-flex w-auto px-6">
              Browse the feed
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
              className="block border border-rule rounded-sm p-5 hover:border-ribbon transition-colors"
            >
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
