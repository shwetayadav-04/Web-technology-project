const express = require("express");
const router = express.Router();
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
} = require("../controllers/propertyController");
const authMiddleware = require("../middleware/authMiddleware");

// Public routes
router.get("/", getProperties);

// Protected routes, require login
router.get("/my/listings", authMiddleware, getMyProperties);
router.get("/:id", getPropertyById);
router.post("/", authMiddleware, createProperty);
router.put("/:id", authMiddleware, updateProperty);
router.delete("/:id", authMiddleware, deleteProperty);

module.exports = router;
