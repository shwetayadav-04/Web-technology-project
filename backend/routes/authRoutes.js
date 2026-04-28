const express = require("express");
const router = express.Router();
const { signup, login, getMe } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

// Public auth routes
router.post("/signup", signup);
router.post("/login", login);

// Protected route to get current user info
router.get("/me", authMiddleware, getMe);

module.exports = router;
