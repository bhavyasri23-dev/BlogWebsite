const express = require("express");
const router = express.Router();

const { Blog } = require("../models/associations");
const auth = require("../middleware/auth");

const {
  createBlog,
  getBlogs,
  getBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
} = require("../controllers/blogController");

// CREATE BLOG (protected)
router.post("/", auth, createBlog);

// GET ALL BLOGS
router.get("/", getBlogs);

// GET SINGLE BLOG
router.get("/:id", getBlog);

// MY POSTS (protected)
router.get("/me", auth, getMyBlogs);

// UPDATE BLOG (protected)
router.put("/:id", auth, updateBlog);

// DELETE BLOG (protected)
router.delete("/:id", auth, deleteBlog);

module.exports = router;
