
const { verifyChatToken } = require("../services/chatTokenService");

function authenticateChatSocket(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    socket.userId = verifyChatToken(token).userId;
  } catch {
    return next(new Error("Invalid or expired token"));
  }
  return next();
}

// The server attaches the Socket.io gateway in Sprint 3.
// @param {import("socket.io").Server} io

function registerChatSocket(io) {
  io.use(authenticateChatSocket);
  return io;
}

module.exports = { registerChatSocket };
