const jwt = require("jsonwebtoken");

const JWT_ALGORITHM = "HS256";
const TOKEN_LIFETIME_SECONDS = 24 * 60 * 60;

function issueChatToken(user, secret) {
  const token = jwt.sign(
    { userId: user._id.toString(), email: user.email },
    secret,
    { algorithm: JWT_ALGORITHM, expiresIn: TOKEN_LIFETIME_SECONDS }
  );
  return { token, expiresIn: TOKEN_LIFETIME_SECONDS };
}

function verifyChatToken(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });
  const { userId, email, exp } = payload;
  const hasUserId = typeof userId === "string" && /^[a-f0-9]{24}$/i.test(userId);
  const hasEmail = typeof email === "string" && email.length > 0;

  if (!hasUserId || !hasEmail || !Number.isFinite(exp)) {
    throw new Error("Invalid token claims");
  }
  return payload;
}

module.exports = { issueChatToken, verifyChatToken };
