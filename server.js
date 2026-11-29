const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const http = require("http");
const express = require("express");
const { connectDB } = require("./config/db");
const { connectRedis } = require("./config/redis");
const { initChatIndexes } = require("./modules/chat/models");
const chatRoutes = require("./modules/chat/routes/chatRoutes");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "server is running" });
});

app.use("/api/chat", chatRoutes);

async function startServer() {
  await Promise.all([connectDB(), connectRedis()]);
  await initChatIndexes();

  server.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup error:", error.message);
  process.exit(1);
});
