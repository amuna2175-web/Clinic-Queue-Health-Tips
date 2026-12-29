const router = require("express").Router();
const c = require("../controllers/queueManagementController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, c.getBoard);
router.patch("/:id/status", protect, authorize("Admin"), c.setStatus);
module.exports = router;
