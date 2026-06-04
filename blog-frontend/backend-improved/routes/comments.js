const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { addComment, getComments, deleteComment } = require("../controllers/commentController");

// FIX: old routes/comments.js was raw inline code with no auth.
// Anyone could post comments as any user by passing any userId in the body.

// GET /api/comments/:blogId       - get all comments for a blog (public)
router.get("/:blogId", getComments);

// POST /api/comments/:blogId      - add comment (protected)
router.post("/:blogId", auth, addComment);

// DELETE /api/comments/:id        - delete own comment (protected)
router.delete("/:id", auth, deleteComment);

module.exports = router;
