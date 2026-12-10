const express = require("express");
const { getChatHealth } = require("../controllers/chatHealthController");
const { register, login } = require("../controllers/chatAuthController");

const router = express.Router();

router.get("/health", getChatHealth);
router.post("/auth/register", register);
router.post("/auth/login", login);

module.exports = router;

