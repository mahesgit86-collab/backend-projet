const { verifyChatToken } = require("../services/chatTokenService");

function chatAuthMiddleware(req, res, next) {
  const authorization = req.get("authorization") || "";
  const bearerMatch = /^Bearer[ \t]+(\S+)$/i.exec(authorization);
  const token = bearerMatch?.[1];

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const { userId, email } = verifyChatToken(token);
    req.userId = userId;
    req.userEmail = email;
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  return next();
}

module.exports = chatAuthMiddleware;
