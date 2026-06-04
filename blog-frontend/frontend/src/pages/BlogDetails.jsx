import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/api";
import { useAuth, useToast } from "../BlogApp";

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function readTime(content) {
  return Math.max(1, Math.ceil((content || "").trim().split(/\s+/).filter(Boolean).length / 200));
}

export default function BlogDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBlog();
    fetchComments();
  }, [id]);

  const fetchBlog = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/blogs/${id}`);
      setBlog(res.data.blog);
    } catch {
      setError("Blog post not found.");
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await API.get(`/comments/${id}`);
      setComments(res.data.comments || []);
    } catch {}
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    setPosting(true);
    try {
      await API.post(`/comments/${id}`, { comment });
      setComment("");
      fetchComments();
      toast("Comment posted!", "success");
    } catch {
      toast("Failed to post comment. Please sign in.", "error");
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-page">
        <div className="container detail-wrap">
          <div className="detail-state">Loading…</div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="detail-page">
        <div className="container detail-wrap">
          <div className="detail-state">
            <p style={{ marginBottom: "1rem" }}>{error || "Post not found."}</p>
            <Link to="/" className="btn btn-ghost">← Back to blogs</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="container detail-wrap">
        <Link to="/" className="back-link">← All posts</Link>

        {/* Header */}
        <div className="detail-meta">
          {blog.category && <span className="tag">{blog.category}</span>}
          <span className="detail-date">{formatDate(blog.createdAt)}</span>
          <span className="detail-date">· {readTime(blog.content)} min read</span>
        </div>

        <h1 className="detail-title">{blog.title}</h1>

        <div className="detail-byline">
          <div className="author-avatar">
            {(blog.User?.name || "?")[0].toUpperCase()}
          </div>
          <span>By <span className="author-name">{blog.User?.name || "Unknown"}</span></span>
        </div>

        {/* Content */}
        <div className="detail-content">{blog.content}</div>

        {/* Comments */}
        <div className="comments-section">
          <h2 className="comments-title">Comments ({comments.length})</h2>

          {user ? (
            <div className="comment-form">
              <textarea
                className="input"
                rows={3}
                placeholder="Share your thoughts…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) addComment();
                }}
                style={{ resize: "vertical" }}
              />
              <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                <button
                  onClick={addComment}
                  disabled={posting || !comment.trim()}
                  className="btn btn-primary btn-sm"
                >
                  {posting ? "Posting…" : "Post comment"}
                </button>
                <span style={{ fontSize: "0.78rem", color: "var(--subtle)" }}>Ctrl+Enter to submit</span>
              </div>
            </div>
          ) : (
            <div className="sign-in-prompt">
              <Link to="/login">Sign in</Link> to leave a comment.
            </div>
          )}

          {comments.length === 0 ? (
            <p className="no-comments">No comments yet. Be the first!</p>
          ) : (
            <div className="comments-list">
              {comments.map((c) => (
                <div key={c.id} className="card comment-item">
                  <div className="comment-header">
                    <div className="author-avatar sm">
                      {(c.User?.name || "?")[0].toUpperCase()}
                    </div>
                    <span className="comment-author">{c.User?.name || "Anonymous"}</span>
                    {c.createdAt && (
                      <span className="comment-date">{formatDate(c.createdAt)}</span>
                    )}
                  </div>
                  <p className="comment-body">{c.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
