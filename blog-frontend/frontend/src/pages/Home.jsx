import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";

function readTime(content) {
  return Math.max(1, Math.ceil((content || "").trim().split(/\s+/).filter(Boolean).length / 200));
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function SkeletonCard() {
  return (
    <div className="card blog-card skeleton-card" style={{ pointerEvents: "none" }}>
      <div className="skeleton skeleton-line" style={{ width: "30%", marginBottom: 12 }} />
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-text" />
      <div className="skeleton skeleton-text" />
      <div className="skeleton skeleton-text" style={{ width: "60%" }} />
    </div>
  );
}

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await API.get("/blogs");
        setBlogs(res.data.blogs || []);
      } catch (err) {
        console.error("Failed to fetch blogs:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = ["All", ...Array.from(
    new Set(blogs.map((b) => (b.category || "General").trim()).filter(Boolean))
  )];

  const filtered = blogs.filter((blog) => {
    const q = search.toLowerCase().trim();
    const catOk = category === "All" || (blog.category || "General") === category;
    if (!q) return catOk;
    const searchOk =
      blog.title?.toLowerCase().includes(q) ||
      blog.content?.toLowerCase().includes(q) ||
      (blog.category || "").toLowerCase().includes(q) ||
      blog.User?.name?.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  return (
    <div className="home">
      {/* Hero */}
      <div className="home-hero">
        <h1 className="home-title">Ideas worth <span>reading</span></h1>
        <p className="home-sub">Discover stories, thinking, and expertise on any topic.</p>

        {/* Search */}
        <div className="search-bar">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, content, author…"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch("")}>✕</button>
            )}
          </div>
        </div>

        {/* Category chips */}
        {!loading && (
          <div className="filter-bar">
            <span className="filter-label">Filter:</span>
            {categories.map((c) => (
              <button
                key={c}
                className={`filter-chip${category === c ? " active" : ""}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="container">
        {/* Results bar */}
        {!loading && (
          <div className="results-bar">
            <p className="results-count">
              <strong>{filtered.length}</strong> post{filtered.length !== 1 ? "s" : ""}
              {search && <> for "<em>{search}</em>"</>}
              {category !== "All" && <> in <em>{category}</em></>}
            </p>
            {(search || category !== "All") && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setSearch(""); setCategory("All"); }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="blog-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="no-posts">
            <h3>No posts found</h3>
            <p>
              {search
                ? `No results for "${search}". Try a different keyword.`
                : "No blogs published yet. Be the first!"}
            </p>
            {(search || category !== "All") && (
              <button
                className="btn btn-primary"
                onClick={() => { setSearch(""); setCategory("All"); }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="blog-grid">
            {filtered.map((blog) => (
              <Link key={blog.id} to={`/blog/${blog.id}`} style={{ textDecoration: "none" }}>
                <div className="card blog-card">
                  <div className="blog-card-meta">
                    {blog.category && (
                      <span className="tag">{blog.category}</span>
                    )}
                    <span className="blog-date">{formatDate(blog.createdAt)}</span>
                  </div>
                  <h3 className="blog-card-title">{blog.title}</h3>
                  <p className="blog-card-excerpt">
                    {(blog.content || "").slice(0, 140)}
                    {(blog.content || "").length > 140 ? "…" : ""}
                  </p>
                  <div className="blog-card-footer">
                    <div className="author-avatar sm">
                      {(blog.User?.name || "?")[0].toUpperCase()}
                    </div>
                    <span className="author-name">{blog.User?.name || "Unknown"}</span>
                    <span className="read-time">{readTime(blog.content)} min read</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
