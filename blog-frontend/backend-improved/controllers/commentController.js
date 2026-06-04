const { Comment, User } = require("../models");

// Add Comment (protected)
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required.",
      });
    }

    const newComment = await Comment.create({
      comment: comment.trim(),
      blogId: req.params.blogId,
      userId: req.user.id,
    });

    // Return comment with user info so frontend can display it immediately
    const withUser = await Comment.findByPk(newComment.id, {
      include: [{ model: User, attributes: ["id", "name"] }],
    });

    res.status(201).json({ success: true, comment: withUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Comments for a Blog (public)
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { blogId: req.params.blogId },
      include: [{ model: User, attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Comment (protected - own comment only)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment not found." });
    }

    if (comment.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only delete your own comments." });
    }

    await comment.destroy();
    res.json({ success: true, message: "Comment deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
