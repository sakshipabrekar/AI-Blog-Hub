import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  checkGrammar,
  generateContent,
  generateHashtags,
  generateSeo,
  generateSummary,
  generateTitles,
} from "../api/ai";
import { createBlog, getBlogBySlug, updateBlog } from "../api/blogs";
import { getCategories, uploadImage } from "../api/content";
import Alert from "../components/Alert";
import { LoadingState } from "../components/PageStates";
import AppLayout from "../layouts/AppLayout";

const initialForm = {
  title: "",
  content: "",
  summary: "",
  categoryId: "",
  tags: "",
  coverImage: "",
  metaTitle: "",
  metaDescription: "",
};

export default function BlogEditor() {
  const { slug } = useParams();
  const isEditing = Boolean(slug);
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [blogId, setBlogId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");
  const [uploading, setUploading] = useState(false);

  // AI panel state
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(""); // which tool is running
  const [titleSuggestions, setTitleSuggestions] = useState([]);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    getCategories()
      .then(({ data }) => setCategories(data.items || data.categories || data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!isEditing) return;
    getBlogBySlug(slug)
      .then(({ data }) => {
        const b = data.blog || data;
        setBlogId(b.id);
        setForm({
          title: b.title || "",
          content: b.content || "",
          summary: b.summary || "",
          categoryId: b.categoryId || b.category?.id || "",
          tags: (b.tags || []).map((t) => t.name || t).join(", "),
          coverImage: b.coverImage || "",
          metaTitle: b.metaTitle || "",
          metaDescription: b.metaDescription || "",
        });
      })
      .catch(() => setServerError("Couldn't load this post for editing."))
      .finally(() => setLoading(false));
  }, [slug, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadImage(file);
      setForm((prev) => ({ ...prev, coverImage: data.url || data.imageUrl || "" }));
    } catch {
      setServerError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!form.title.trim() || !form.content.trim()) {
      setServerError("Title and content are required.");
      return;
    }

    const payload = {
      title: form.title,
      content: form.content,
      summary: form.summary,
      categoryId: form.categoryId || undefined,
      tags: form.tags
        ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
      coverImage: form.coverImage || undefined,
      metaTitle: form.metaTitle || undefined,
      metaDescription: form.metaDescription || undefined,
    };

    setSaving(true);
    try {
      if (isEditing) {
        await updateBlog(blogId, payload);
        navigate(`/blogs/${slug}`);
      } else {
        const { data } = await createBlog(payload);
        const newSlug = data.blog?.slug || data.slug;
        navigate(newSlug ? `/blogs/${newSlug}` : "/blogs");
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Couldn't save this post. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Titles
const runAiTitles = async () => {
  try {
    if (!aiTopic?.trim() && !form.title?.trim()) {
      setAiError("Please enter a topic first.");
      return;
    }

    const { data } = await generateTitles({
      topic: aiTopic || form.title,
      tone: "engaging",
    });

    setTitleSuggestions(data.titles || []);
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed to generate titles");
  }
};

// Content
const runAiContent = async () => {
  try {
    if (!form.title?.trim()) {
      setAiError("Please enter a title first.");
      return;
    }

    const { data } = await generateContent({
      title: form.title,
      keywords: aiTopic || "",
      wordCount: 800,
    });

    setForm((prev) => ({
      ...prev,
      content: data.result || data.content || prev.content,
    }));
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed to generate content");
  }
};

// Summary
const runAiSummary = async () => {
  try {
    if (!form.content?.trim()) {
      setAiError("Please enter content first.");
      return;
    }

    const { data } = await generateSummary({
      content: form.content,
    });

    setForm((prev) => ({
      ...prev,
      summary: data.result || prev.summary,
    }));
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed to generate summary");
  }
};

// SEO
const runAiSeo = async () => {
  try {
    if (!form.title?.trim()) {
      setAiError("Please enter a title first.");
      return;
    }

    const { data } = await generateSeo({
      title: form.title,
      excerpt: form.summary || form.content?.substring(0, 300) || "",
    });

    setForm((prev) => ({
      ...prev,
      metaDescription: data.metaDescription || data.result || "",
    }));
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed to generate SEO");
  }
};

// Grammar
const runAiGrammar = async () => {
  try {
    if (!form.content?.trim()) {
      setAiError("Please enter content first.");
      return;
    }

    const { data } = await checkGrammar({
      content: form.content,
    });

    setForm((prev) => ({
      ...prev,
      content: data.result || prev.content,
    }));
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed grammar check");
  }
};

// Hashtags
const runAiHashtags = async () => {
  try {
    if (!form.title?.trim()) {
      setAiError("Please enter a title first.");
      return;
    }

    const { data } = await generateHashtags({
      title: form.title,
      category: "General",
    });

    setForm((prev) => ({
      ...prev,
      tags: (data.hashtags || []).join(", "),
    }));
  } catch (err) {
    console.error(err.response?.data);
    setAiError(err.response?.data?.message || "Failed to generate hashtags");
  }
};

  if (loading) {
    return (
      <AppLayout eyebrow="Editing" title="Loading post…">
        <LoadingState />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      eyebrow={isEditing ? "Editing" : "New Draft"}
      title={isEditing ? "Edit post" : "Write a new post"}
    >
      <div className="grid lg:grid-cols-[1fr_320px] gap-8 max-w-5xl">
        {/* Main form */}
        <form onSubmit={handleSubmit}>
          {serverError && <Alert type="error">{serverError}</Alert>}

          <div className="mb-5">
            <label className="field-label">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Give your post a title"
              className="field-input font-display text-xl"
            />
          </div>

          <div className="mb-5">
            <label className="field-label">Cover image</label>
            <div className="flex items-center gap-3">
              {form.coverImage && (
                <img
                  src={form.coverImage}
                  alt=""
                  className="w-16 h-16 object-cover rounded-sm border border-rule"
                />
              )}
              <label className="font-sans text-sm text-ribbon hover:text-ribbonDark cursor-pointer underline underline-offset-4 decoration-rule">
                {uploading ? "Uploading…" : form.coverImage ? "Change image" : "Upload image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="field-label">Category</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="field-input"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Tags (comma separated)</label>
              <input
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="react, webdev, ai"
                className="field-input"
              />
            </div>
          </div>

          <div className="mb-5">
            <label className="field-label">Content</label>
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Start writing…"
              rows={16}
              className="w-full bg-transparent border border-rule rounded-sm p-4 font-body text-[15px] text-ink leading-relaxed placeholder:text-inkSoft/40 focus:outline-none focus:border-ribbon resize-y"
            />
          </div>

          <div className="mb-5">
            <label className="field-label">Summary</label>
            <textarea
              name="summary"
              value={form.summary}
              onChange={handleChange}
              placeholder="A short summary for the feed"
              rows={2}
              className="w-full bg-transparent border border-rule rounded-sm p-3 font-body text-sm text-ink placeholder:text-inkSoft/40 focus:outline-none focus:border-ribbon resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 mb-6">
            <div>
              <label className="field-label">SEO meta title</label>
              <input
                name="metaTitle"
                value={form.metaTitle}
                onChange={handleChange}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label">SEO meta description</label>
              <input
                name="metaDescription"
                value={form.metaDescription}
                onChange={handleChange}
                className="field-input"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-auto px-8">
            {saving ? "Saving…" : isEditing ? "Save changes" : "Publish post"}
          </button>
        </form>

        {/* AI assist panel */}
        <aside className="border border-rule rounded-sm p-5 h-fit lg:sticky lg:top-24">
          <p className="font-sans text-[11px] tracking-[0.16em] uppercase text-gold mb-4">
            AI Writing Tools
          </p>

          {aiError && <Alert type="error">{aiError}</Alert>}

          <div className="mb-4">
            <label className="field-label">Topic / idea</label>
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="e.g. remote work productivity"
              className="field-input"
            />
          </div>

          <div className="space-y-2">
            <AiButton label="Suggest titles" active={aiLoading === "titles"} onClick={runAiTitles} />
            <AiButton label="Draft content" active={aiLoading === "content"} onClick={runAiContent} />
            <AiButton label="Write summary" active={aiLoading === "summary"} onClick={runAiSummary} />
            <AiButton label="Generate SEO" active={aiLoading === "seo"} onClick={runAiSeo} />
            <AiButton label="Check grammar" active={aiLoading === "grammar"} onClick={runAiGrammar} />
            <AiButton label="Suggest hashtags" active={aiLoading === "hashtags"} onClick={runAiHashtags} />
          </div>

          {titleSuggestions.length > 0 && (
            <div className="mt-5 pt-5 border-t border-rule space-y-2">
              <p className="font-sans text-xs text-inkSoft mb-2">Tap to use:</p>
              {titleSuggestions.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, title: t }))}
                  className="block w-full text-left font-body text-sm text-ink hover:text-ribbon py-1.5 border-b border-rule/60"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </AppLayout>
  );
}

function AiButton({ label, onClick, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={Boolean(active)}
      className="w-full text-left font-sans text-sm px-3 py-2.5 rounded-sm border border-rule hover:border-ribbon hover:text-ribbon transition-colors disabled:opacity-50"
    >
      {active ? "Working…" : label}
    </button>
  );
}
