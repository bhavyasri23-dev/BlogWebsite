const { Comment, User } = require("../models");

// Add Comment
exports.addComment = async (req, res) => {
  try {

    const { comment } = req.body;

    const newComment = await Comment.create({
      comment,
      blogId: req.params.blogId,
      userId: req.user.id
    });

    res.status(201).json({
      success: true,
      comment: newComment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Blog Comments
exports.getComments = async (req, res) => {
  try {

    const comments = await Comment.findAll({
      where: {
        blogId: req.params.blogId
      },
      include: [
        {
          model: User,
          attributes: ["id", "name"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json({
      success: true,
      comments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Comment
exports.deleteComment = async (req, res) => {
  try {

    const comment = await Comment.findByPk(
      req.params.id
    );

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    if (comment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized"
      });
    }

    await comment.destroy();

    res.json({
      success: true,
      message: "Comment deleted"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};