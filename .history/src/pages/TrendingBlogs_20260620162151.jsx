import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTrendingNews } from "../api/ai";
import Alert from "../components/Alert";
import { LoadingState } from "../components/PageStates";
import AppLayout from "../layouts/AppLayout";

const CATEGORIES = [
  { label: "Technology", query: "technology" },
  { label: "Business", query: "business" },
  { label: "Health", query: "health" },
  { label: "Science", query: "science" },
  { label: "Entertainment", query: "entertainment" },
];

export default function TrendingPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].query);
  const [searchInput, setSearchInput] = useState("");
  const [activeTopic, setActiveTopic] = useState(CATEGORIES[0].query);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getTrendingNews(activeTopic, 12)
      .then(({ data }) => {
        if (!cancelled) setArticles(data.articles || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.response?.data ||
              "Couldn't load trending articles."
          );
          setArticles([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTopic]);

  const handleCategoryClick = (query) => {
    setActiveCategory(query);
    setSearchInput("");
    setActiveTopic(query);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setActiveCategory(""); // no tab is "active" during a custom search
    setActiveTopic(searchInput.trim());
  };

  const handleUseAsTopic = (article) => {
    // BlogEditor reads this from location.state on mount to pre-fill the
    // "Topic / idea" field in the AI panel. See BlogEditor.jsx diff.
    navigate("/write", { state: { aiTopic: article.title } });
  };

  return (
    <AppLayout eyebrow="What's Hot" title="Trending right now">
      <form onSubmit={handleSearch} className="mb-5 flex gap-2 max-w-md">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search any topic…"
          className="field-input"
        />
        <button type="submit" className="btn-primary px-5 whitespace-nowrap">
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c.query}
            type="button"
            onClick={() => handleCategoryClick(c.query)}
            className={`font-sans text-xs px-3 py-1.5 rounded-full border transition-colors ${
              activeCategory === c.query
                ? "border-ribbon text-ribbon bg-ribbon/5"
                : "border-rule text-inkSoft hover:border-ribbon hover:text-ribbon"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <LoadingState />
      ) : articles.length === 0 ? (
        <div className="border border-dashed border-rule rounded-sm py-20 text-center">
          <p className="font-display text-lg text-ink mb-1">No trending posts yet</p>
          <p className="font-sans text-sm text-inkSoft">Check back soon.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((a, i) => (
            <article key={i} className="border border-rule rounded-sm overflow-hidden flex flex-col">
              {a.imageUrl && (
                <img
                  src={a.imageUrl}
                  alt=""
                  className="w-full h-36 object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}
              <div className="p-4 flex flex-col flex-1">
                <p className="font-sans text-[11px] tracking-wide uppercase text-gold mb-1.5">
                  {a.source || "News"}
                  {a.publishedAt && (
                    <span className="text-inkSoft normal-case tracking-normal">
                      {" "}
                      · {new Date(a.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </p>
                <h3 className="font-display text-base text-ink leading-snug mb-2">{a.title}</h3>
                {a.description && (
                  <p className="font-body text-sm text-inkSoft line-clamp-3 mb-4 flex-1">
                    {a.description}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-auto pt-2 border-t border-rule/60">
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-xs text-ribbon hover:text-ribbonDark underline underline-offset-4 decoration-rule"
                  >
                    Read
                  </a>
                  <button
                    type="button"
                    onClick={() => handleUseAsTopic(a)}
                    className="font-sans text-xs px-3 py-1.5 rounded-sm border border-rule hover:border-ribbon hover:text-ribbon transition-colors ml-auto"
                  >
                    Use as topic
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppLayout>
  );
}