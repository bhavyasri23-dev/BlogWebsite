import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useToast } from "../BlogApp";

const CATEGORIES = [
  "General", "Technology", "Lifestyle", "Travel", "Food",
  "Health", "Business", "Science", "Culture", "Other"
];

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function MyPosts() {
  const toast = useToast();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // blog being edited
  const [editForm, setEditForm] = useState({ title: "", content: "", category: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetchMyPosts(); }, []);

  const fetchMyPosts = async () => {
    setLoading(true);
    try {
      const res = await API.get("/blogs/me");
      setBlogs(res.data.blogs || []);
    } catch {
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (blog) => {
    setEditing(blog.id);
    setEditForm({ title: blog.title, content: blog.content, category: blog.category || "General" });
  };

  const cancelEdit = () => { setEditing(null); };

  const saveEdit = async (id) => {
    if (!editForm.title.trim() || !editForm.content.trim()) {
      toast("Title and content are required.", "error");
      return;
    }
    setSaving(true);
    try {
      await API.put(`/blogs/${id}`, editForm);
      toast("Post updated!", "success");
      setEditing(null);
      fetchMyPosts();
    } catch (err) {
      toast(err.response?.data?.message || "Failed to update.", "error");
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await API.delete(`/blogs/${id}`);
      toast("Post deleted.", "success");
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      toast(err.response?.data?.message || "Failed to delete.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ padding: "2.5rem 0 5rem" }}>
      <div className="container" style={{ maxWidth: 840 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-serif, 'Playfair Display', serif)", fontSize: "2rem", marginBottom: "0.25rem" }}>My Posts</h1>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              {blogs.length} post{blogs.length !== 1 ? "s" : ""} published
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/create")}>
            + New post
          </button>
        </div>

        {loading ? (
          <p style={{ color: "var(--subtle)", textAlign: "center", padding: "4rem 0" }}>Loading…</p>
        ) : blogs.length === 0 ? (
          <div className="no-posts">
            <h3>No posts yet</h3>
            <p>Share your first story with the world.</p>
            <button className="btn btn-primary" onClick={() => navigate("/create")}>
              Write your first post
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {blogs.map((blog) => (
              <div key={blog.id} className="card" style={{ padding: "1.5rem" }}>
                {editing === blog.id ? (
                  /* ── Edit form ── */
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>Title</label>
                      <input
                        className="input"
                        value={editForm.title}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        placeholder="Post title"
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>Category</label>
                      <select
                        className="input"
                        value={editForm.category}
                        onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      >
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>Content</label>
                      <textarea
                        className="input"
                        rows={8}
                        style={{ resize: "vertical" }}
                        value={editForm.content}
                        onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                        placeholder="Post content"
                      />
                    </div>
                    <div style={{ display: "flex", gap: "0.6rem" }}>
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(blog.id)} disabled={saving}>
                        {saving ? "Saving…" : "Save changes"}
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  /* ── Post card ── */
                  <>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.6rem", flexWrap: "wrap" }}>
                      {blog.category && <span className="tag">{blog.category}</span>}
                      <span style={{ fontSize: "0.76rem", color: "var(--subtle)", marginLeft: "auto" }}>{formatDate(blog.createdAt)}</span>
                    </div>
                    <h3 style={{ fontSize: "1.2rem", fontFamily: "var(--font-serif, 'Playfair Display', serif)", marginBottom: "0.5rem" }}>
                      {blog.title}
                    </h3>
                    <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.65, marginBottom: "1.1rem" }}>
                      {(blog.content || "").slice(0, 180)}{(blog.content || "").length > 180 ? "…" : ""}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)" }}>
                      <Link to={`/blog/${blog.id}`} className="btn btn-ghost btn-sm">View</Link>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(blog)}>Edit</button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deletePost(blog.id)}
                        disabled={deletingId === blog.id}
                        style={{ marginLeft: "auto" }}
                      >
                        {deletingId === blog.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
