const express = require("express");
const { getMessages, getStats } = require("../controllers/messageController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/messages", protect, getMessages);
router.get("/stats", protect, getStats);

module.exports = router;
