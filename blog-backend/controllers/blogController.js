const { Blog, User } = require("../models");

// Create Blog
exports.createBlog = async (req, res) => {
  try {
    const { title, content, category, image } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    const blog = await Blog.create({
      title: title.trim(),
      content: content.trim(),
      category: category?.trim() || "General",
      image: image || null,
      userId: req.user.id,
    });

    res.status(201).json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Blogs
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.findAll({
      include: [{ model: User, attributes: ["id", "name", "email"] }],
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get My Blogs
// FIX: This route (/me) MUST be registered before /:id in the router,
// otherwise Express treats "me" as an ID param and this never runs.
exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.findAll({
      where: { userId: req.user.id },
      include: [{ model: User, attributes: ["id", "name", "email"] }],
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Blog
exports.getBlog = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id, {
      include: [{ model: User, attributes: ["id", "name"] }],
    });

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }

    res.json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Blog
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }

    if (blog.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only edit your own posts." });
    }

    // FIX: only allow safe fields to be updated (prevent userId injection)
    const { title, content, category, image } = req.body;
    await blog.update({
      ...(title && { title: title.trim() }),
      ...(content && { content: content.trim() }),
      ...(category && { category: category.trim() }),
      ...(image !== undefined && { image }),
    });

    res.json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Blog
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }

    if (blog.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only delete your own posts." });
    }

    await blog.destroy();
    res.json({ success: true, message: "Blog deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
