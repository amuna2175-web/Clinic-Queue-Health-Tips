const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Register Route
router.post("/register", registerUser);

// Login Route
router.post("/login", loginUser);

// View Profile Route
router.get("/profile", protect, getProfile);

// Update Profile Route
router.put("/profile", protect, updateProfile);

module.exports = router;
