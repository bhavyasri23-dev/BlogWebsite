const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { register, login, profile } = require("../controllers/authController");

// FIX: old routes/auth.js had inline raw code that stored plain-text passwords
// and didn't use authController at all. Now properly wired to controller.

// POST /api/auth/register
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

// GET /api/auth/profile (protected)
router.get("/profile", auth, profile);

module.exports = router;
