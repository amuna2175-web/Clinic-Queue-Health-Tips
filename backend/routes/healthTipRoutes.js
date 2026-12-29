const router = require("express").Router();
const c = require("../controllers/healthTipController");
const { protect, authorize } = require("../middleware/authMiddleware");
const admin = [protect, authorize("Admin")];

router.get("/", protect, c.list);
router.post("/", admin, c.create);
router.put("/:id", admin, c.update);
router.delete("/:id", admin, c.remove);
module.exports = router;
