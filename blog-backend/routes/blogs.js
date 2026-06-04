const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createBlog,
  getBlogs,
  getMyBlogs,
  getBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");

// GET /api/blogs          - all blogs (public)
router.get("/", getBlogs);

// GET /api/blogs/me       - my posts (protected)
// FIX: /me MUST come before /:id — otherwise Express treats "me" as an ID
// and getMyBlogs never executes. This was a critical routing bug.
router.get("/me", auth, getMyBlogs);

// GET /api/blogs/:id      - single blog (public)
router.get("/:id", getBlog);

// POST /api/blogs         - create (protected)
router.post("/", auth, createBlog);

// PUT /api/blogs/:id      - update (protected)
router.put("/:id", auth, updateBlog);

// DELETE /api/blogs/:id   - delete (protected)
router.delete("/:id", auth, deleteBlog);

module.exports = router;
