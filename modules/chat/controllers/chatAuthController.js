const bcrypt = require("bcryptjs");
const { User } = require("../models");
const { issueChatToken } = require("../services/chatTokenService");

const BCRYPT_SALT_ROUNDS = 10;
const BCRYPT_MAX_PASSWORD_BYTES = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function authResponse(user, secret) {
  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
    },
    ...issueChatToken(user, secret),
  };
}

async function register(req, res) {
  const { name, email, password, avatarUrl = "" } = req.body ?? {};
  const displayName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!displayName || !normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  // Bcrypt ignores any password bytes beyond this limit.
  if (Buffer.byteLength(password, "utf8") > BCRYPT_MAX_PASSWORD_BYTES) {
    return res.status(400).json({ message: "Password must be at most 72 bytes" });
  }
  if (typeof avatarUrl !== "string") {
    return res.status(400).json({ message: "avatarUrl must be a string" });
  }
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Authentication is not configured" });
  }

  try {
    const existingUser = await User.exists({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await User.create({
      name: displayName,
      nameLower: displayName.toLowerCase(),
      email: normalizedEmail,
      passwordHash,
      avatarUrl: avatarUrl.trim(),
    });
    return res.status(201).json(authResponse(user, secret));
  } catch (error) {
    // The unique index still catches two registrations arriving together.
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid registration details" });
    }
    console.error("Registration error:", error.message);
    return res.status(500).json({ message: "Could not register account" });
  }
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  if (Buffer.byteLength(password, "utf8") > BCRYPT_MAX_PASSWORD_BYTES) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Authentication is not configured" });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail })
      .select("name email passwordHash avatarUrl")
      .lean();
    const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    return res.status(200).json(authResponse(user, secret));
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Could not log in" });
  }
}

module.exports = { register, login };
