const express = require("express");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createSubscription,
  getSubscriptions,
  getSubscription,
  updateSubscription,
  deleteSubscription,
} = require("../controllers/subscriptionController");

const router = express.Router();

router.use(authenticateToken);

router.post("/", createSubscription);
router.get("/", getSubscriptions);
router.get("/:id", getSubscription);
router.put("/:id", updateSubscription);
router.delete("/:id", deleteSubscription);

module.exports = router;
