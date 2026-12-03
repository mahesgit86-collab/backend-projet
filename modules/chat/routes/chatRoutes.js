const express = require("express");
const { getChatHealth } = require("../controllers/chatHealthController");

const router = express.Router();

router.get("/health", getChatHealth);

module.exports = router;

