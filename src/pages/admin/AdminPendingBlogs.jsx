import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../layouts/AppLayout";
import { LoadingState, ErrorState, EmptyState } from "../../components/PageStates";
import { getPendingBlogs, approveBlog, rejectBlog } from "../../api/admin";

export default function AdminPendingBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [actingId, setActingId] = useState(null);

  const load = () => {
    setStatus("loading");
    getPendingBlogs()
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

  const handleApprove = async (id) => {
    setActingId(id);
    try {
      await approveBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch {
      alert("Couldn't approve this post.");
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id) => {
    const reason = prompt("Reason for rejection (optional):") || "";
    setActingId(id);
    try {
      await rejectBlog(id, { reason });
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch {
      alert("Couldn't reject this post.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <AppLayout eyebrow="Admin" title="Pending blogs">
      {status === "loading" && <LoadingState label="Loading pending posts…" />}
      {status === "error" && (
        <ErrorState message="Couldn't load pending posts." onRetry={load} />
      )}
      {status === "ready" && blogs.length === 0 && (
        <EmptyState title="Nothing pending" subtitle="All caught up — no posts awaiting review." />
      )}
      {status === "ready" && blogs.length > 0 && (
        <div className="space-y-3">
          {blogs.map((b) => (
            <div key={b.id} className="border border-rule rounded-sm p-5 flex items-start justify-between gap-4">
              <div>
                <Link to={`/blogs/${b.slug || b.id}`} className="font-display text-lg text-ink hover:text-ribbon">
                  {b.title}
                </Link>
                <p className="font-sans text-xs text-inkSoft mt-1">
                  By {b.author?.fullName || b.author?.username || "Unknown"}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleApprove(b.id)}
                  disabled={actingId === b.id}
                  className="font-sans text-sm px-4 py-2 rounded-sm bg-ribbon text-paper hover:bg-ribbonDark transition-colors disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(b.id)}
                  disabled={actingId === b.id}
                  className="font-sans text-sm px-4 py-2 rounded-sm border border-danger/40 text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
