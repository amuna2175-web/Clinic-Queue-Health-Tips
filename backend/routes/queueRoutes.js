const express = require("express");
const router = express.Router();

const {
  createQueue,
  getQueues,
  updateQueue,
  deleteQueue
} = require("../controllers/queueController");

const { protect } = require("../middleware/authMiddleware");

// Create Queue
router.post("/", protect, createQueue);

// Get All Queues
router.get("/", protect, getQueues);

// Update Queue
router.put("/:id", protect, updateQueue);

// Delete Queue
router.delete("/:id", protect, deleteQueue);

module.exports = router;