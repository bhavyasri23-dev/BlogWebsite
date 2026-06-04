import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { useToast } from "../BlogApp";

const CATEGORIES = [
  "General", "Technology", "Lifestyle", "Travel", "Food",
  "Health", "Business", "Science", "Culture", "Other"
];

export default function CreateBlog() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ title: "", content: "", category: "General" });
  const [tab, setTab] = useState("write"); // "write" | "preview"
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required.";
    else if (form.title.trim().length < 5) e.title = "Title must be at least 5 characters.";
    if (!form.content.trim()) e.content = "Content is required.";
    else if (form.content.trim().length < 20) e.content = "Content must be at least 20 characters.";
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      await API.post("/blogs", {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
      });
      toast("Blog post published!", "success");
      navigate("/myposts");
    } catch (err) {
      toast(err.response?.data?.message || "Failed to publish. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const readTime = Math.max(1, Math.ceil(form.content.trim().split(/\s+/).filter(Boolean).length / 200));

  return (
    <div className="editor-page">
      <div className="container editor-wrap">
        <div className="editor-header">
          <h1 className="editor-title-text">Write a new post</h1>
          <p className="editor-sub">Share your ideas with the world</p>
        </div>

        <div className="editor-form">
          {/* Title */}
          <div className="editor-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              className="input"
              placeholder="Give your post a compelling title…"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: "" });
              }}
              maxLength={120}
            />
            {errors.title && <span className="error-msg">{errors.title}</span>}
          </div>

          {/* Category */}
          <div className="editor-field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              className="input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Content with Write/Preview tabs */}
          <div className="editor-field">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <label>Content</label>
              <div className="tab-bar">
                <button
                  type="button"
                  className={`tab-btn${tab === "write" ? " active" : ""}`}
                  onClick={() => setTab("write")}
                >
                  Write
                </button>
                <button
                  type="button"
                  className={`tab-btn${tab === "preview" ? " active" : ""}`}
                  onClick={() => setTab("preview")}
                >
                  Preview
                </button>
              </div>
            </div>

            {tab === "write" ? (
              <>
                <textarea
                  className="input editor-textarea"
                  placeholder="Write your story here…"
                  value={form.content}
                  onChange={(e) => {
                    setForm({ ...form, content: e.target.value });
                    if (errors.content) setErrors({ ...errors, content: "" });
                  }}
                />
                {errors.content && <span className="error-msg">{errors.content}</span>}
              </>
            ) : (
              <div className="editor-preview">
                <h4>Preview</h4>
                {form.content.trim() ? (
                  <p className="editor-preview-content">{form.content}</p>
                ) : (
                  <p style={{ color: "var(--subtle)", fontSize: "0.9rem" }}>Nothing to preview yet.</p>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="editor-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? "Publishing…" : "Publish post"}
            </button>
            <span className="editor-char-count">
              {form.content.trim().split(/\s+/).filter(Boolean).length} words · ~{readTime} min read
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
