import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { LoadingState, ErrorState } from "../components/PageStates";
import Alert from "../components/Alert";
import { getBlogBySlug, likeBlog, saveBlog, deleteBlog } from "../api/blogs";
import { getComments, addComment, deleteComment } from "../api/content";
import { useAuth } from "../context/AuthContext";

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [status, setStatus] = useState("loading");
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = () => {
    setStatus("loading");
    getBlogBySlug(slug)
      .then(({ data }) => {
        const b = data.blog || data;
        setBlog(b);
        setLiked(Boolean(b.likedByMe || b.isLiked));
        setSaved(Boolean(b.savedByMe || b.isSaved));
        setStatus("ready");
        return getComments(b.id);
      })
      .then(({ data }) => setComments(data.items || data.comments || data || []))
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleLike = async () => {
    if (!blog) return;
    setLiked((v) => !v);
    try {
      await likeBlog(blog.id);
    } catch {
      setLiked((v) => !v); // revert on failure
    }
  };

  const handleSave = async () => {
    if (!blog) return;
    setSaved((v) => !v);
    try {
      await saveBlog(blog.id);
    } catch {
      setSaved((v) => !v);
    }
  };

  const handleDelete = async () => {
    if (!blog) return;
    if (!confirm("Delete this post? This can't be undone.")) return;
    try {
      await deleteBlog(blog.id);
      navigate("/blogs");
    } catch {
      alert("Couldn't delete the post. Please try again.");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentError("");
    if (!commentText.trim()) return;
    try {
      const { data } = await addComment(blog.id, { content: commentText });
      setComments((prev) => [data.comment || data, ...prev]);
      setCommentText("");
    } catch {
      setCommentError("Couldn't post your comment. Please try again.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(blog.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      alert("Couldn't delete the comment.");
    }
  };

  const isOwner = blog && user && (blog.authorId === user.id || blog.author?.id === user.id);

  return (
    <AppLayout eyebrow="Reading" title={status === "ready" ? blog.title : "Post"}>
      {status === "loading" && <LoadingState label="Loading the post…" />}
      {status === "error" && (
        <ErrorState message="This post couldn't be found or loaded." onRetry={load} />
      )}

      {status === "ready" && blog && (
        <div className="max-w-2xl">
          <p className="font-sans text-[11px] tracking-[0.12em] uppercase text-gold mb-3">
            {blog.category?.name || blog.category || "Uncategorized"}
          </p>
          <h1 className="font-display text-3xl text-ink mb-4 leading-tight">
            {blog.title}
          </h1>
          <p className="font-sans text-sm text-inkSoft mb-8">
            By {blog.author?.fullName || blog.author?.username || "Unknown"}
          </p>

          <div className="font-body text-[17px] text-ink leading-relaxed whitespace-pre-wrap mb-10">
            {blog.content}
          </div>

          <div className="flex items-center gap-3 mb-10">
            <button
              onClick={handleLike}
              className={`font-sans text-sm px-4 py-2 rounded-sm border transition-colors ${
                liked
                  ? "bg-ribbon text-paper border-ribbon"
                  : "border-rule text-inkSoft hover:border-ribbon"
              }`}
            >
              {liked ? "Liked" : "Like"}
            </button>
            <button
              onClick={handleSave}
              className={`font-sans text-sm px-4 py-2 rounded-sm border transition-colors ${
                saved
                  ? "bg-gold text-paper border-gold"
                  : "border-rule text-inkSoft hover:border-gold"
              }`}
            >
              {saved ? "Saved" : "Save"}
            </button>

            {isOwner && (
              <>
                <Link
                  to={`/blogs/${blog.slug}/edit`}
                  className="font-sans text-sm px-4 py-2 rounded-sm border border-rule text-inkSoft hover:border-ribbon transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="font-sans text-sm px-4 py-2 rounded-sm border border-danger/40 text-danger hover:bg-danger/10 transition-colors"
                >
                  Delete
                </button>
              </>
            )}
          </div>

          <div className="border-t border-rule pt-8">
            <h2 className="font-display text-xl text-ink mb-5">
              Comments ({comments.length})
            </h2>

            {commentError && <Alert type="error">{commentError}</Alert>}

            <form onSubmit={handleAddComment} className="mb-8">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add to the discussion…"
                rows={3}
                className="w-full bg-transparent border border-rule rounded-sm p-3 font-body text-sm text-ink placeholder:text-inkSoft/40 focus:outline-none focus:border-ribbon resize-none mb-2"
              />
              <button type="submit" className="btn-primary w-auto px-6">
                Post comment
              </button>
            </form>

            <div className="space-y-5">
              {comments.map((c) => (
                <div key={c.id} className="border-b border-rule pb-5">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="font-sans text-sm font-medium text-ink">
                      {c.author?.fullName || c.author?.username || "Anonymous"}
                    </p>
                    {(c.author?.id === user?.id || isOwner) && (
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="font-sans text-xs text-danger/70 hover:text-danger"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="font-body text-sm text-inkSoft">{c.content}</p>
                </div>
              ))}
              {comments.length === 0 && (
                <p className="font-body text-sm text-inkSoft/60">
                  No comments yet. Be the first to respond.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
