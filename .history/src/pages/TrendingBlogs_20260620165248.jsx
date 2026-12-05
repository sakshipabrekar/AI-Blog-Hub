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

  const [activeCategory, setActiveCategory] = useState(
    CATEGORIES[0].query
  );
  const [searchInput, setSearchInput] = useState("");
  const [activeTopic, setActiveTopic] = useState(
    CATEGORIES[0].query
  );
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load trending news
  useEffect(() => {
    let cancelled = false;

    const fetchTrendingNews = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await getTrendingNews(
          activeTopic,
          12
        );

        if (!cancelled) {
          setArticles(data?.articles || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Trending News Error:", err);

          setError(
            err?.response?.data?.message ||
              err?.response?.data ||
              "Couldn't load trending articles."
          );

          setArticles([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTrendingNews();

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

    setActiveCategory("");
    setActiveTopic(searchInput.trim());
  };

  const handleUseAsTopic = (article) => {
    navigate("/write", {
      state: {
        aiTopic: article.title,
      },
    });
  };

  return (
    <AppLayout
      eyebrow="What's Hot"
      title="Trending right now"
    >
      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="mb-5 flex gap-2 max-w-md"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) =>
            setSearchInput(e.target.value)
          }
          placeholder="Search any topic..."
          className="field-input"
        />

        <button
          type="submit"
          className="btn-primary px-5 whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c.query}
            type="button"
            onClick={() =>
              handleCategoryClick(c.query)
            }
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

      {/* Error */}
      {error && (
        <Alert type="error">
          {error}
        </Alert>
      )}

      {/* Loading */}
      {loading ? (
        <LoadingState />
      ) : articles.length === 0 ? (
        <div className="border border-dashed border-rule rounded-sm py-20 text-center">
          <p className="font-display text-lg text-ink mb-1">
            No trending posts yet
          </p>

          <p className="font-sans text-sm text-inkSoft">
            Check back soon.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article, index) => (
            <article
              key={index}
              className="border border-rule rounded-sm overflow-hidden flex flex-col"
            >
              {article.imageUrl && (
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-36 object-cover"
                  onError={(e) => {
                    e.target.style.display =
                      "none";
                  }}
                />
              )}

              <div className="p-4 flex flex-col flex-1">
                <p className="font-sans text-[11px] tracking-wide uppercase text-gold mb-1.5">
                  {article.source || "News"}

                  {article.publishedAt && (
                    <span className="text-inkSoft normal-case tracking-normal">
                      {" "}
                      ·{" "}
                      {new Date(
                        article.publishedAt
                      ).toLocaleDateString()}
                    </span>
                  )}
                </p>

                <h3 className="font-display text-base text-ink leading-snug mb-2">
                  {article.title}
                </h3>

                {article.description && (
                  <p className="font-body text-sm text-inkSoft line-clamp-3 mb-4 flex-1">
                    {article.description}
                  </p>
                )}

                <div className="flex items-center gap-3 mt-auto pt-2 border-t border-rule/60">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-xs text-ribbon hover:text-ribbonDark underline underline-offset-4 decoration-rule"
                  >
                    Read
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      handleUseAsTopic(article)
                    }
                    className="font-sans text-xs px-3 py-1.5 rounded-sm border border-rule hover:border-ribbon hover:text-ribbon transition-colors ml-auto"
                  >
                    Use as Topic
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