const express = require("express");
const router = express.Router();
const { Comment } = require("../models/associations");

// CREATE COMMENT
router.post("/", async (req, res) => {
  try {
    const comment = await Comment.create(req.body);
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;